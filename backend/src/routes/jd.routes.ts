import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { memoryDb, isPgConnected, dbQuery, recordActivity, addNotification, type DbJobDescription, type DbResume } from '../utils/db.ts';
import { matchJobDeterministic } from '../services/pdf.service.ts';
import { analyzeJobMatchWithGemini, isGeminiConfigured } from '../services/gemini.service.ts';

const router = Router();

router.get('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    let items = Array.from(memoryDb.jobDescriptions.values())
      .filter((j) => j.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    if (items.length === 0 && isPgConnected()) {
      const pgRes = await dbQuery<DbJobDescription>(
        'SELECT * FROM job_descriptions WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      items = pgRes.rows;
      items.forEach((j) => memoryDb.jobDescriptions.set(j.id, j));
    }

    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.post('/analyze', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const title = String(req.body?.title || '').trim() || 'Target Role';
    const company = req.body?.company ? String(req.body.company).trim() : undefined;
    const rawText = String(req.body?.text || '').trim();
    const resumeId = req.body?.resume_id ? String(req.body.resume_id).trim() : undefined;

    if (rawText.length < 25) {
      res.status(400).json({ success: false, message: 'Please provide a job description with at least 25 characters.' });
      return;
    }

    const userResumes = Array.from(memoryDb.resumes.values())
      .filter((r) => r.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    let selectedResume: DbResume | null = null;
    if (resumeId) {
      const found = memoryDb.resumes.get(resumeId);
      if (found && found.user_id === userId) {
        selectedResume = found;
      }
    } else if (userResumes.length > 0) {
      selectedResume = userResumes[0];
    }

    const deterministic = matchJobDeterministic(rawText, title, company, selectedResume);
    let finalMatch = { ...deterministic };
    let aiEnhanced = false;
    let aiNotice: string | undefined;

    if (isGeminiConfigured()) {
      try {
        const aiResult = await analyzeJobMatchWithGemini(rawText, title, company, selectedResume);
        finalMatch = {
          ...deterministic,
          required_skills:
            Array.isArray(aiResult.required_skills) && aiResult.required_skills.length > 0
              ? aiResult.required_skills
              : deterministic.required_skills,
          match_score:
            typeof aiResult.match_score === 'number' ? Math.min(100, Math.max(0, aiResult.match_score)) : deterministic.match_score,
          matching_skills: Array.isArray(aiResult.matching_skills) ? aiResult.matching_skills : deterministic.matching_skills,
          missing_skills: Array.isArray(aiResult.missing_skills) ? aiResult.missing_skills : deterministic.missing_skills,
          recommended_skills: Array.isArray(aiResult.recommended_skills) ? aiResult.recommended_skills : deterministic.recommended_skills,
          missing_keywords: Array.isArray(aiResult.missing_keywords) ? aiResult.missing_keywords : deterministic.missing_keywords,
          interview_readiness:
            typeof aiResult.interview_readiness === 'number'
              ? Math.min(100, Math.max(0, aiResult.interview_readiness))
              : deterministic.interview_readiness,
          ats_compatibility: aiResult.ats_compatibility || deterministic.ats_compatibility,
          learning_paths:
            Array.isArray(aiResult.learning_paths) && aiResult.learning_paths.length > 0
              ? aiResult.learning_paths
              : deterministic.learning_paths,
        };
        aiEnhanced = true;
      } catch (err: any) {
        aiNotice = `Deterministic JD matcher used (${err?.message || 'Gemini unavailable'}).`;
      }
    } else {
      aiNotice = 'Deterministic JD matching used (configure GEMINI_API_KEY in Secrets for AI-curated learning paths).';
    }

    const jd: DbJobDescription = {
      id: uuidv4(),
      user_id: userId,
      resume_id: selectedResume?.id,
      resume_name: selectedResume?.file_name,
      ...finalMatch,
      ai_enhanced: aiEnhanced,
      ai_notice: aiNotice,
      created_at: new Date().toISOString(),
    };

    memoryDb.jobDescriptions.set(jd.id, jd);

    if (isPgConnected()) {
      await dbQuery(
        `INSERT INTO job_descriptions (
          id, user_id, resume_id, title, company, raw_text, required_skills, match_score,
          matching_skills, missing_skills, recommended_skills, missing_keywords,
          interview_readiness, ats_compatibility, learning_paths
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [
          jd.id,
          jd.user_id,
          jd.resume_id || null,
          jd.title,
          jd.company || null,
          jd.raw_text,
          JSON.stringify(jd.required_skills),
          jd.match_score,
          JSON.stringify(jd.matching_skills),
          JSON.stringify(jd.missing_skills),
          JSON.stringify(jd.recommended_skills),
          JSON.stringify(jd.missing_keywords),
          jd.interview_readiness,
          JSON.stringify(jd.ats_compatibility || {}),
          JSON.stringify(jd.learning_paths || []),
        ]
      ).catch(() => {});
    }

    recordActivity(userId, {
      type: 'jd',
      title: `JD Match · ${jd.title}${jd.company ? ` @ ${jd.company}` : ''}`,
      description: `${jd.match_score}% match${jd.missing_skills.length ? ` · ${jd.missing_skills.length} skill gaps` : ''}`,
      score: jd.match_score,
    });
    addNotification(
      userId,
      'Job Match Completed',
      `${jd.title}: ${jd.match_score}% match with ${jd.missing_skills.length} missing skills identified.`,
      jd.match_score >= 70 ? 'success' : 'warning'
    );

    res.status(201).json({ success: true, data: jd });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const jd = memoryDb.jobDescriptions.get(id);
    if (!jd || jd.user_id !== req.user!.id) {
      res.status(404).json({ success: false, message: 'Job analysis not found.' });
      return;
    }
    memoryDb.jobDescriptions.delete(id);
    if (isPgConnected()) {
      await dbQuery('DELETE FROM job_descriptions WHERE id = $1 AND user_id = $2', [id, req.user!.id]).catch(() => {});
    }
    res.json({ success: true, message: 'Job analysis deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
