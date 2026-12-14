import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Zap,
  ArrowRight,
  ExternalLink,
  BookOpen,
  Trash2,
  Map,
  Sparkles,
} from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import { jdService, resumeService, roadmapService } from '../services/api';
import { sanitizeExternalUrl } from '../lib/sanitizeUrl';
import type { JobDescription, Resume } from '../types';

export function JobAnalyzerPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [history, setHistory] = useState<JobDescription[]>([]);
  const [jd, setJd] = useState<JobDescription | null>(null);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [formData, setFormData] = useState({ title: '', company: '', text: '' });
  const [analyzing, setAnalyzing] = useState(false);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([resumeService.getResumes(), jdService.getHistory()])
      .then(([resResp, jdResp]) => {
        const resList: Resume[] = resResp.data?.data || [];
        const jdList: JobDescription[] = jdResp.data?.data || [];
        setResumes(resList);
        setHistory(jdList);

        const paramResume = searchParams.get('resumeId');
        const paramJd = searchParams.get('id');

        if (paramResume && resList.some((r) => r.id === paramResume)) {
          setSelectedResumeId(paramResume);
        } else if (resList[0]) {
          setSelectedResumeId(resList[0].id);
        }

        if (paramJd) {
          const picked = jdList.find((j) => j.id === paramJd);
          if (picked) setJd(picked);
        } else if (jdList[0]) {
          setJd(jdList[0]);
        }
      })
      .catch(() => {});
  }, [searchParams]);

  const handleAnalyze = async () => {
    if (formData.text.trim().length < 25) {
      toast.error('Please paste a job description with at least 25 characters.');
      return;
    }
    setAnalyzing(true);
    try {
      const res = await jdService.analyze({
        title: formData.title.trim() || 'Target Role',
        company: formData.company.trim() || undefined,
        text: formData.text,
        resume_id: selectedResumeId || undefined,
      });
      const created: JobDescription = res.data.data;
      setJd(created);
      setHistory((prev) => [created, ...prev]);
      toast.success(`JD matched: ${created.match_score}% compatibility`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to analyze job description.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDeleteJd = async (id: string) => {
    try {
      await jdService.deleteJd(id);
      const remaining = history.filter((j) => j.id !== id);
      setHistory(remaining);
      if (jd?.id === id) setJd(remaining[0] || null);
      toast.success('Job analysis removed.');
    } catch {
      toast.error('Could not delete job analysis.');
    }
  };

  const handleGenerateRoadmap = async () => {
    if (!jd) return;
    setGeneratingRoadmap(true);
    try {
      await roadmapService.generate({
        target_role: jd.title,
        experience_years: 1,
        weak_areas: jd.missing_skills.length > 0 ? jd.missing_skills : jd.recommended_skills,
      });
      toast.success('4-week learning roadmap generated from your missing skills!');
      navigate('/roadmap');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to generate roadmap.');
    } finally {
      setGeneratingRoadmap(false);
    }
  };

  const radarData = jd
    ? [
        { subject: 'Skills', value: jd.ats_compatibility?.skill_alignment ?? jd.match_score },
        { subject: 'Keywords', value: jd.ats_compatibility?.keyword_coverage ?? Math.max(35, 100 - jd.missing_keywords.length * 12) },
        { subject: 'Experience', value: jd.ats_compatibility?.experience_fit ?? 75 },
        { subject: 'Readiness', value: jd.ats_compatibility?.role_readiness ?? jd.interview_readiness },
        { subject: 'Overall', value: jd.match_score },
      ]
    : [];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}>
            Job Description Compatibility & Skill Gap Engine
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-muted)' }}>
            Compare any JD against your uploaded resume to identify missing keywords and curated learning paths
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2">
            <select
              value={jd?.id || ''}
              onChange={(e) => {
                const picked = history.find((j) => j.id === e.target.value);
                if (picked) setJd(picked);
              }}
              className="input-field py-2 text-xs w-60"
            >
              {history.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} {item.company ? `@ ${item.company}` : ''} ({item.match_score}%)
                </option>
              ))}
            </select>
            {jd && (
              <button
                onClick={() => handleDeleteJd(jd.id)}
                aria-label="Delete job report"
                className="btn-secondary p-2 text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Input Form */}
      <div className="saas-card p-5 space-y-4">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
              Target Job Title
            </label>
            <input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Senior Full-Stack Engineer"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
              Company (optional)
            </label>
            <input
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              placeholder="e.g. Stripe"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
              Compare Against Resume
            </label>
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="input-field"
            >
              {resumes.length === 0 ? (
                <option value="">No PDF uploaded yet</option>
              ) : (
                resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.file_name} ({r.ats_score}% ATS)
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
            Job Description Text
          </label>
          <textarea
            value={formData.text}
            onChange={(e) => setFormData({ ...formData, text: e.target.value })}
            placeholder="Paste requirements, responsibilities, and tech stack..."
            rows={5}
            className="input-field resize-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleAnalyze}
            disabled={analyzing || !formData.text.trim()}
            className="btn-primary flex items-center gap-2 disabled:opacity-50"
          >
            {analyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing Match...
              </>
            ) : (
              <>
                <Search size={15} /> Analyze Compatibility
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() =>
              setFormData({
                title: 'Senior Full-Stack Engineer',
                company: 'Stripe',
                text: 'We are seeking a Senior Full-Stack Engineer experienced in React, TypeScript, Node.js, PostgreSQL, GraphQL, Docker, Kubernetes, AWS, CI/CD, and automated testing to architect scalable distributed payment workflows.',
              })
            }
            className="btn-secondary text-xs"
          >
            Load Sample JD
          </button>
        </div>
      </div>

      {/* Results */}
      <AnimatePresence>
        {jd && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            {jd.ai_notice && (
              <div
                className="px-4 py-2.5 rounded-xl text-xs flex items-center gap-2"
                style={{ backgroundColor: 'var(--hs-surface)', border: '1px solid var(--hs-border)', color: 'var(--hs-text-muted)' }}
              >
                <Sparkles size={14} className="text-indigo-500 flex-shrink-0" />
                <span>{jd.ai_notice}</span>
              </div>
            )}

            {/* Compatibility Verdict Banner */}
            <div className="saas-card p-6 grid md:grid-cols-3 gap-6 items-center">
              <div className="text-center md:text-left">
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--hs-text-subtle)' }}>
                  ATS Job Match Score
                </p>
                <p
                  className="text-5xl font-bold tabular-nums mt-1"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}
                >
                  {jd.match_score}%
                </p>
                <p className="text-xs mt-1 font-medium" style={{ color: 'var(--hs-text-muted)' }}>
                  {jd.title} {jd.company ? `@ ${jd.company}` : ''}
                  {jd.resume_name ? ` · vs ${jd.resume_name}` : ''}
                </p>
              </div>

              <div className="md:col-span-2 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`badge ${
                      jd.match_score >= 75
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : jd.match_score >= 55
                        ? 'bg-amber-500/15 text-amber-500'
                        : 'bg-rose-500/15 text-rose-500'
                    }`}
                  >
                    {jd.ats_compatibility?.verdict || (jd.match_score >= 75 ? 'Strong Match' : 'Skill Gaps Detected')}
                  </span>
                </div>
                {jd.ats_compatibility?.summary && (
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--hs-text-muted)' }}>
                    {jd.ats_compatibility.summary}
                  </p>
                )}

                <div className="grid sm:grid-cols-2 gap-3 pt-1">
                  {[
                    { label: 'Skill Alignment', val: jd.ats_compatibility?.skill_alignment ?? jd.match_score },
                    { label: 'Keyword Coverage', val: jd.ats_compatibility?.keyword_coverage ?? 70 },
                    { label: 'Experience Fit', val: jd.ats_compatibility?.experience_fit ?? 75 },
                    { label: 'Interview Readiness', val: jd.ats_compatibility?.role_readiness ?? jd.interview_readiness },
                  ].map((m) => (
                    <div key={m.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span style={{ color: 'var(--hs-text-muted)' }}>{m.label}</span>
                        <span className="font-bold tabular-nums" style={{ color: 'var(--hs-text)' }}>
                          {m.val}%
                        </span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${m.val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Skill Breakdown + Radar */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-4">
                <div className="saas-card p-5">
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--hs-text)' }}>
                    <CheckCircle size={15} className="text-emerald-500" /> Matching Skills ({jd.matching_skills.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {jd.matching_skills.map((s) => (
                      <span key={s} className="badge bg-emerald-500/10 text-emerald-500">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="saas-card p-5">
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--hs-text)' }}>
                    <XCircle size={15} className="text-rose-500" /> Missing Required Skills ({jd.missing_skills.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {jd.missing_skills.map((s) => (
                      <span key={s} className="badge bg-rose-500/10 text-rose-500">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="saas-card p-5">
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--hs-text)' }}>
                    <Zap size={15} className="text-amber-500" /> Recommended Differentiators
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {jd.recommended_skills.map((s) => (
                      <span key={s} className="badge bg-amber-500/10 text-amber-500">
                        + {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="saas-card p-5">
                  <h3 className="text-sm font-bold mb-2" style={{ color: 'var(--hs-text)' }}>
                    Compatibility Radar
                  </h3>
                  <ResponsiveContainer width="100%" height={210}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="rgba(148,163,184,0.2)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                      <Radar name="Match" dataKey="value" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.22} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="saas-card p-5">
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--hs-text)' }}>
                    <AlertTriangle size={15} className="text-amber-500" /> Missing ATS Keywords
                  </h3>
                  {jd.missing_keywords.length === 0 ? (
                    <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                      No major ATS keywords missing.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {jd.missing_keywords.map((k) => (
                        <span key={k} className="badge bg-amber-500/10 text-amber-500">
                          {k}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Missing Skills & Recommended Learning Paths */}
            {jd.learning_paths && jd.learning_paths.length > 0 && (
              <div className="saas-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--hs-text)' }}>
                      <BookOpen size={16} className="text-indigo-500" /> Missing Skills & Recommended Learning Paths
                    </h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-subtle)' }}>
                      Prioritized milestones to close skill gaps before applying
                    </p>
                  </div>
                  <button
                    onClick={handleGenerateRoadmap}
                    disabled={generatingRoadmap}
                    className="btn-primary text-xs flex items-center gap-2"
                  >
                    <Map size={14} /> {generatingRoadmap ? 'Generating...' : 'Generate Weekly Roadmap'}
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {jd.learning_paths.map((lp, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl space-y-2.5"
                      style={{ backgroundColor: 'var(--hs-surface-muted)', border: '1px solid var(--hs-border)' }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                          {lp.skill}
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            className={`badge text-[11px] uppercase ${
                              lp.priority === 'high'
                                ? 'bg-rose-500/15 text-rose-500'
                                : lp.priority === 'medium'
                                ? 'bg-amber-500/15 text-amber-500'
                                : 'bg-indigo-500/15 text-indigo-500'
                            }`}
                          >
                            {lp.priority}
                          </span>
                          <span className="text-xs tabular-nums" style={{ color: 'var(--hs-text-subtle)' }}>
                            ~{lp.estimated_hours}h
                          </span>
                        </div>
                      </div>
                      <ul className="space-y-1">
                        {lp.steps.map((step, i) => (
                          <li key={i} className="text-xs leading-relaxed" style={{ color: 'var(--hs-text-muted)' }}>
                            {i + 1}. {step}
                          </li>
                        ))}
                      </ul>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {lp.resources.map((r, i) => {
                          const safeUrl = sanitizeExternalUrl(r.url);
                          if (!safeUrl) return null;
                          return (
                            <a
                              key={i}
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-500 hover:underline"
                            >
                              {r.title} <ExternalLink size={11} />
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button onClick={() => navigate('/interview')} className="btn-primary flex items-center gap-2 text-xs">
                Practice Mock Interview for {jd.title} <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
