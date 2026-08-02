import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic, MicOff, Camera, CameraOff, Clock, ChevronRight, Trophy,
  Star, BarChart3, MessageSquare, Play, CheckCircle, Brain,
  ArrowRight, Volume2
} from 'lucide-react';
import { mockCompanies, mockJobRoles, mockInterviewReport, simulatedInterviewQuestions } from '../lib/mockData';
import type { Company, JobRole, InterviewReport } from '../types';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';
import Webcam from 'react-webcam';

type Stage = 'setup' | 'active' | 'report';

// Animated timer
function Timer({ seconds, max }: { seconds: number; max: number }) {
  const pct = (seconds / max) * 100;
  const color = seconds < 30 ? '#ef4444' : seconds < 60 ? '#f59e0b' : '#6366f1';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <div role="timer" aria-live="polite" className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
      <Clock size={14} style={{ color }} />
      <span className="text-sm font-bold font-mono" style={{ color }}>
        {mins}:{secs.toString().padStart(2, '0')}
      </span>
    </div>
  );
}

// Score badge
function ScoreBadge({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="text-center p-3 rounded-xl" style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
      <p className="text-xl font-black" style={{ color, fontFamily: 'Space Grotesk, sans-serif' }}>{value}</p>
      <p className="text-xs text-white/50 mt-0.5">{label}</p>
    </div>
  );
}

// AI Avatar Component
function AIAvatar({ isSpeaking, isThinking }: { isSpeaking: boolean; isThinking: boolean }) {
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 200);
    }, Math.random() * 3000 + 3000);
    return () => clearInterval(blinkInterval);
  }, []);

  return (
    <div className="relative w-48 h-48 mx-auto mb-6 flex justify-center items-center rounded-3xl overflow-hidden"
         style={{ background: 'linear-gradient(180deg, rgba(99,102,241,0.1), rgba(15,15,26,0.9))', border: '1px solid rgba(99,102,241,0.3)' }}>
      {/* Background Pulse when speaking */}
      {isSpeaking && (
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="absolute inset-0 bg-indigo-500/10 rounded-3xl"
        />
      )}
      
      {/* Professional AI SVG Avatar */}
      <svg viewBox="0 0 200 200" className="w-full h-full relative z-10">
        {/* Head/Hair outline */}
        <path d="M 60 70 C 60 20, 140 20, 140 70 C 150 70, 150 110, 140 120 C 140 160, 60 160, 60 120 C 50 110, 50 70, 60 70 Z" fill="#1e1e2f" />
        
        {/* Face */}
        <rect x="70" y="60" width="60" height="70" rx="30" fill="#fcd5ce" />
        
        {/* Hair - Professional Bob/Slick */}
        <path d="M 65 75 C 65 40, 135 40, 135 75 C 135 70, 145 60, 130 50 C 100 30, 70 50, 65 75 Z" fill="#2d3748" />

        {/* Eyes */}
        <motion.g animate={blink ? { scaleY: 0.1 } : { scaleY: 1 }} style={{ transformOrigin: '50% 85px' }}>
          <circle cx="85" cy="85" r="4" fill="#4a5568" />
          <circle cx="115" cy="85" r="4" fill="#4a5568" />
          {/* Glasses frame (HR look) */}
          <rect x="75" y="80" width="20" height="10" rx="3" fill="none" stroke="#4a5568" strokeWidth="1.5" />
          <rect x="105" y="80" width="20" height="10" rx="3" fill="none" stroke="#4a5568" strokeWidth="1.5" />
          <line x1="95" y1="85" x2="105" y2="85" stroke="#4a5568" strokeWidth="1.5" />
        </motion.g>

        {/* Mouth (Animates when speaking) */}
        <motion.path 
          d={isSpeaking ? "M 90 110 Q 100 120 110 110 Z" : "M 92 110 Q 100 112 108 110"} 
          fill={isSpeaking ? "#e53e3e" : "transparent"}
          stroke={isSpeaking ? "none" : "#a0aec0"} 
          strokeWidth="2"
          animate={isSpeaking ? { d: ["M 90 110 Q 100 120 110 110 Z", "M 92 110 Q 100 115 108 110 Z", "M 90 110 Q 100 120 110 110 Z"] } : {}}
          transition={isSpeaking ? { repeat: Infinity, duration: 0.4 } : {}}
        />

        {/* Suit / Body */}
        <path d="M 50 200 C 50 150, 150 150, 150 200 Z" fill="#2d3748" />
        {/* Shirt Collar */}
        <path d="M 85 155 L 100 170 L 115 155 Z" fill="#edf2f7" />
        <path d="M 100 170 L 100 200" stroke="#cbd5e0" strokeWidth="2" />
      </svg>
      
      {/* Typing/Thinking indicator overlay */}
      {isThinking && (
        <div className="absolute bottom-4 right-4 bg-white/10 backdrop-blur-md rounded-full px-3 py-1 flex gap-1 border border-white/20 shadow-lg">
          <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, delay: 0 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
          <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, delay: 0.2 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
          <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, delay: 0.4 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
        </div>
      )}
    </div>
  );
}

