import { Router } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { memoryDb, seedUserDefaults } from '../utils/db.ts';

const router = Router();

router.get('/stats', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  seedUserDefaults(userId);
  const user = memoryDb.users.get(userId);

  const resumes = Array.from(memoryDb.resumes.values())
    .filter((r) => r.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const jds = Array.from(memoryDb.jobDescriptions.values())
    .filter((j) => j.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const interviews = Array.from(memoryDb.interviews.values()).filter((i) => i.user_id === userId && i.status === 'completed');
  const roadmaps = Array.from(memoryDb.roadmaps.values()).filter((r) => r.user_id === userId);
  const activities = memoryDb.activities.get(userId) || [];

  const latestResume = resumes[0];
  const latestJd = jds[0];
  const atsScore = latestResume?.ats_score ?? 0;
  const skillGapScore = latestJd?.match_score ?? (latestResume ? Math.min(92, Math.round(latestResume.ats_score * 0.92)) : 0);

  const avgInterviewScore =
    interviews.length > 0
      ? Math.round(interviews.reduce((sum, i) => sum + (i.total_score || 75), 0) / interviews.length)
      : latestJd?.interview_readiness ?? (latestResume ? 72 : 0);

  const roadmapProgress = roadmaps[0]?.overall_completion ?? 0;

  let profileCompletion = 45;
  if (user?.target_role) profileCompletion += 15;
  if (user?.college || user?.degree) profileCompletion += 15;
  if (latestResume) profileCompletion += 15;
  if (latestJd) profileCompletion += 10;

  const suggestions: string[] = [];
  if (!latestResume) {
    suggestions.push('Upload your PDF resume in Resume ATS to unlock keyword diagnostics and impact rewrites.');
  } else if (latestResume.missing_sections.length > 0) {
    suggestions.push(`Add missing resume section(s): ${latestResume.missing_sections.slice(0, 2).join(', ')}.`);
  }
  if (latestJd && latestJd.missing_skills.length > 0) {
    suggestions.push(
      `Bridge priority JD skill gaps for ${latestJd.title}: ${latestJd.missing_skills.slice(0, 3).join(', ')}.`
    );
  }
  if (interviews.length === 0) {
    suggestions.push('Complete a 5-question AI Mock Interview to benchmark your technical and STAR communication scores.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Great momentum! Keep your roadmap tasks updated and run fresh JD matches before applying.');
  }

  res.json({
    success: true,
    data: {
      profile_completion: Math.min(100, profileCompletion),
      ats_score: atsScore,
      skill_gap_score: skillGapScore,
      interview_readiness: avgInterviewScore,
      today_practice_minutes: Math.min(180, 25 + resumes.length * 15 + jds.length * 10 + interviews.length * 25),
      weekly_progress: roadmapProgress,
      completed_interviews: interviews.length,
      total_practice_hours: Number((1.5 + resumes.length * 0.5 + interviews.length * 0.8 + jds.length * 0.4).toFixed(1)),
      resumes_count: resumes.length,
      jds_count: jds.length,
      recent_activities: activities.slice(0, 8),
      ai_suggestions: suggestions,
    },
  });
});

router.get('/activities', requireAuth, (req: AuthenticatedRequest, res) => {
  const activities = memoryDb.activities.get(req.user!.id) || [];
  res.json({ success: true, data: activities });
});

router.get('/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const resumes = Array.from(memoryDb.resumes.values())
    .filter((r) => r.user_id === userId)
    .map((r) => ({
      id: r.id,
      kind: 'resume' as const,
      title: r.file_name,
      subtitle: `${r.parsed_skills.length} skills · ${r.missing_sections.length} missing sections`,
      score: r.ats_score,
      secondary_score: r.quality_score,
      status: r.ats_score >= 75 ? 'ATS Ready' : r.ats_score >= 55 ? 'Needs Polish' : 'Low ATS Fit',
      ai_enhanced: Boolean(r.ai_enhanced),
      created_at: r.created_at,
    }));

  const jds = Array.from(memoryDb.jobDescriptions.values())
    .filter((j) => j.user_id === userId)
    .map((j) => ({
      id: j.id,
      kind: 'jd' as const,
      title: `${j.title}${j.company ? ` · ${j.company}` : ''}`,
      subtitle: `${j.matching_skills.length} matched · ${j.missing_skills.length} missing skills`,
      score: j.match_score,
      secondary_score: j.interview_readiness,
      status: j.ats_compatibility?.verdict || (j.match_score >= 75 ? 'Strong Match' : 'Skill Gaps'),
      ai_enhanced: Boolean(j.ai_enhanced),
      created_at: j.created_at,
    }));

  const combined = [...resumes, ...jds].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  res.json({ success: true, data: combined });
});

export default router;
