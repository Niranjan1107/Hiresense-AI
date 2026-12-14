import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { memoryDb, recordActivity, addNotification, type DbInterview } from '../utils/db.ts';
import { evaluateInterviewWithGemini, isGeminiConfigured } from '../services/gemini.service.ts';

const router = Router();

function buildQuestions(type: string, role: string, company?: string, difficulty: string = 'medium'): DbInterview['questions'] {
  const companyTag = company ? ` at ${company}` : '';
  const bank: Record<string, Array<{ text: string; qtype: string; topic: string }>> = {
    technical: [
      { text: `Explain how you architect scalable state management and API caching for a ${role} application${companyTag}.`, qtype: 'technical', topic: 'Architecture' },
      { text: `Describe how you diagnose and optimize slow SQL queries and p95 latency bottlenecks.`, qtype: 'technical', topic: 'Databases & Performance' },
      { text: `How do you design authentication, CSRF mitigation, and rate limiting in modern web platforms?`, qtype: 'technical', topic: 'Security' },
      { text: `Walk through how you structure automated tests and CI/CD pipelines to prevent regressions.`, qtype: 'technical', topic: 'Testing & DevOps' },
      { text: `Describe a challenging production bug you debugged end-to-end and what safeguards you added.`, qtype: 'behavioral', topic: 'Debugging' },
    ],
    hr: [
      { text: `Tell me about yourself and why you are targeting the ${role} role${companyTag}.`, qtype: 'hr', topic: 'Introduction' },
      { text: `Describe a time you handled conflicting priorities or tight deadlines on a team project.`, qtype: 'behavioral', topic: 'Collaboration' },
      { text: `Tell me about technical feedback you received that changed how you write code.`, qtype: 'behavioral', topic: 'Growth Mindset' },
      { text: `How do you evaluate trade-offs when shipping an MVP versus refactoring legacy code?`, qtype: 'hr', topic: 'Decision Making' },
      { text: `Where do you want to grow technically over the next 12 months?`, qtype: 'hr', topic: 'Career Goals' },
    ],
    behavioral: [
      { text: `Using the STAR method, share a project where your engineering initiative created measurable user impact.`, qtype: 'behavioral', topic: 'Ownership' },
      { text: `Describe a disagreement with a teammate over architecture or implementation and how you resolved it.`, qtype: 'behavioral', topic: 'Conflict Resolution' },
      { text: `Tell me about a time a launch or deployment went wrong. How did you respond?`, qtype: 'behavioral', topic: 'Incident Response' },
      { text: `Give an example of learning an unfamiliar stack quickly to unblock delivery.`, qtype: 'behavioral', topic: 'Adaptability' },
      { text: `How do you mentor peers or improve documentation on your engineering team?`, qtype: 'behavioral', topic: 'Leadership' },
    ],
  };

  const selected = bank[type] || bank.technical;
  return selected.map((item, idx) => ({
    id: uuidv4(),
    question_text: `[${difficulty.toUpperCase()}] ${item.text}`,
    question_type: item.qtype,
    topic: item.topic,
    order_index: idx + 1,
  }));
}

router.get('/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const list = Array.from(memoryDb.interviews.values())
    .filter((i) => i.user_id === req.user!.id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  res.json({ success: true, data: list });
});

router.get('/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const item = memoryDb.interviews.get(String(req.params.id));
  if (!item || item.user_id !== req.user!.id) {
    res.status(404).json({ success: false, message: 'Interview session not found.' });
    return;
  }
  res.json({ success: true, data: item });
});

router.post('/start', requireAuth, (req: AuthenticatedRequest, res) => {
  const type = (['technical', 'hr', 'coding', 'behavioral', 'company'].includes(req.body?.type)
    ? req.body.type
    : 'technical') as DbInterview['type'];
  const role = String(req.body?.role || 'Full-Stack Developer').trim();
  const difficulty = (['easy', 'medium', 'hard'].includes(req.body?.difficulty)
    ? req.body.difficulty
    : 'medium') as DbInterview['difficulty'];
  const company = req.body?.company ? String(req.body.company).trim() : undefined;

  const questions = buildQuestions(type, role, company, difficulty);
  const session: DbInterview = {
    id: uuidv4(),
    user_id: req.user!.id,
    type,
    role,
    company,
    difficulty,
    status: 'in_progress',
    questions,
    answers: [],
    created_at: new Date().toISOString(),
  };

  memoryDb.interviews.set(session.id, session);
  res.status(201).json({ success: true, data: session });
});

router.post('/:id/answer', requireAuth, (req: AuthenticatedRequest, res) => {
  const session = memoryDb.interviews.get(String(req.params.id));
  if (!session || session.user_id !== req.user!.id) {
    res.status(404).json({ success: false, message: 'Interview session not found.' });
    return;
  }

  const question_id = String(req.body?.question_id || '').trim();
  const answer_text = String(req.body?.answer_text || '').trim();
  const time_taken_seconds = Math.max(0, Number(req.body?.time_taken_seconds) || 0);

  if (!question_id) {
    res.status(400).json({ success: false, message: 'question_id is required.' });
    return;
  }

  const existingIdx = session.answers.findIndex((a) => a.question_id === question_id);
  const entry = { question_id, answer_text, time_taken_seconds };
  if (existingIdx >= 0) {
    session.answers[existingIdx] = entry;
  } else {
    session.answers.push(entry);
  }

  memoryDb.interviews.set(session.id, session);
  res.json({ success: true, data: session });
});

