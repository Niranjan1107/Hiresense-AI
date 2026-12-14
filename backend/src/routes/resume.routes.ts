import { Router } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { memoryDb, isPgConnected, dbQuery, recordActivity, addNotification, type DbResume } from '../utils/db.ts';
import { extractTextFromPdf, parseResumeDeterministic } from '../services/pdf.service.ts';
import { enhanceResumeWithGemini, isGeminiConfigured } from '../services/gemini.service.ts';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isPdf = file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      cb(Object.assign(new Error('Only PDF resumes (.pdf) are supported.'), { status: 400 }));
      return;
    }
    cb(null, true);
  },
});

router.get('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    let items = Array.from(memoryDb.resumes.values())
      .filter((r) => r.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    if (items.length === 0 && isPgConnected()) {
      const pgRes = await dbQuery<DbResume>(
        'SELECT * FROM resumes WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      items = pgRes.rows;
      items.forEach((r) => memoryDb.resumes.set(r.id, r));
    }

    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const resume = memoryDb.resumes.get(String(req.params.id));
  if (!resume || resume.user_id !== req.user!.id) {
    res.status(404).json({ success: false, message: 'Resume report not found.' });
    return;
  }
  res.json({ success: true, data: resume });
});

router.post('/upload', requireAuth, upload.single('resume'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({ success: false, message: 'Please attach a PDF resume file.' });
      return;
    }

    const safeFileName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const { text, pageCount } = await extractTextFromPdf(file.buffer);
    const deterministic = parseResumeDeterministic(text, safeFileName, pageCount);

    let finalParsed = { ...deterministic };
    let aiEnhanced = false;
    let aiNotice: string | undefined;

    if (isGeminiConfigured()) {
      try {
        const aiResult = await enhanceResumeWithGemini(text, safeFileName, file.buffer);
        finalParsed = {
          ...deterministic,
          ats_score: typeof aiResult.ats_score === 'number' ? Math.min(100, Math.max(0, aiResult.ats_score)) : deterministic.ats_score,
          quality_score:
            typeof aiResult.quality_score === 'number' ? Math.min(100, Math.max(0, aiResult.quality_score)) : deterministic.quality_score,
          ats_breakdown: aiResult.ats_breakdown || deterministic.ats_breakdown,
          parsed_skills:
            Array.isArray(aiResult.parsed_skills) && aiResult.parsed_skills.length > 0
              ? Array.from(new Set([...aiResult.parsed_skills, ...deterministic.parsed_skills])).slice(0, 30)
              : deterministic.parsed_skills,
          parsed_certifications:
            Array.isArray(aiResult.parsed_certifications) && aiResult.parsed_certifications.length > 0
              ? aiResult.parsed_certifications
              : deterministic.parsed_certifications,
          missing_sections: Array.isArray(aiResult.missing_sections) ? aiResult.missing_sections : deterministic.missing_sections,
          weak_bullets:
            Array.isArray(aiResult.weak_bullets) && aiResult.weak_bullets.length > 0
              ? aiResult.weak_bullets
              : deterministic.weak_bullets,
          bullet_rewrites:
            Array.isArray(aiResult.bullet_rewrites) && aiResult.bullet_rewrites.length > 0
              ? aiResult.bullet_rewrites
              : deterministic.bullet_rewrites,
          parsed_experience:
            Array.isArray(aiResult.parsed_experience) && aiResult.parsed_experience.length > 0
              ? aiResult.parsed_experience
              : deterministic.parsed_experience,
          parsed_education:
            Array.isArray(aiResult.parsed_education) && aiResult.parsed_education.length > 0
              ? aiResult.parsed_education
              : deterministic.parsed_education,
          parsed_projects:
            Array.isArray(aiResult.parsed_projects) && aiResult.parsed_projects.length > 0
              ? aiResult.parsed_projects
              : deterministic.parsed_projects,
          suggestions:
            Array.isArray(aiResult.suggestions) && aiResult.suggestions.length > 0
              ? aiResult.suggestions.map((s: any) => ({
                  type: ['critical', 'warning', 'improvement'].includes(s?.type) ? s.type : 'improvement',
                  section: String(s?.section || 'General'),
                  message: String(s?.message || ''),
                  example: s?.example ? String(s.example) : undefined,
                }))
              : deterministic.suggestions,
        };
        aiEnhanced = true;
      } catch (err: any) {
        aiNotice = `Deterministic ATS analysis used (${err?.message || 'Gemini unavailable'}).`;
      }
    } else {
      aiNotice = 'Deterministic ATS PDF parsing used (configure GEMINI_API_KEY in Secrets for AI bullet rewrites).';
    }

    const resume: DbResume = {
      id: uuidv4(),
      user_id: req.user!.id,
      file_url: `/uploads/${safeFileName}`,
      ...finalParsed,
      ai_enhanced: aiEnhanced,
      ai_notice: aiNotice,
      created_at: new Date().toISOString(),
    };

    memoryDb.resumes.set(resume.id, resume);

    if (isPgConnected()) {
      await dbQuery(
        `INSERT INTO resumes (
          id, user_id, file_url, file_name, raw_text, ats_score, quality_score, ats_breakdown,
          parsed_skills, parsed_experience, parsed_education, parsed_projects,
          parsed_certifications, missing_sections, weak_bullets, bullet_rewrites, suggestions
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
        [
          resume.id,
          resume.user_id,
          resume.file_url,
          resume.file_name,
          resume.raw_text || '',
          resume.ats_score,
          resume.quality_score,
          JSON.stringify(resume.ats_breakdown || {}),
          JSON.stringify(resume.parsed_skills),
          JSON.stringify(resume.parsed_experience),
          JSON.stringify(resume.parsed_education),
          JSON.stringify(resume.parsed_projects),
          JSON.stringify(resume.parsed_certifications),
          JSON.stringify(resume.missing_sections),
          JSON.stringify(resume.weak_bullets),
          JSON.stringify(resume.bullet_rewrites || []),
          JSON.stringify(resume.suggestions),
        ]
      ).catch(() => {});
    }

    recordActivity(req.user!.id, {
      type: 'resume',
      title: `Resume Analyzed · ${resume.file_name}`,
      description: `ATS Compatibility: ${resume.ats_score}% (${resume.parsed_skills.length} skills extracted)`,
      score: resume.ats_score,
    });
    addNotification(
      req.user!.id,
      'ATS Report Ready',
      `${resume.file_name} scored ${resume.ats_score}% ATS compatibility.`,
      resume.ats_score >= 75 ? 'success' : 'info'
    );

    res.status(201).json({ success: true, data: resume });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const resume = memoryDb.resumes.get(id);
    if (!resume || resume.user_id !== req.user!.id) {
      res.status(404).json({ success: false, message: 'Resume not found.' });
      return;
    }

    memoryDb.resumes.delete(id);
    if (isPgConnected()) {
      await dbQuery('DELETE FROM resumes WHERE id = $1 AND user_id = $2', [id, req.user!.id]).catch(() => {});
    }
    res.json({ success: true, message: 'Resume deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
