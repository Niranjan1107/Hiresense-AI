import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import {
  Upload, FileText, CheckCircle, AlertTriangle, XCircle,
  Download, RefreshCw, ChevronDown, ChevronUp, Zap, Target
} from 'lucide-react';
import { mockResume } from '../lib/mockData';
import type { Resume, ResumeSuggestion } from '../types';

function SuggestionItem({ s }: { s: ResumeSuggestion }) {
  const [open, setOpen] = useState(false);
  const icons = { critical: XCircle, warning: AlertTriangle, improvement: Zap };
  const colors = { critical: '#ef4444', warning: '#f59e0b', improvement: '#6366f1' };
  const Icon = icons[s.type];
  const color = colors[s.type];

  return (
    <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${color}20` }}>
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 p-4 hover:bg-white/3 text-left transition-colors">
        <Icon size={16} style={{ color }} className="flex-shrink-0" />
        <div className="flex-1">
          <span className="text-xs font-semibold uppercase tracking-wide mr-2" style={{ color }}>{s.type}</span>
          <span className="text-xs text-white/50">{s.section}</span>
          <p className="text-sm text-white mt-0.5">{s.message}</p>
        </div>
        {open ? <ChevronUp size={14} className="text-white/30" /> : <ChevronDown size={14} className="text-white/30" />}
      </button>
      <AnimatePresence>
        {open && s.example && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="px-4 pb-4 ml-7">
              <div className="rounded-lg p-3 text-xs text-white/60 italic"
                style={{ background: `${color}10`, borderLeft: `3px solid ${color}` }}>
                <p className="text-white/40 text-xs mb-1 not-italic font-semibold">Example:</p>
                {s.example}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ResumePage() {
  const [resume, setResume] = useState<Resume | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'suggestions' | 'experience'>('overview');

  const onDrop = useCallback((files: File[]) => {
    if (!files[0]) return;
    setUploading(true);
    setProgress(0);
    // Simulate upload + analysis
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setUploading(false);
            setResume(mockResume);
          }, 400);
          return 100;
        }
        return p + Math.random() * 15;
      });
    }, 200);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'] }, maxFiles: 1,
  });

  const ScoreBar = ({ label, value, color }: { label: string; value: number; color: string }) => (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-xs text-white/60">{label}</span>
        <span className="text-xs font-bold" style={{ color }}>{value}%</span>
      </div>
      <div className="progress-bar">
        <motion.div
          className="progress-fill"
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{ background: `linear-gradient(90deg, ${color}88, ${color})` }}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white">Resume Analysis</h2>
        <p className="text-sm text-white/50 mt-1">Upload your resume for AI-powered ATS scoring and suggestions</p>
      </div>

      {!resume && !uploading && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Drop Zone */}
          <div
            {...getRootProps()}
            className="border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300"
            style={{
              borderColor: isDragActive ? '#6366f1' : 'rgba(255,255,255,0.15)',
              background: isDragActive ? 'rgba(99,102,241,0.08)' : 'rgba(15,15,26,0.6)',
            }}
          >
            <input {...getInputProps()} />
            <motion.div animate={{ y: isDragActive ? -8 : 0 }} transition={{ duration: 0.3 }}>
              <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                <Upload size={28} className="text-white" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                {isDragActive ? 'Drop your resume here!' : 'Upload Your Resume'}
              </h3>
              <p className="text-sm text-white/50 mb-4">Drag & drop your PDF resume here, or click to browse</p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white"
                style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                <FileText size={16} /> Choose PDF File
              </div>
              <p className="text-xs text-white/30 mt-3">Only PDF files supported • Max 10MB</p>
            </motion.div>
          </div>

          {/* Use Mock Data Button */}
          <div className="text-center mt-4">
            <button onClick={() => setResume(mockResume)}
              className="text-sm text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
              Or view a sample resume analysis →
            </button>
          </div>
        </motion.div>
      )}

      {/* Upload Progress */}
      {uploading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="p-8 rounded-2xl text-center"
          style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
            <RefreshCw size={24} className="text-white animate-spin" />
          </div>
          <h3 className="font-bold text-white mb-2">Analyzing your resume...</h3>
          <p className="text-sm text-white/50 mb-4">AI is extracting skills, experience, and calculating ATS score</p>
          <div className="max-w-sm mx-auto">
            <div className="progress-bar h-2 mb-2">
              <motion.div className="progress-fill h-full" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs text-white/40">{Math.round(progress)}%</p>
          </div>
        </motion.div>
      )}

      {/* Resume Analysis Results */}
      {resume && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          {/* File Banner */}
          <div className="flex items-center justify-between p-4 rounded-2xl"
            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-indigo-500/20">
                <FileText size={18} className="text-indigo-400" />
              </div>
              <div>
                <p className="font-medium text-white">{resume.file_name}</p>
                <p className="text-xs text-white/40">Analyzed {new Date(resume.created_at).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setResume(null)}
                className="btn-secondary text-sm py-2 px-3 flex items-center gap-2">
                <Upload size={14} /> New Resume
              </button>
              <button className="btn-primary text-sm py-2 px-3 flex items-center gap-2">
                <Download size={14} /> Download Improved
              </button>
            </div>
          </div>

          {/* Score Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'ATS Score', value: resume.ats_score, color: '#6366f1', icon: Target },
              { label: 'Quality Score', value: resume.quality_score, color: '#a855f7', icon: CheckCircle },
              { label: 'Skills Found', value: resume.parsed_skills.length, color: '#22d3ee', icon: Zap, suffix: '' },
              { label: 'Issues Found', value: resume.suggestions.length, color: '#f59e0b', icon: AlertTriangle, suffix: '' },
            ].map((s) => (
              <div key={s.label} className="p-4 rounded-2xl text-center"
                style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="w-8 h-8 rounded-lg mx-auto mb-2 flex items-center justify-center"
                  style={{ background: `${s.color}20` }}>
                  <s.icon size={16} style={{ color: s.color }} />
                </div>
                <p className="text-2xl font-black text-white">{s.value}{s.suffix ?? '%'}</p>
                <p className="text-xs text-white/40 mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 p-1 rounded-xl w-fit"
            style={{ background: 'rgba(255,255,255,0.05)' }}>
            {(['overview', 'skills', 'suggestions', 'experience'] as const).map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? 'text-white' : 'text-white/40 hover:text-white/70'}`}
                style={activeTab === tab ? { background: 'linear-gradient(135deg, #6366f1, #a855f7)' } : {}}>
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="grid md:grid-cols-2 gap-5">
                {/* Scores */}
                <div className="p-5 rounded-2xl space-y-4"
                  style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <h3 className="font-semibold text-white">Score Breakdown</h3>
                  <ScoreBar label="ATS Compatibility" value={resume.ats_score} color="#6366f1" />
                  <ScoreBar label="Resume Quality" value={resume.quality_score} color="#a855f7" />
                  <ScoreBar label="Keywords Density" value={72} color="#22d3ee" />
                  <ScoreBar label="Format & Structure" value={88} color="#10b981" />
                  <ScoreBar label="Impact Statements" value={65} color="#f59e0b" />
                </div>

                {/* Missing Sections */}
                <div className="p-5 rounded-2xl space-y-3"
                  style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <h3 className="font-semibold text-white">Missing Sections</h3>
                  {resume.missing_sections.map((s) => (
                    <div key={s} className="flex items-center gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                      <XCircle size={14} className="text-red-400" />
                      <span className="text-sm text-white/70">{s}</span>
                    </div>
                  ))}
                  <h3 className="font-semibold text-white mt-4">Weak Bullet Points</h3>
                  {resume.weak_bullets.map((b) => (
                    <div key={b} className="flex items-center gap-3 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                      <AlertTriangle size={14} className="text-yellow-400" />
                      <span className="text-sm text-white/60 italic">"{b}"</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'skills' && (
              <motion.div key="skills" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="p-5 rounded-2xl"
                style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <h3 className="font-semibold text-white mb-4">Detected Skills ({resume.parsed_skills.length})</h3>
                <div className="flex flex-wrap gap-2 mb-6">
                  {resume.parsed_skills.map((skill) => (
                    <motion.span
                      key={skill}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      whileHover={{ scale: 1.05 }}
                      className="px-3 py-1.5 rounded-lg text-sm font-medium"
                      style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)', color: '#818cf8' }}
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
                <h3 className="font-semibold text-white mb-3">Certifications</h3>
                <div className="flex flex-wrap gap-2">
                  {resume.parsed_certifications.map((cert) => (
                    <span key={cert} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm"
                      style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#34d399' }}>
                      <CheckCircle size={12} /> {cert}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'suggestions' && (
              <motion.div key="suggestions" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="space-y-3">
                <p className="text-sm text-white/50">Click on any suggestion to see an example</p>
                {resume.suggestions.map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                    <SuggestionItem s={s} />
                  </motion.div>
                ))}
              </motion.div>
            )}

            {activeTab === 'experience' && (
              <motion.div key="experience" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="space-y-4">
                {resume.parsed_experience.map((exp, i) => (
                  <div key={i} className="p-5 rounded-2xl"
                    style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-white">{exp.title}</h3>
                        <p className="text-sm text-indigo-400">{exp.company}</p>
                      </div>
                      <span className="text-xs text-white/40 bg-white/5 px-2 py-1 rounded-lg">{exp.duration}</span>
                    </div>
                    <ul className="space-y-1.5">
                      {exp.bullets.map((b, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-white/60">
                          <span className="w-1 h-1 rounded-full bg-indigo-400 mt-2 flex-shrink-0" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {resume.parsed_projects.map((proj, i) => (
                  <div key={i} className="p-5 rounded-2xl"
                    style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(168,85,247,0.15)' }}>
                    <h3 className="font-bold text-white mb-1">{proj.name}</h3>
                    <p className="text-sm text-white/60 mb-3">{proj.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {proj.tech.map((t) => (
                        <span key={t} className="px-2 py-1 rounded-lg text-xs"
                          style={{ background: 'rgba(168,85,247,0.1)', color: '#c084fc' }}>{t}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