router.post('/:id/complete', requireAuth, async (req: AuthenticatedRequest, res) => {
  const session = memoryDb.interviews.get(String(req.params.id));
  if (!session || session.user_id !== req.user!.id) {
    res.status(404).json({ success: false, message: 'Interview session not found.' });
    return;
  }

  const qaPairs = session.questions.map((q) => {
    const ans = session.answers.find((a) => a.question_id === q.id);
    return { question: q.question_text, answer: ans?.answer_text || '' };
  });

  const nonEmptyCount = qaPairs.filter((p) => p.answer.trim().length > 10).length;
  const avgLength =
    qaPairs.reduce((sum, p) => sum + p.answer.trim().length, 0) / Math.max(1, qaPairs.length);

  const deterministicScore = Math.min(95, Math.max(48, Math.round(45 + nonEmptyCount * 7 + Math.min(20, avgLength / 15))));

  let reportData: NonNullable<DbInterview['report']> = {
    id: uuidv4(),
    interview_id: session.id,
    overall_score: deterministicScore,
    technical_score: Math.min(100, deterministicScore + 3),
    communication_score: Math.min(100, deterministicScore - 2),
    confidence_score: Math.min(100, deterministicScore - 4),
    grammar_score: Math.min(100, deterministicScore + 5),
    eye_contact_score: Math.min(100, deterministicScore),
    behavior_score: Math.min(100, deterministicScore + 2),
    problem_solving_score: Math.min(100, deterministicScore + 1),
    strengths: [
      nonEmptyCount >= 4 ? 'Consistent completion across all interview prompts' : 'Clear baseline structure on answered prompts',
      'Logical problem breakdown and role alignment',
    ],
    weaknesses: [
      avgLength < 120 ? 'Answers could include deeper architecture trade-offs and quantified outcomes' : 'Practice concise 90-second STAR transitions',
    ],
    improvement_plan: [
      { area: 'STAR Quantification', action: 'Include latency, throughput, or user-impact metrics in every project story.', timeline: '1 week' },
      { area: 'System Trade-offs', action: 'Explicitly compare caching, database indexing, and failure modes.', timeline: '2 weeks' },
    ],
    recommended_resources: [
      { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', type: 'article', platform: 'GitHub' },
    ],
    created_at: new Date().toISOString(),
  };

  if (isGeminiConfigured()) {
    try {
      const ai = await evaluateInterviewWithGemini(session.role, session.company, session.difficulty, qaPairs);
      reportData = {
        ...reportData,
        overall_score: Number(ai.overall_score) || reportData.overall_score,
        technical_score: Number(ai.technical_score) || reportData.technical_score,
        communication_score: Number(ai.communication_score) || reportData.communication_score,
        confidence_score: Number(ai.confidence_score) || reportData.confidence_score,
        grammar_score: Number(ai.grammar_score) || reportData.grammar_score,
        eye_contact_score: Number(ai.eye_contact_score) || reportData.eye_contact_score,
        behavior_score: Number(ai.behavior_score) || reportData.behavior_score,
        problem_solving_score: Number(ai.problem_solving_score) || reportData.problem_solving_score,
        strengths: Array.isArray(ai.strengths) && ai.strengths.length ? ai.strengths : reportData.strengths,
        weaknesses: Array.isArray(ai.weaknesses) && ai.weaknesses.length ? ai.weaknesses : reportData.weaknesses,
        improvement_plan:
          Array.isArray(ai.improvement_plan) && ai.improvement_plan.length ? ai.improvement_plan : reportData.improvement_plan,
      };
    } catch {
      // Deterministic rubric evaluation fallback preserves session completion
    }
  }

  session.status = 'completed';
  session.total_score = reportData.overall_score;
  session.completed_at = new Date().toISOString();
  session.report = reportData;
  memoryDb.interviews.set(session.id, session);

  recordActivity(req.user!.id, {
    type: 'interview',
    title: `Mock Interview · ${session.role}${session.company ? ` (${session.company})` : ''}`,
    description: `Completed ${session.questions.length} prompts · Overall ${reportData.overall_score}%`,
    score: reportData.overall_score,
  });
  addNotification(
    req.user!.id,
    'Interview Evaluation Ready',
    `Your ${session.role} mock interview scored ${reportData.overall_score}%.`,
    reportData.overall_score >= 75 ? 'success' : 'info'
  );

  res.json({ success: true, data: reportData });
});

router.get('/:id/report', requireAuth, (req: AuthenticatedRequest, res) => {
  const session = memoryDb.interviews.get(String(req.params.id));
  if (!session || session.user_id !== req.user!.id || !session.report) {
    res.status(404).json({ success: false, message: 'Interview report not found.' });
    return;
  }
  res.json({ success: true, data: session.report });
});

export default router;
