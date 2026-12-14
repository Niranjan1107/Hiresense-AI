import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { Play, CheckCircle, XCircle, Clock, Code2, RotateCcw, Sparkles, ChevronRight, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { codingService } from '../services/api';
import { useAppStore } from '../stores';
import type { CodingProblem } from '../types';

const LANGUAGES = ['javascript', 'python', 'typescript'];

interface TestResult {
  case_number: number;
  input: string;
  expected: string;
  passed: boolean;
  runtime_ms: number;
}

interface AiCodeReview {
  time_complexity: string;
  space_complexity: string;
  correctness_score: number;
  feedback: string;
  edge_cases: string[];
  improved_snippet?: string;
}

export function CodingPage() {
  const { theme } = useAppStore();
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<CodingProblem | null>(null);
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [aiReview, setAiReview] = useState<AiCodeReview | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [timeUsed, setTimeUsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    codingService
      .getProblems()
      .then((res) => setProblems(res.data?.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedProblem) {
      setCode(selectedProblem.starter_code[language] || selectedProblem.starter_code.javascript || '');
      setResults(null);
      setAiReview(null);
      setAiError(null);
      setTimeUsed(0);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => setTimeUsed((t) => t + 1), 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [selectedProblem, language]);

  const handleRun = async () => {
    if (!selectedProblem || !code.trim()) return;
    setRunning(true);
    try {
      const res = await codingService.submitCode({
        problem_id: selectedProblem.id,
        code,
        language,
      });
      setResults(res.data.data.results || []);
      toast.success(`Submission: ${res.data.data.status}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Submission failed.');
    } finally {
      setRunning(false);
    }
  };

  const handleAiReview = async () => {
    if (!selectedProblem || !code.trim()) return;
    setReviewing(true);
    setAiError(null);
    try {
      const res = await codingService.analyzeCode({
        problem_id: selectedProblem.id,
        code,
        language,
      });
      setAiReview(res.data.data);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'AI code review unavailable.';
      setAiError(msg);
      toast.error(msg);
    } finally {
      setReviewing(false);
    }
  };

  const filtered = problems.filter((p) => filter === 'all' || p.difficulty === filter);
  const difficultyColor = (d: string) => (d === 'easy' ? '#10b981' : d === 'medium' ? '#f59e0b' : '#ef4444');

  return (
    <div className="max-w-7xl mx-auto">
      {!selectedProblem ? (
        <div className="space-y-5 max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}>
                Coding Practice Problems
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-muted)' }}>
                Solve interview algorithms and request Gemini complexity & edge-case review
              </p>
            </div>
            <div className="flex gap-1.5">
              {['all', 'easy', 'medium', 'hard'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                    filter === f ? 'bg-indigo-600 text-white' : ''
                  }`}
                  style={
                    filter === f ? {} : { backgroundColor: 'var(--hs-surface)', color: 'var(--hs-text-muted)' }
                  }
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filtered.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProblem(p)}
                className="saas-card w-full flex items-center justify-between p-4 text-left"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${difficultyColor(p.difficulty)}18`, color: difficultyColor(p.difficulty) }}
                  >
                    <Code2 size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                      {p.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className="badge capitalize"
                        style={{ color: difficultyColor(p.difficulty), backgroundColor: `${difficultyColor(p.difficulty)}18` }}
                      >
                        {p.difficulty}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                        {p.topic}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight size={16} style={{ color: 'var(--hs-text-subtle)' }} />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 space-y-4">
            <button
              onClick={() => setSelectedProblem(null)}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Back to Problems
            </button>

            <div className="saas-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold" style={{ color: 'var(--hs-text)' }}>
                  {selectedProblem.title}
                </h2>
                <span
                  className="badge capitalize"
                  style={{
                    color: difficultyColor(selectedProblem.difficulty),
                    backgroundColor: `${difficultyColor(selectedProblem.difficulty)}18`,
                  }}
                >
                  {selectedProblem.difficulty}
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--hs-text-muted)' }}>
                {selectedProblem.description}
              </p>
            </div>

            <div className="saas-card p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--hs-text-subtle)' }}>
                Examples
              </h3>
              {selectedProblem.examples.map((ex, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl text-xs font-mono space-y-1"
                  style={{ backgroundColor: 'var(--hs-surface-muted)' }}
                >
                  <p style={{ color: 'var(--hs-text-muted)' }}>Input: {ex.input}</p>
                  <p className="text-indigo-500 font-semibold">Output: {ex.output}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-3">
            <div className="saas-card p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="input-field py-1.5 text-xs w-36"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
                <span className="text-xs tabular-nums flex items-center gap-1" style={{ color: 'var(--hs-text-subtle)' }}>
                  <Clock size={12} /> {Math.floor(timeUsed / 60)}:{(timeUsed % 60).toString().padStart(2, '0')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCode(selectedProblem.starter_code[language] || '')}
                  className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1.5"
                >
                  <RotateCcw size={13} /> Reset
                </button>
                <button
                  onClick={handleAiReview}
                  disabled={reviewing}
                  className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1.5"
                >
                  <Sparkles size={13} /> {reviewing ? 'Reviewing...' : 'AI Review'}
                </button>
                <button
                  onClick={handleRun}
                  disabled={running}
                  className="btn-primary py-1.5 px-4 text-xs flex items-center gap-1.5"
                >
                  <Play size={13} /> {running ? 'Running...' : 'Run & Submit'}
                </button>
              </div>
            </div>

            <div className="saas-card overflow-hidden" style={{ height: 360 }}>
              <Editor
                height="100%"
                language={language}
                value={code}
                onChange={(v) => setCode(v ?? '')}
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                options={{
                  fontSize: 13,
                  fontFamily: 'JetBrains Mono, monospace',
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  padding: { top: 14, bottom: 14 },
                }}
              />
            </div>

            {results && (
              <div className="saas-card p-4 space-y-3">
                <h3 className="text-xs font-bold" style={{ color: 'var(--hs-text)' }}>
                  Sample Test Cases ({results.filter((r) => r.passed).length}/{results.length} Passed)
                </h3>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {results.map((r) => (
                    <div
                      key={r.case_number}
                      className="p-3 rounded-xl text-xs"
                      style={{
                        backgroundColor: r.passed ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
                        border: `1px solid ${r.passed ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold flex items-center gap-1">
                          {r.passed ? (
                            <CheckCircle size={13} className="text-emerald-500" />
                          ) : (
                            <XCircle size={13} className="text-rose-500" />
                          )}
                          Case {r.case_number}
                        </span>
                        <span className="tabular-nums opacity-60">{r.runtime_ms}ms</span>
                      </div>
                      <p className="font-mono truncate">{r.input}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {aiError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-500 flex items-center gap-2">
                <AlertCircle size={14} /> {aiError}
              </div>
            )}

            {aiReview && (
              <div className="saas-card p-4 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 justify-between">
                  <h3 className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--hs-text)' }}>
                    <Sparkles size={14} className="text-indigo-500" /> Gemini AI Code Review
                  </h3>
                  <div className="flex gap-2 text-xs">
                    <span className="badge bg-indigo-500/10 text-indigo-500">Time: {aiReview.time_complexity}</span>
                    <span className="badge bg-sky-500/10 text-sky-500">Space: {aiReview.space_complexity}</span>
                    <span className="badge bg-emerald-500/10 text-emerald-500">Score: {aiReview.correctness_score}%</span>
                  </div>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--hs-text-muted)' }}>
                  {aiReview.feedback}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
