import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, Search, CheckCircle, XCircle, AlertTriangle, TrendingUp, Zap, ArrowRight } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';
import { mockJobDescription } from '../lib/mockData';
import type { JobDescription } from '../types';

export function JobAnalyzerPage() {
  const [jd, setJd] = useState<JobDescription | null>(null);
  const [formData, setFormData] = useState({ title: '', company: '', text: '' });
  const [analyzing, setAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    if (!formData.text.trim()) return;
    setAnalyzing(true);
    await new Promise((r) => setTimeout(r, 2000));
    setJd({ ...mockJobDescription, title: formData.title || mockJobDescription.title, company: formData.company || mockJobDescription.company });
    setAnalyzing(false);
  };

  const radarData = jd ? [
    { subject: 'Technical Skills', value: jd.match_score },
    { subject: 'Keywords', value: 100 - jd.missing_keywords.length * 12 },
    { subject: 'Experience', value: 75 },
    { subject: 'Education', value: 90 },
    { subject: 'Certifications', value: 65 },
    { subject: 'Tools', value: jd.match_score - 10 },
  ] : [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-white">Job Description Analyzer</h2>
        <p className="text-sm text-white/50 mt-1">Paste a job description to see how well your resume matches</p>
      </div>

      {/* Input Form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-2xl"
        style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">Job Title</label>
            <input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Senior Frontend Developer"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">Company (optional)</label>
            <input
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              placeholder="e.g. Google"
              className="input-field"
            />
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium text-white/70 mb-2">Job Description</label>
          <textarea
            value={formData.text}
            onChange={(e) => setFormData({ ...formData, text: e.target.value })}
            placeholder="Paste the full job description here..."
            rows={8}
            className="input-field resize-none"
          />
        </div>
        <div className="flex gap-3">
          <button onClick={handleAnalyze} disabled={analyzing || !formData.text.trim()}
            className="btn-primary flex items-center gap-2 disabled:opacity-50">
            {analyzing
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Analyzing...</>
              : <><Search size={16} />Analyze Match</>}
          </button>
          <button onClick={() => { setFormData({ title: 'Senior Frontend Developer', company: 'Google', text: 'We are looking for a Senior Frontend Developer proficient in React, TypeScript, GraphQL, Docker, AWS, Git, Testing and CI/CD...' }); }}
            className="btn-secondary text-sm">
            Load Sample
          </button>
        </div>
      </motion.div>

      {/* Results */}
      <AnimatePresence>
        {jd && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
            {/* Big Match Score */}
            <div className="p-6 rounded-2xl text-center relative overflow-hidden"
              style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.1))', border: '1px solid rgba(99,102,241,0.25)' }}>
              <div className="absolute inset-0 opacity-10 animate-gradient"
                style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7, #22d3ee, #6366f1)', backgroundSize: '300% 300%' }} />
              <div className="relative z-10">
                <p className="text-sm text-white/50 mb-2">Overall Match Score</p>
                <motion.p
                  className="text-6xl font-black gradient-text mb-2"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                >
                  {jd.match_score}%
                </motion.p>
                <p className="text-sm text-white/60">{jd.title} @ {jd.company}</p>
                <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm"
                  style={{
                    background: jd.match_score >= 75 ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                    color: jd.match_score >= 75 ? '#34d399' : '#fbbf24',
                    border: `1px solid ${jd.match_score >= 75 ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
                  }}>
                  {jd.match_score >= 75 ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                  {jd.match_score >= 75 ? 'Strong Match — Apply Now!' : 'Moderate Match — Improve Skills First'}
                </div>
              </div>
            </div>

            {/* Grid: Skills + Radar */}
            <div className="grid md:grid-cols-2 gap-5">
              {/* Skill Cards */}
              <div className="space-y-4">
                <div className="p-5 rounded-2xl"
                  style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-400" /> Matching Skills ({jd.matching_skills.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {jd.matching_skills.map((s) => (
                      <span key={s} className="px-3 py-1.5 rounded-lg text-sm font-medium"
                        style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#34d399' }}>
                        ✓ {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-5 rounded-2xl"
                  style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <XCircle size={16} className="text-red-400" /> Missing Skills ({jd.missing_skills.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {jd.missing_skills.map((s) => (
                      <span key={s} className="px-3 py-1.5 rounded-lg text-sm font-medium"
                        style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
                        ✗ {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-5 rounded-2xl"
                  style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <Zap size={16} className="text-yellow-400" /> Recommended to Add
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {jd.recommended_skills.map((s) => (
                      <span key={s} className="px-3 py-1.5 rounded-lg text-sm font-medium"
                        style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#fbbf24' }}>
                        + {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Radar */}
              <div className="space-y-4">
                <div className="p-5 rounded-2xl"
                  style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <h3 className="font-semibold text-white mb-3">Skill Match Radar</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="rgba(255,255,255,0.07)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                      <Radar name="Match" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="p-5 rounded-2xl"
                  style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <AlertTriangle size={16} className="text-orange-400" /> Missing Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {jd.missing_keywords.map((k) => (
                      <span key={k} className="px-2.5 py-1 rounded-lg text-xs"
                        style={{ background: 'rgba(251,146,60,0.1)', border: '1px solid rgba(251,146,60,0.2)', color: '#fb923c' }}>
                        {k}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-white/60">Interview Readiness</span>
                      <span className="font-bold text-white">{jd.interview_readiness}%</span>
                    </div>
                    <div className="progress-bar">
                      <motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${jd.interview_readiness}%` }} transition={{ duration: 1 }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="flex gap-3">
              <button className="btn-primary flex items-center gap-2">
                <TrendingUp size={16} /> Practice Interview for This Role <ArrowRight size={16} />
              </button>
              <button onClick={() => setJd(null)} className="btn-secondary">Analyze Another JD</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