export function InterviewPage() {
  const [stage, setStage] = useState<Stage>('setup');
  const [selectedRole, setSelectedRole] = useState<JobRole | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [questionIndex, setQIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [answers, setAnswers] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(120);
  const [isRecording, setIsRecording] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [interviewType, setInterviewType] = useState<'technical' | 'hr' | 'company'>('technical');
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const webcamRef = useRef<Webcam>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const questions = simulatedInterviewQuestions[selectedRole?.id ?? 'sde'] ?? simulatedInterviewQuestions.sde;

  useEffect(() => {
    if (stage !== 'active') return;
    setTimeLeft(120);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0) { handleNextQuestion(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [stage, questionIndex]);

  const startInterview = () => {
    if (!selectedRole) return;
    setStage('active');
    setQIndex(0);
    setAnswers([]);
    setCurrentAnswer('');
    
    // Simulate initial greeting
    setAiThinking(true);
    setTimeout(() => {
      setAiThinking(false);
      setAiSpeaking(true);
      setTimeout(() => setAiSpeaking(false), 4000); // avatar welcomes for 4s
    }, 1000);
  };

  const handleNextQuestion = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setAnswers((prev) => [...prev, currentAnswer]);
    setCurrentAnswer('');
    if (questionIndex + 1 >= questions.length) {
      setStage('report');
    } else {
      setAiThinking(true);
      setTimeout(() => {
        setQIndex((i) => i + 1);
        setAiThinking(false);
        setAiSpeaking(true);
        setTimeout(() => setAiSpeaking(false), Math.min(4000, questions[questionIndex + 1].length * 50));
      }, 1500); // 1.5s thinking delay
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      setCurrentAnswer((a) => a + ' [Voice recorded]');
    } else {
      setIsRecording(true);
      if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SR();
        recognition.continuous = true;
        recognition.onresult = (e: any) => {
          const transcript = Array.from(e.results).map((r: any) => r[0].transcript).join(' ');
          setCurrentAnswer(transcript);
        };
        recognition.start();
      }
    }
  };

  const report = mockInterviewReport;
  const radarData = [
    { subject: 'Technical', value: report.technical_score },
    { subject: 'Communication', value: report.communication_score },
    { subject: 'Confidence', value: report.confidence_score },
    { subject: 'Grammar', value: report.grammar_score },
    { subject: 'Behavior', value: report.behavior_score },
    { subject: 'Problem Solving', value: report.problem_solving_score },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* SETUP STAGE */}
      {stage === 'setup' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white">AI Interview Session</h2>
            <p className="text-sm text-white/50 mt-1">Configure your mock interview and let Gemini AI adapt questions to your profile</p>
          </div>

          {/* Interview Type */}
          <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h3 className="font-semibold text-white mb-4">Interview Type</h3>
            <div className="grid grid-cols-3 gap-3">
              {(['technical', 'hr', 'company'] as const).map((type) => (
                <button key={type} aria-label={`Select ${type} interview`} onClick={() => setInterviewType(type)}
                  className={`p-4 rounded-xl capitalize font-medium text-sm transition-all ${interviewType === type ? 'text-white' : 'text-white/50 hover:text-white/80'}`}
                  style={interviewType === type
                    ? { background: 'linear-gradient(135deg, #6366f1, #a855f7)', border: '1px solid transparent' }
                    : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  {type === 'technical' && '💻'} {type === 'hr' && '👥'} {type === 'company' && '🏢'} {type}
                </button>
              ))}
            </div>
          </div>

          {/* Job Role Selection */}
          {interviewType !== 'company' && (
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="font-semibold text-white mb-4">Select Role</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {mockJobRoles.map((role) => (
                  <motion.button
                    key={role.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedRole(role)}
                    aria-label={`Select ${role.title}`}
                    className={`p-4 rounded-xl text-left transition-all ${selectedRole?.id === role.id ? 'ring-1 ring-indigo-500' : ''}`}
                    style={selectedRole?.id === role.id
                      ? { background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.4)' }
                      : { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                  >
                    <span className="text-2xl mb-2 block">{role.icon}</span>
                    <p className="text-sm font-medium text-white">{role.title}</p>
                    <p className="text-xs text-white/40 mt-1">{role.typical_questions} questions</p>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Company Mode */}
          {interviewType === 'company' && (
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="font-semibold text-white mb-1">Select Company</h3>
              <p className="text-xs text-white/40 mb-4">AI adapts question style and difficulty to match real company interviews</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {mockCompanies.map((c) => (
                  <motion.button
                    key={c.id}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => { setSelectedCompany(c); setSelectedRole(mockJobRoles[0]); }}
                    aria-label={`Select ${c.name}`}
                    className={`p-4 rounded-xl text-center transition-all ${selectedCompany?.id === c.id ? 'ring-1 ring-indigo-500' : ''}`}
                    style={selectedCompany?.id === c.id
                      ? { background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.4)' }
                      : { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                  >
                    <span className="text-3xl mb-2 block">{c.logo}</span>
                    <p className="text-sm font-medium text-white">{c.name}</p>
                    <span className={`badge text-xs mt-1 ${c.difficulty === 'very_hard' ? 'text-red-400' : c.difficulty === 'hard' ? 'text-orange-400' : 'text-yellow-400'}`}
                      style={{ background: c.difficulty === 'very_hard' ? 'rgba(239,68,68,0.1)' : c.difficulty === 'hard' ? 'rgba(251,146,60,0.1)' : 'rgba(245,158,11,0.1)' }}>
                      {c.difficulty.replace('_', ' ')}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Difficulty + Camera/Mic */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="font-semibold text-white mb-4">Difficulty</h3>
              <div className="grid grid-cols-3 gap-3">
                {(['easy', 'medium', 'hard'] as const).map((d) => (
                  <button key={d} aria-label={`Select ${d} difficulty`} onClick={() => setDifficulty(d)}
                    className={`p-3 rounded-xl capitalize text-sm font-medium transition-all ${difficulty === d ? 'text-white' : 'text-white/50'}`}
                    style={difficulty === d
                      ? { background: d === 'easy' ? 'rgba(16,185,129,0.2)' : d === 'medium' ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)', border: `1px solid ${d === 'easy' ? '#10b981' : d === 'medium' ? '#f59e0b' : '#ef4444'}44` }
                      : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    {d === 'easy' ? '🟢' : d === 'medium' ? '🟡' : '🔴'} {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="font-semibold text-white mb-4">Media Settings</h3>
              <div className="space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm text-white/70 flex items-center gap-2"><Mic size={16} />Enable Microphone</span>
                  <div className={`w-10 h-5 rounded-full transition-colors cursor-pointer ${isRecording ? 'bg-indigo-500' : 'bg-white/20'}`}
                    onClick={() => setIsRecording(!isRecording)}>
                    <div className={`w-4 h-4 rounded-full bg-white m-0.5 transition-transform ${isRecording ? 'translate-x-5' : ''}`} />
                  </div>
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm text-white/70 flex items-center gap-2"><Camera size={16} />Enable Webcam</span>
                  <div className={`w-10 h-5 rounded-full transition-colors cursor-pointer ${showCamera ? 'bg-indigo-500' : 'bg-white/20'}`}
                    onClick={() => setShowCamera(!showCamera)}>
                    <div className={`w-4 h-4 rounded-full bg-white m-0.5 transition-transform ${showCamera ? 'translate-x-5' : ''}`} />
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Start Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={startInterview}
            disabled={!selectedRole}
            aria-label="Start Interview"
            className="w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', boxShadow: '0 8px 30px rgba(99,102,241,0.35)' }}
          >
            <Play size={22} /> Start AI Interview Session <ArrowRight size={18} />
          </motion.button>
        </motion.div>
      )}

      {/* ACTIVE INTERVIEW */}
      {stage === 'active' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between p-4 rounded-2xl"
            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                <Brain size={16} className="text-white" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">{selectedRole?.title} Interview</p>
                <p className="text-xs text-white/40">Question {questionIndex + 1} of {questions.length}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Timer seconds={timeLeft} max={120} />
              <div className="flex gap-1">
                {questions.map((_, i) => (
                  <div key={i} className="w-2 h-2 rounded-full transition-all"
                    style={{ background: i < questionIndex ? '#6366f1' : i === questionIndex ? '#a855f7' : 'rgba(255,255,255,0.15)' }} />
                ))}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {/* Question + Answer */}
            <div className="md:col-span-2 space-y-4">
              {/* Question */}
              <motion.div
                key={questionIndex}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-6 rounded-2xl"
                style={{ background: 'rgba(15,15,26,0.9)', border: '1px solid rgba(99,102,241,0.3)' }}
              >
                <AIAvatar isSpeaking={aiSpeaking} isThinking={aiThinking} />
                
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                    AI
                  </div>
                  <div className="flex-1">
                    {questionIndex === 0 && !answers.length && (
                      <p className="text-indigo-400 font-medium mb-2 italic">"Welcome to your interview. Let's begin."</p>
                    )}
                    <p className="text-white font-medium leading-relaxed">{questions[questionIndex]}</p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setAiSpeaking(true);
                    setTimeout(() => setAiSpeaking(false), 3000);
                  }}
                  aria-label="Read question aloud"
                  className="flex items-center gap-2 text-xs text-white/40 hover:text-white/70 transition-colors">
                  <Volume2 size={13} /> Read aloud
                </button>
              </motion.div>

              {/* Answer Input */}
              <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-white/70">Your Answer</label>
                  <div className="flex items-center gap-2">
                    <button onClick={toggleRecording}
                      aria-label={isRecording ? "Stop Recording" : "Start Recording"}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isRecording ? 'animate-pulse-glow' : ''}`}
                      style={{ background: isRecording ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.05)', border: `1px solid ${isRecording ? '#ef4444' : 'rgba(255,255,255,0.1)'}` }}>
                      {isRecording ? <MicOff size={14} className="text-red-400" /> : <Mic size={14} className="text-white/60" />}
                    </button>
                    {isRecording && <span className="text-xs text-red-400 animate-pulse">● Recording</span>}
                  </div>
                </div>
                <textarea
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder="Type your answer here, or click the mic to record your voice..."
                  rows={6}
                  className="input-field resize-none w-full"
                />
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-white/30">{currentAnswer.length} characters</span>
                  <button onClick={handleNextQuestion}
                    className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
                    {questionIndex + 1 >= questions.length ? 'Finish Interview' : 'Next Question'}
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Webcam + Tips */}
            <div className="space-y-4">
              {showCamera && (
                <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                  <Webcam ref={webcamRef} className="w-full" mirrored />
                  <div className="p-3 text-center text-xs text-white/40">Live camera feed</div>
                </div>
              )}

              <div className="p-4 rounded-2xl space-y-2"
                style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <p className="text-xs font-semibold text-white/60 mb-3">💡 Quick Tips</p>
                {['Use the STAR method for behavioral questions', 'Speak clearly and at a moderate pace', 'Structure your answer: Situation → Task → Action → Result', 'It\'s OK to take 10-15 seconds to think before answering'].map((tip) => (
                  <p key={tip} className="text-xs text-white/40 flex gap-2">
                    <CheckCircle size={11} className="text-green-400 flex-shrink-0 mt-0.5" /> {tip}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* REPORT STAGE */}
      {stage === 'report' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Overall Score Hero */}
          <div className="p-8 rounded-2xl text-center relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.1))', border: '1px solid rgba(99,102,241,0.25)' }}>
            <Trophy size={40} className="mx-auto mb-3 text-yellow-400" />
            <p className="text-sm text-white/50 mb-2">Interview Complete!</p>
            <motion.p
              className="text-7xl font-black gradient-text mb-2"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 150 }}
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              {report.overall_score}
            </motion.p>
            <p className="text-white/50 text-sm">/100 Overall Score</p>
            <div className="flex justify-center gap-1 mt-3">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} size={18} className={i < Math.round(report.overall_score / 20) ? 'fill-yellow-400 text-yellow-400' : 'text-white/10'} />
              ))}
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ScoreBadge label="Technical" value={report.technical_score} color="#6366f1" />
            <ScoreBadge label="Communication" value={report.communication_score} color="#a855f7" />
            <ScoreBadge label="Confidence" value={report.confidence_score} color="#22d3ee" />
            <ScoreBadge label="Problem Solving" value={report.problem_solving_score} color="#10b981" />
            <ScoreBadge label="Grammar" value={report.grammar_score} color="#f59e0b" />
            <ScoreBadge label="Eye Contact" value={report.eye_contact_score} color="#ec4899" />
            <ScoreBadge label="Behavior" value={report.behavior_score} color="#8b5cf6" />
            <ScoreBadge label="Overall" value={report.overall_score} color="#6366f1" />
          </div>

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="font-semibold text-white mb-4">Performance Radar</h3>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                  <Radar dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="font-semibold text-white mb-4">Score Comparison</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={radarData} barSize={12}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} axisLine={false} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: 'rgba(14,14,24,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="value" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <Star size={16} className="text-green-400" /> Strengths
              </h3>
              <div className="space-y-2">
                {report.strengths.map((s, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-white/70">
                    <CheckCircle size={14} className="text-green-400 flex-shrink-0 mt-0.5" /> {s}
                  </div>
                ))}
              </div>
            </div>
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <BarChart3 size={16} className="text-orange-400" /> Areas to Improve
              </h3>
              <div className="space-y-2">
                {report.weaknesses.map((w, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-white/70">
                    <ArrowRight size={14} className="text-orange-400 flex-shrink-0 mt-0.5" /> {w}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Improvement Plan */}
          <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h3 className="font-semibold text-white mb-4">📋 Improvement Plan</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {report.improvement_plan.map((item, i) => (
                <div key={i} className="p-4 rounded-xl" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
                  <p className="text-sm font-bold text-indigo-300 mb-1">{item.area}</p>
                  <p className="text-xs text-white/60 mb-2">{item.action}</p>
                  <span className="badge text-xs text-white/40" style={{ background: 'rgba(255,255,255,0.05)' }}>⏱ {item.timeline}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Resources */}
          <div className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h3 className="font-semibold text-white mb-4">📚 Recommended Resources</h3>
            <div className="grid md:grid-cols-3 gap-3">
              {report.recommended_resources.map((r, i) => (
                <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
                  className="p-4 rounded-xl hover:bg-white/5 transition-colors block"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{r.type === 'video' ? '🎬' : r.type === 'course' ? '🎓' : r.type === 'book' ? '📖' : '📄'}</span>
                    <span className="text-xs text-white/40">{r.platform}</span>
                  </div>
                  <p className="text-sm font-medium text-white">{r.title}</p>
                </a>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <button onClick={() => { setStage('setup'); setQIndex(0); }} className="btn-primary flex items-center gap-2">
              <Play size={16} /> Practice Again
            </button>
            <button className="btn-secondary flex items-center gap-2">
              <MessageSquare size={16} /> Chat About Results
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
