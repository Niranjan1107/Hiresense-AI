import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { memoryDb, seedUserDefaults, recordActivity, type DbRoadmap } from '../utils/db.ts';
import { generateRoadmapWithGemini, isGeminiConfigured, formatGeminiError } from '../services/gemini.service.ts';

const router = Router();

function recalculateCompletion(roadmap: DbRoadmap): DbRoadmap {
  let totalTasks = 0;
  let completedTasks = 0;

  const updatedWeeks = roadmap.weeks.map((week) => {
    const doneInWeek = week.tasks.filter((t) => t.is_completed).length;
    totalTasks += week.tasks.length;
    completedTasks += doneInWeek;
    return {
      ...week,
      is_completed: week.tasks.length > 0 && doneInWeek === week.tasks.length,
    };
  });

  const overall_completion = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  return { ...roadmap, weeks: updatedWeeks, overall_completion };
}

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  seedUserDefaults(userId);
  const roadmaps = Array.from(memoryDb.roadmaps.values())
    .filter((r) => r.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  res.json({ success: true, data: roadmaps[0] || null });
});

router.post('/generate', requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const targetRole = String(req.body?.target_role || 'Full-Stack Developer').trim();
  const experienceYears = Math.max(0, Math.min(30, Number(req.body?.experience_years) || 1));
  const weakAreas = Array.isArray(req.body?.weak_areas)
    ? req.body.weak_areas.map((x: any) => String(x).trim()).filter(Boolean)
    : ['Docker', 'System Design', 'Testing'];

  let weeks: DbRoadmap['weeks'];
  let title = `${targetRole} Career Roadmap`;

  if (isGeminiConfigured()) {
    try {
      const ai = await generateRoadmapWithGemini(targetRole, experienceYears, weakAreas);
      if (ai?.title) title = String(ai.title);
      if (Array.isArray(ai?.weeks) && ai.weeks.length > 0) {
        weeks = ai.weeks.map((w: any, idx: number) => ({
          week_number: Number(w.week_number) || idx + 1,
          topic: String(w.topic || `Week ${idx + 1} Focus`),
          description: String(w.description || ''),
          is_completed: false,
          tasks: (Array.isArray(w.tasks) ? w.tasks : ['Complete module exercises']).map((t: any) => ({
            id: uuidv4(),
            title: String(t),
            is_completed: false,
          })),
          resources: (Array.isArray(w.resources) ? w.resources : []).map((r: any) => ({
            title: String(r?.title || 'Documentation'),
            url: String(r?.url || 'https://roadmap.sh'),
            type: ['video', 'article', 'course', 'book'].includes(r?.type) ? r.type : 'article',
            platform: String(r?.platform || 'Web'),
          })),
        }));
      } else {
        throw new Error('Gemini returned an incomplete roadmap.');
      }
    } catch (err: any) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ success: false, message: formatted.message });
      return;
    }
  } else {
    const focus = weakAreas.length > 0 ? weakAreas : ['System Design', 'Docker', 'Automated Testing', 'Mock Interviews'];
    weeks = [0, 1, 2, 3].map((idx) => {
      const skill = focus[idx % focus.length];
      return {
        week_number: idx + 1,
        topic: `Week ${idx + 1}: ${skill} & Role Readiness`,
        description: `Targeted preparation for ${targetRole} focusing on ${skill} fluency and portfolio depth.`,
        is_completed: false,
        tasks: [
          { id: uuidv4(), title: `Review core ${skill} concepts and architecture patterns`, is_completed: false },
          { id: uuidv4(), title: `Implement a ${skill} feature in your portfolio project`, is_completed: false },
          { id: uuidv4(), title: `Solve 3 interview questions related to ${skill}`, is_completed: false },
        ],
        resources: [
          {
            title: `${skill} Roadmap & Guides`,
            url: `https://roadmap.sh/search?q=${encodeURIComponent(skill)}`,
            type: 'article',
            platform: 'roadmap.sh',
          },
        ],
      };
    });
  }

  const roadmap: DbRoadmap = {
    id: `rm-${userId}`,
    user_id: userId,
    title,
    target_role: targetRole,
    duration_weeks: weeks.length,
    overall_completion: 0,
    weeks,
    created_at: new Date().toISOString(),
  };

  memoryDb.roadmaps.set(roadmap.id, roadmap);
  recordActivity(userId, {
    type: 'roadmap',
    title: `Generated Roadmap · ${targetRole}`,
    description: `${weeks.length}-week plan targeting ${weakAreas.slice(0, 3).join(', ') || 'core skills'}`,
  });

  res.status(201).json({ success: true, data: roadmap });
});

router.put('/task/:taskId', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const roadmapId = `rm-${userId}`;
  const roadmap = memoryDb.roadmaps.get(roadmapId);
  if (!roadmap) {
    res.status(404).json({ success: false, message: 'Roadmap not found.' });
    return;
  }

  const taskId = String(req.params.taskId);
  const isCompleted = Boolean(req.body?.is_completed);
  let found = false;

  const updatedWeeks = roadmap.weeks.map((week) => ({
    ...week,
    tasks: week.tasks.map((task) => {
      if (task.id === taskId) {
        found = true;
        return { ...task, is_completed: isCompleted };
      }
      return task;
    }),
  }));

  if (!found) {
    res.status(404).json({ success: false, message: 'Task not found.' });
    return;
  }

  const recalculated = recalculateCompletion({ ...roadmap, weeks: updatedWeeks });
  memoryDb.roadmaps.set(roadmapId, recalculated);
  res.json({ success: true, data: recalculated });
});

router.put('/week/:weekNumber/complete', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const roadmapId = `rm-${userId}`;
  const roadmap = memoryDb.roadmaps.get(roadmapId);
  if (!roadmap) {
    res.status(404).json({ success: false, message: 'Roadmap not found.' });
    return;
  }

  const weekNum = Number(req.params.weekNumber);
  const updatedWeeks = roadmap.weeks.map((week) =>
    week.week_number === weekNum
      ? {
          ...week,
          is_completed: true,
          tasks: week.tasks.map((t) => ({ ...t, is_completed: true })),
        }
      : week
  );

  const recalculated = recalculateCompletion({ ...roadmap, weeks: updatedWeeks });
  memoryDb.roadmaps.set(roadmapId, recalculated);
  res.json({ success: true, data: recalculated });
});

export default router;
