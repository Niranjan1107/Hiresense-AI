import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Mic,
  MicOff,
  Camera,
  Clock,
  ChevronRight,
  Trophy,
  Star,
  BarChart3,
  MessageSquare,
  Play,
  CheckCircle,
  Brain,
  ArrowRight,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import Webcam from 'react-webcam';
import toast from 'react-hot-toast';
import { mockCompanies, mockJobRoles } from '../lib/mockData';
import { interviewService } from '../services/api';
import { sanitizeExternalUrl } from '../lib/sanitizeUrl';
import type { Company, JobRole, Interview, InterviewReport } from '../types';

type Stage = 'setup' | 'active' | 'report';

function Timer({ seconds }: { seconds: number }) {
  const color = seconds < 30 ? '#ef4444' : seconds < 60 ? '#f59e0b' : '#4f46e5';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <div
      role="timer"
      aria-live="polite"
      className="flex items-center gap-2 px-3 py-1.5 rounded-xl tabular-nums"
      style={{ backgroundColor: 'var(--hs-surface-muted)', border: '1px solid var(--hs-border)' }}
    >
      <Clock size={14} style={{ color }} />
      <span className="text-sm font-bold font-mono" style={{ color }}>
        {mins}:{secs.toString().padStart(2, '0')}
      </span>
    </div>
  );
}

function ScoreBadge({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="saas-card text-center p-3.5">
      <p className="text-xl font-bold tabular-nums" style={{ color, fontFamily: 'var(--font-display)' }}>
        {value}%
      </p>
      <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-muted)' }}>
        {label}
      </p>
    </div>
  );
}

