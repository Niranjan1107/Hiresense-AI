import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Editor from '@monaco-editor/react';
import {
  Play, CheckCircle, XCircle, Clock, Code2, RotateCcw,
  ChevronRight, Zap, Trophy
} from 'lucide-react';
import { mockCodingProblems } from '../lib/mockData';
import type { CodingProblem } from '../types';

const LANGUAGES = ['javascript', 'python', 'java', 'cpp'];

interface TestResult {
  passed: boolean;
  input: string;
  expected: string;
  got: string;
  time: number;
}

export function CodingPage() {
  const [selectedProblem, setSelectedProblem] = useState<CodingProblem | null>(null);
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [timeUsed, setTimeUsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (selectedProblem) {
      setCode(selectedProblem.starter_code[language] || '');
      setResults(null);
      setTimeUsed(0);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => setTimeUsed((t) => t + 1), 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [selectedProblem, language]);

  const handleRun = async () => {
    if (!selectedProblem || !code.trim()) return;
    setRunning(true);
    await new Promise((r) => setTimeout(r, 1500));

    // Simulate test results
    const mockResults: TestResult[] = selectedProblem.examples.map((ex, i) => ({
      passed: i !== 1, // Fail one to make it interesting
      input: ex.input,
      expected: ex.output,
      got: i === 1 ? '[1,0]' : ex.output,
      time: Math.round(Math.random() * 50 + 10),
    }));
    // Add hidden test cases
    mockResults.push({ passed: true, input: 'Hidden Test 1', expected: '...', got: '...', time: 12 });
    mockResults.push({ passed: Math.random() > 0.3, input: 'Hidden Test 2', expected: '...', got: '...', time: 18 });

    setResults(mockResults);
    setRunning(false);
  };

  const filtered = mockCodingProblems.filter((p) =>
    filter === 'all' || p.difficulty === filter
  );

  const difficultyColor = (d: string) =>
    d === 'easy' ? '#10b981' : d === 'medium' ? '#f59e0b' : '#ef4444';

  return (
    <div className="h-[calc(100vh-80px)] flex gap-5 max-w-full">
      {/* Problem List */}
      {!selectedProblem && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 w-full max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Coding Challenges</h2>
              <p className="text-sm text-white/50 mt-1">Practice problems with AI code review and Judge0 execution</p>
            </div>
            <div className="flex gap-2">
              {['all', 'easy', 'medium', 'hard'].map((f) => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${filter === f ? 'text-white' : 'text-white/40'}`}
                  style={filter === f ? { background: 'linear-gradient(135deg, #6366f1, #a855f7)' } : { background: 'rgba(255,255,255,0.05)' }}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filtered.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ x: 3 }}
                onClick={() => setSelectedProblem(p)}
                className="flex items-center justify-between p-5 rounded-2xl cursor-pointer"
                style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${difficultyColor(p.difficulty)}15` }}>
                    <Code2 size={18} style={{ color: difficultyColor(p.difficulty) }} />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{p.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="badge text-xs font-bold"
                        style={{ color: difficultyColor(p.difficulty), background: `${difficultyColor(p.difficulty)}15` }}>
                        {p.difficulty}
                      </span>
                      <span className="text-xs text-white/30">{p.topic}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-white/30">⏱ {p.time_limit_ms}ms</span>
                  <ChevronRight size={16} className="text-white/30" />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Editor View */}
      {selectedProblem && (
        <div className="flex flex-col md:flex-row gap-4 w-full h-full overflow-y-auto md:overflow-hidden">
          {/* Problem Statement */}
          <div className="w-full md:w-96 flex-shrink-0 md:overflow-y-auto pr-1"
            style={{ scrollbarWidth: 'thin' }}>
            <div className="space-y-4">
              <button onClick={() => { setSelectedProblem(null); setResults(null); }}
                className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
                ← Back to Problems
              </button>

              <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex items-start justify-between mb-3">
                  <h2 className="font-bold text-white text-lg">{selectedProblem.title}</h2>
                  <span className="badge text-xs font-bold ml-2"
                    style={{ color: difficultyColor(selectedProblem.difficulty), background: `${difficultyColor(selectedProblem.difficulty)}15` }}>
                    {selectedProblem.difficulty}
                  </span>
                </div>
                <p className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap">{selectedProblem.description}</p>
              </div>

              <div className="p-5 rounded-2xl space-y-4" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <h3 className="font-semibold text-white text-sm">Examples</h3>
                {selectedProblem.examples.map((ex, i) => (
                  <div key={i} className="rounded-xl p-3 text-xs font-mono"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <p className="text-white/40 mb-1">Input:</p>
                    <p className="text-green-300 mb-2">{ex.input}</p>
                    <p className="text-white/40 mb-1">Output:</p>
                    <p className="text-indigo-300 mb-2">{ex.output}</p>
                    {ex.explanation && <p className="text-white/30">{ex.explanation}</p>}
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <h3 className="font-semibold text-white text-sm mb-3">Constraints</h3>
                <ul className="space-y-1.5">
                  {selectedProblem.constraints.map((c, i) => (
                    <li key={i} className="text-xs text-white/50 font-mono flex items-start gap-2">
                      <span className="text-indigo-400">•</span> {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Code Editor Area */}
          <div className="flex-1 flex flex-col gap-3 min-w-0 min-h-[500px] md:min-h-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between p-3 rounded-xl"
              style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-center gap-3">
                <select value={language} onChange={(e) => setLanguage(e.target.value)}
                  className="input-field py-1.5 text-sm w-36">
                  {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
                <div className="flex items-center gap-1.5 text-xs text-white/40">
                  <Clock size={12} />
                  {Math.floor(timeUsed / 60)}:{(timeUsed % 60).toString().padStart(2, '0')}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => { setCode(selectedProblem.starter_code[language]); setResults(null); }}
                  className="btn-secondary flex items-center gap-2 py-1.5 px-3 text-sm">
                  <RotateCcw size={13} /> Reset
                </button>
                <button onClick={handleRun} disabled={running}
                  className="btn-primary flex items-center gap-2 py-1.5 px-4 text-sm disabled:opacity-50">
                  {running
                    ? <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Running...</>
                    : <><Play size={14} />Run Code</>}
                </button>
              </div>
            </div>

            {/* Monaco Editor */}
            <div className="flex-1 rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)', minHeight: 300 }}>
              <Editor
                height="100%"
                language={language}
                value={code}
                onChange={(v) => setCode(v ?? '')}
                theme="vs-dark"
                options={{
                  fontSize: 14,
                  fontFamily: 'JetBrains Mono, Fira Code, monospace',
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  wordWrap: 'on',
                  padding: { top: 16, bottom: 16 },
                  lineNumbers: 'on',
                  tabSize: 2,
                }}
              />
            </div>

            {/* Test Results */}
            {results && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl"
                style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-white text-sm">Test Results</h3>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-green-400 flex items-center gap-1">
                      <CheckCircle size={13} /> {results.filter((r) => r.passed).length}/{results.length} Passed
                    </span>
                    {results.every((r) => r.passed) && (
                      <span className="flex items-center gap-1 text-yellow-400">
                        <Trophy size={13} /> Accepted!
                      </span>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {results.map((r, i) => (
                    <div key={i} className="p-3 rounded-xl"
                      style={{
                        background: r.passed ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
                        border: `1px solid ${r.passed ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                      }}>
                      <div className="flex items-center justify-between mb-1.5">
                        {r.passed ? <CheckCircle size={12} className="text-green-400" /> : <XCircle size={12} className="text-red-400" />}
                        <span className="text-xs text-white/30">{r.time}ms</span>
                      </div>
                      <p className="text-xs text-white/50">
                        {r.input.startsWith('Hidden') ? r.input : `Test ${i + 1}`}
                      </p>
                      {!r.passed && (
                        <p className="text-xs text-red-400 mt-1">Expected: {r.expected}, Got: {r.got}</p>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
