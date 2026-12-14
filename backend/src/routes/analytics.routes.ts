import { Router } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { memoryDb } from '../utils/db.ts';

const router = Router();

router.get('/user', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const resumes = Array.from(memoryDb.resumes.values()).filter((r) => r.user_id === userId);
  const jds = Array.from(memoryDb.jobDescriptions.values()).filter((j) => j.user_id === userId);
  const interviews = Array.from(memoryDb.interviews.values()).filter((i) => i.user_id === userId && i.status === 'completed');

  const avgAts = resumes.length > 0 ? Math.round(resumes.reduce((s, r) => s + r.ats_score, 0) / resumes.length) : 0;
  const avgJdMatch = jds.length > 0 ? Math.round(jds.reduce((s, j) => s + j.match_score, 0) / jds.length) : 0;
  const avgInterview =
    interviews.length > 0 ? Math.round(interviews.reduce((s, i) => s + (i.total_score || 75), 0) / interviews.length) : 0;

  res.json({
    success: true,
    data: {
      resumes_analyzed: resumes.length,
      jds_matched: jds.length,
      interviews_completed: interviews.length,
      average_ats_score: avgAts,
      average_jd_match: avgJdMatch,
      average_interview_score: avgInterview,
    },
  });
});

router.get('/trends', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const resumes = Array.from(memoryDb.resumes.values())
    .filter((r) => r.user_id === userId)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  const jds = Array.from(memoryDb.jobDescriptions.values())
    .filter((j) => j.user_id === userId)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  const latestAts = resumes[resumes.length - 1]?.ats_score ?? 72;
  const latestMatch = jds[jds.length - 1]?.match_score ?? 68;

  const baseSeries = [
    { date: 'W1', interview_score: 54, confidence: 52, communication: 60, coding_accuracy: 58, ats_score: Math.max(45, latestAts - 18) },
    { date: 'W2', interview_score: 61, confidence: 58, communication: 64, coding_accuracy: 65, ats_score: Math.max(50, latestAts - 14) },
    { date: 'W3', interview_score: 67, confidence: 65, communication: 70, coding_accuracy: 71, ats_score: Math.max(55, latestAts - 9) },
    { date: 'W4', interview_score: 73, confidence: 71, communication: 75, coding_accuracy: 76, ats_score: Math.max(60, latestAts - 4) },
    { date: 'Current', interview_score: Math.max(70, Math.round((latestAts + latestMatch) / 2)), confidence: 78, communication: 82, coding_accuracy: 80, ats_score: latestAts },
  ];

  res.json({ success: true, data: baseSeries });
});

router.get('/skill-gaps', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const jds = Array.from(memoryDb.jobDescriptions.values())
    .filter((j) => j.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const resumes = Array.from(memoryDb.resumes.values())
    .filter((r) => r.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const latestJd = jds[0];
  const latestResume = resumes[0];
  const gaps: Array<{
    id: string;
    skill_name: string;
    current_level: number;
    required_level: number;
    category: string;
    priority: 'high' | 'medium' | 'low';
  }> = [];

  if (latestJd) {
    latestJd.missing_skills.forEach((skill, idx) => {
      gaps.push({
        id: `gap-miss-${idx}`,
        skill_name: skill,
        current_level: 25,
        required_level: 85,
        category: 'JD Gap',
        priority: idx < 2 ? 'high' : 'medium',
      });
    });
    latestJd.matching_skills.slice(0, 4).forEach((skill, idx) => {
      gaps.push({
        id: `gap-match-${idx}`,
        skill_name: skill,
        current_level: 82,
        required_level: 85,
        category: 'Matched',
        priority: 'low',
      });
    });
  } else if (latestResume) {
    latestResume.parsed_skills.slice(0, 5).forEach((skill, idx) => {
      gaps.push({
        id: `res-skill-${idx}`,
        skill_name: skill,
        current_level: 78,
        required_level: 85,
        category: 'Resume Skill',
        priority: 'low',
      });
    });
  }

  res.json({ success: true, data: gaps });
});

export default router;