export function InterviewPage() {
  const [stage, setStage] = useState<Stage>('setup');
  const [selectedRole, setSelectedRole] = useState<JobRole | null>(mockJobRoles[0]);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [interviewType, setInterviewType] = useState<'technical' | 'hr' | 'company'>('technical');

  const [session, setSession] = useState<Interview | null>(null);
  const [report, setReport] = useState<InterviewReport | null>(null);
  const [questionIndex, setQIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(120);
  const [isRecording, setIsRecording] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const webcamRef = useRef<Webcam>(null);
  const recognitionRef = useRef<any>(null);
  const navigate = useNavigate();

  const questions = session?.questions || [];
  const currentQuestion = questions[questionIndex];

  useEffect(() => {
    if (stage !== 'active') return;
    setTimeLeft(120);
    const interval = setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 0 : t - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [stage, questionIndex]);

  const startInterview = async () => {
    setStarting(true);
    try {
      const res = await interviewService.startSession({
        type: interviewType,
        role: selectedRole?.title || 'Full-Stack Developer',
        difficulty,
        company: interviewType === 'company' ? selectedCompany?.name : undefined,
      });
      const created: Interview = res.data.data;
      setSession(created);
      setQIndex(0);
      setCurrentAnswer('');
      setReport(null);
      setStage('active');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Unable to start interview session.');
    } finally {
      setStarting(false);
    }
  };

  const handleNextQuestion = async () => {
    if (!session || !currentQuestion || submitting) return;
    setSubmitting(true);
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop?.();
      setIsRecording(false);
    }

    try {
      await interviewService.submitAnswer(session.id, {
        question_id: currentQuestion.id,
        answer_text: currentAnswer.trim() || '(Skipped)',
        time_taken_seconds: Math.max(1, 120 - timeLeft),
      });

      setCurrentAnswer('');

      if (questionIndex + 1 >= questions.length) {
        const repRes = await interviewService.completeInterview(session.id);
        setReport(repRes.data.data);
        setStage('report');
        toast.success('Interview evaluation complete!');
      } else {
        setQIndex((i) => i + 1);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not save interview answer.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop?.();
      setIsRecording(false);
      return;
    }

    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (e: any) => {
        const transcript = Array.from(e.results)
          .map((r: any) => r[0].transcript)
          .join(' ');
        setCurrentAnswer(transcript);
      };
      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
    } else {
      toast.error('Voice recognition is unavailable in this browser. Please type your response.');
    }
  };

  const radarData = report
    ? [
        { subject: 'Technical', value: report.technical_score },
        { subject: 'Communication', value: report.communication_score },
        { subject: 'Confidence', value: report.confidence_score },
        { subject: 'Grammar', value: report.grammar_score },
        { subject: 'Behavior', value: report.behavior_score },
        { subject: 'Problem Solving', value: report.problem_solving_score },
      ]
    : [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {stage === 'setup' && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="saas-card p-5">
            <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--hs-text)' }}>
              Interview Format
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {(['technical', 'hr', 'company'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setInterviewType(type)}
                  className={`p-3.5 rounded-xl capitalize font-semibold text-xs transition-all ${
                    interviewType === type ? 'bg-indigo-600 text-white' : ''
                  }`}
                  style={
                    interviewType === type
                      ? {}
                      : { backgroundColor: 'var(--hs-surface-muted)', color: 'var(--hs-text-muted)' }
                  }
                >
                  {type} Round
                </button>
              ))}
            </div>
          </div>

          {interviewType !== 'company' ? (
            <div className="saas-card p-5">
              <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--hs-text)' }}>
                Select Target Role
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {mockJobRoles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className="p-3.5 rounded-xl text-left transition-all"
                    style={
                      selectedRole?.id === role.id
                        ? { backgroundColor: 'var(--hs-accent-soft)', border: '1px solid var(--hs-accent)' }
                        : { backgroundColor: 'var(--hs-surface-muted)', border: '1px solid var(--hs-border)' }
                    }
                  >
                    <p className="text-sm font-semibold" style={{ color: 'var(--hs-text)' }}>
                      {role.title}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-subtle)' }}>
                      {role.category} · {role.required_skills.slice(0, 2).join(', ')}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="saas-card p-5">
              <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--hs-text)' }}>
                Select Company Style
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {mockCompanies.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedCompany(c);
                      setSelectedRole(mockJobRoles[0]);
                    }}
                    className="p-3.5 rounded-xl text-left transition-all"
                    style={
                      selectedCompany?.id === c.id
                        ? { backgroundColor: 'var(--hs-accent-soft)', border: '1px solid var(--hs-accent)' }
                        : { backgroundColor: 'var(--hs-surface-muted)', border: '1px solid var(--hs-border)' }
                    }
                  >
                    <p className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                      {c.name}
                    </p>
                    <p className="text-[11px] mt-0.5 capitalize" style={{ color: 'var(--hs-text-subtle)' }}>
                      {c.difficulty.replace('_', ' ')}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-5">
            <div className="saas-card p-5">
              <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--hs-text)' }}>
                Difficulty Level
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {(['easy', 'medium', 'hard'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`p-2.5 rounded-xl capitalize text-xs font-semibold ${
                      difficulty === d ? 'bg-indigo-600 text-white' : ''
                    }`}
                    style={
                      difficulty === d
                        ? {}
                        : { backgroundColor: 'var(--hs-surface-muted)', color: 'var(--hs-text-muted)' }
                    }
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="saas-card p-5 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                  Practice Camera
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-subtle)' }}>
                  Optional local preview during answers
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCamera((s) => !s)}
                className="btn-secondary text-xs flex items-center gap-1.5"
              >
                <Camera size={14} /> {showCamera ? 'Enabled' : 'Off'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={startInterview}
            disabled={starting}
            className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-sm"
          >
            <Play size={16} /> {starting ? 'Starting Session...' : 'Start Mock Interview'} <ArrowRight size={15} />
          </button>
        </motion.div>
      )}

      {stage === 'active' && currentQuestion && (
        <div className="space-y-5">
          <div className="saas-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                <Brain size={17} />
              </div>
              <div>
                <p className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                  {session?.role}
                  {session?.company ? ` · ${session.company}` : ''}
                </p>
                <p className="text-xs tabular-nums" style={{ color: 'var(--hs-text-subtle)' }}>
                  Question {questionIndex + 1} of {questions.length} · {currentQuestion.topic || 'General'}
                </p>
              </div>
            </div>
            <Timer seconds={timeLeft} />
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="md:col-span-2 space-y-4">
              <div className="saas-card p-6">
                <span className="badge bg-indigo-500/10 text-indigo-500 mb-3 capitalize">
                  {currentQuestion.question_type}
                </span>
                <p className="text-base font-medium leading-relaxed" style={{ color: 'var(--hs-text)' }}>
                  {currentQuestion.question_text}
                </p>
              </div>

              <div className="saas-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold" style={{ color: 'var(--hs-text-muted)' }}>
                    Your Response
                  </label>
                  <button
                    type="button"
                    onClick={toggleRecording}
                    className={`btn-secondary py-1.5 px-3 text-xs flex items-center gap-1.5 ${
                      isRecording ? 'text-rose-500 border-rose-500/40' : ''
                    }`}
                  >
                    {isRecording ? <MicOff size={13} /> : <Mic size={13} />}
                    {isRecording ? 'Stop Mic' : 'Voice Dictate'}
                  </button>
                </div>
                <textarea
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder="Structure your answer using Situation, Task, Action, and measurable Result..."
                  rows={6}
                  className="input-field resize-none"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs tabular-nums" style={{ color: 'var(--hs-text-subtle)' }}>
                    {currentAnswer.length} characters
                  </span>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    disabled={submitting}
                    className="btn-primary flex items-center gap-1.5 text-xs"
                  >
                    {submitting
                      ? 'Submitting...'
                      : questionIndex + 1 >= questions.length
                      ? 'Finish & Evaluate'
                      : 'Next Question'}
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {showCamera && (
                <div className="saas-card overflow-hidden">
                  <Webcam ref={webcamRef} className="w-full" mirrored />
                  <div className="p-2.5 text-center text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                    Local camera preview
                  </div>
                </div>
              )}

              <div className="saas-card p-4 space-y-2">
                <p className="text-xs font-bold mb-2" style={{ color: 'var(--hs-text)' }}>
                  STAR Checklist
                </p>
                {[
                  'State the technical context or scale upfront',
                  'Highlight your direct engineering decisions',
                  'Quantify latency, cost, or reliability impact',
                ].map((tip) => (
                  <p key={tip} className="text-xs flex items-start gap-2" style={{ color: 'var(--hs-text-muted)' }}>
                    <CheckCircle size={13} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                    {tip}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {stage === 'report' && report && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="saas-card p-6 text-center">
            <Trophy size={32} className="mx-auto mb-2 text-amber-500" />
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--hs-text-subtle)' }}>
              Interview Complete
            </p>
            <p
              className="text-5xl font-bold tabular-nums mt-1"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}
            >
              {report.overall_score}/100
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ScoreBadge label="Technical" value={report.technical_score} color="#4f46e5" />
            <ScoreBadge label="Communication" value={report.communication_score} color="#0ea5e9" />
            <ScoreBadge label="Confidence" value={report.confidence_score} color="#10b981" />
            <ScoreBadge label="Problem Solving" value={report.problem_solving_score} color="#f59e0b" />
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="saas-card p-5">
              <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--hs-text)' }}>
                Performance Radar
              </h3>
              <ResponsiveContainer width="100%" height={210}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(148,163,184,0.2)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Radar dataKey="value" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.22} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="saas-card p-5">
              <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--hs-text)' }}>
                Score Comparison
              </h3>
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={radarData} barSize={16}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--hs-surface)',
                      border: '1px solid var(--hs-border-strong)',
                      borderRadius: 10,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="value" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="saas-card p-5 space-y-2.5">
              <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--hs-text)' }}>
                <Star size={15} className="text-emerald-500" /> Key Strengths
              </h3>
              {report.strengths.map((s, i) => (
                <p key={i} className="text-xs flex items-start gap-2" style={{ color: 'var(--hs-text-muted)' }}>
                  <CheckCircle size={13} className="text-emerald-500 flex-shrink-0 mt-0.5" /> {s}
                </p>
              ))}
            </div>

            <div className="saas-card p-5 space-y-2.5">
              <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--hs-text)' }}>
                <BarChart3 size={15} className="text-amber-500" /> Areas to Improve
              </h3>
              {report.weaknesses.map((w, i) => (
                <p key={i} className="text-xs flex items-start gap-2" style={{ color: 'var(--hs-text-muted)' }}>
                  <ArrowRight size={13} className="text-amber-500 flex-shrink-0 mt-0.5" /> {w}
                </p>
              ))}
            </div>
          </div>

          {report.recommended_resources?.length > 0 && (
            <div className="saas-card p-5">
              <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--hs-text)' }}>
                Recommended Follow-up Resources
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {report.recommended_resources.map((r, i) => {
                  const safe = sanitizeExternalUrl(r.url);
                  if (!safe) return null;
                  return (
                    <a
                      key={i}
                      href={safe}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-xl flex items-center justify-between hover:bg-indigo-500/5"
                      style={{ border: '1px solid var(--hs-border)' }}
                    >
                      <span className="text-xs font-semibold" style={{ color: 'var(--hs-text)' }}>
                        {r.title}
                      </span>
                      <span className="text-[11px]" style={{ color: 'var(--hs-text-subtle)' }}>
                        {r.platform}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button onClick={() => setStage('setup')} className="btn-primary flex items-center gap-2 text-xs">
              <Play size={14} /> Practice Again
            </button>
            <button onClick={() => navigate('/chat')} className="btn-secondary flex items-center gap-2 text-xs">
              <MessageSquare size={14} /> Discuss With AI Mentor
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
