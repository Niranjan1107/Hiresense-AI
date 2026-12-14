import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { memoryDb, seedUserDefaults, recordActivity } from '../utils/db.ts';
import { chatWithMentorGemini, formatGeminiError } from '../services/gemini.service.ts';

const router = Router();

router.get('/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  seedUserDefaults(userId);
  res.json({ success: true, data: memoryDb.chatMessages.get(userId) || [] });
});

router.delete('/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  memoryDb.chatMessages.set(userId, [
    {
      id: uuidv4(),
      user_id: userId,
      role: 'assistant',
      content:
        'Chat cleared. Ask me anything about your resume ATS report, job description skill gaps, system design, or upcoming interviews!',
      timestamp: new Date().toISOString(),
    },
  ]);
  res.json({ success: true, data: memoryDb.chatMessages.get(userId) });
});

router.post('/message', requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  seedUserDefaults(userId);

  const message = String(req.body?.message || '').trim();
  const clientHistory = Array.isArray(req.body?.history) ? req.body.history : [];

  if (!message) {
    res.status(400).json({ success: false, message: 'Message cannot be empty.' });
    return;
  }

  const resumes = Array.from(memoryDb.resumes.values())
    .filter((r) => r.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const jds = Array.from(memoryDb.jobDescriptions.values())
    .filter((j) => j.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const latestResume = resumes[0];
  const latestJd = jds[0];
  const contextParts: string[] = [];
  if (latestResume) {
    contextParts.push(
      `Latest resume "${latestResume.file_name}" scored ${latestResume.ats_score}% ATS with skills: ${latestResume.parsed_skills.slice(0, 10).join(', ')}.`
    );
  }
  if (latestJd) {
    contextParts.push(
      `Latest JD "${latestJd.title}" matched ${latestJd.match_score}% with missing skills: ${latestJd.missing_skills.join(', ') || 'none'}.`
    );
  }

  try {
    const reply = await chatWithMentorGemini(message, clientHistory, contextParts.join(' '));
    const list = memoryDb.chatMessages.get(userId) || [];
    const userMsg = {
      id: uuidv4(),
      user_id: userId,
      role: 'user' as const,
      content: message,
      timestamp: new Date().toISOString(),
    };
    const aiMsg = {
      id: uuidv4(),
      user_id: userId,
      role: 'assistant' as const,
      content: reply,
      timestamp: new Date().toISOString(),
    };
    memoryDb.chatMessages.set(userId, [...list, userMsg, aiMsg].slice(-60));
    recordActivity(userId, {
      type: 'chat',
      title: 'AI Mentor Session',
      description: message.slice(0, 72),
    });

    res.json({ success: true, data: aiMsg });
  } catch (err: any) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ success: false, message: formatted.message });
  }
});

export default router;
