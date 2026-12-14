import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Upload,
  FileText,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Download,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Zap,
  Target,
  Trash2,
  Briefcase,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';
import { resumeService } from '../services/api';
import type { Resume, ResumeSuggestion } from '../types';

function SuggestionItem({ s }: { s: ResumeSuggestion }) {
  const [open, setOpen] = useState(false);
  const icons = { critical: XCircle, warning: AlertTriangle, improvement: Zap };
  const colors = { critical: '#ef4444', warning: '#f59e0b', improvement: '#4f46e5' };
  const Icon = icons[s.type] || Zap;
  const color = colors[s.type] || '#4f46e5';

  return (
    <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${color}33`, backgroundColor: 'var(--hs-surface)' }}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-indigo-500/5 transition-colors"
      >
        <Icon size={16} style={{ color }} className="flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color }}>
              {s.type}
            </span>
            <span className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
              {s.section}
            </span>
          </div>
          <p className="text-sm mt-0.5 font-medium" style={{ color: 'var(--hs-text)' }}>
            {s.message}
          </p>
        </div>
        {s.example && (open ? <ChevronUp size={15} /> : <ChevronDown size={15} />)}
      </button>
      <AnimatePresence>
        {open && s.example && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="px-4 pb-4 ml-7">
              <div
                className="rounded-lg p-3 text-xs"
                style={{ backgroundColor: 'var(--hs-surface-muted)', color: 'var(--hs-text-muted)' }}
              >
                <p className="font-semibold mb-1" style={{ color: 'var(--hs-text)' }}>
                  Recommended Example:
                </p>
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
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [resume, setResume] = useState<Resume | null>(null);
  const [showDropzone, setShowDropzone] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'suggestions' | 'experience'>('overview');
  const [loadingList, setLoadingList] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const fetchResumes = useCallback(async (preferredId?: string | null) => {
    try {
      const res = await resumeService.getResumes();
      const list: Resume[] = res.data?.data || [];
      setResumes(list);
      if (preferredId) {
        const matched = list.find((r) => r.id === preferredId);
        if (matched) {
          setResume(matched);
          setShowDropzone(false);
          return;
        }
      }
      if (list.length > 0) {
        setResume((prev) => prev || list[0]);
        setShowDropzone(false);
      } else {
        setShowDropzone(true);
      }
    } catch {
      setShowDropzone(true);
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    fetchResumes(searchParams.get('id'));
  }, [fetchResumes, searchParams]);

  const onDrop = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setUploading(true);
    setProgress(15);

    try {
      const res = await resumeService.upload(file, (pct) => {
        setProgress(Math.max(20, Math.min(90, pct)));
      });
      setProgress(100);
      const created: Resume = res.data.data;
      setResumes((prev) => [created, ...prev]);
      setResume(created);
      setShowDropzone(false);
      toast.success(`Analyzed ${created.file_name} (${created.ats_score}% ATS score)`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to parse PDF resume.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
  });

  const handleDelete = async (id: string) => {
    try {
      await resumeService.deleteResume(id);
      const remaining = resumes.filter((r) => r.id !== id);
      setResumes(remaining);
      setResume(remaining[0] || null);
      if (remaining.length === 0) setShowDropzone(true);
      toast.success('Resume report removed.');
    } catch {
      toast.error('Failed to delete resume.');
    }
  };

  const handleExportPdf = () => {
    if (!resume) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('HireSense AI — ATS Compatibility Report', 14, 20);
    doc.setFontSize(11);
    doc.text(`File: ${resume.file_name}`, 14, 30);
    doc.text(`ATS Score: ${resume.ats_score}% | Quality Score: ${resume.quality_score}%`, 14, 37);
    doc.text(`Skills (${resume.parsed_skills.length}): ${resume.parsed_skills.join(', ')}`, 14, 46, { maxWidth: 180 });

    let y = 62;
    if (resume.missing_sections.length > 0) {
      doc.setFontSize(12);
      doc.text('Missing ATS Sections:', 14, y);
      y += 6;
      doc.setFontSize(10);
      resume.missing_sections.forEach((sec) => {
        doc.text(`- ${sec}`, 18, y);
        y += 6;
      });
      y += 4;
    }

    doc.setFontSize(12);
    doc.text('Actionable Recommendations:', 14, y);
    y += 7;
    doc.setFontSize(10);
    resume.suggestions.forEach((s) => {
      const lines = doc.splitTextToSize(`[${s.type.toUpperCase()}] ${s.section}: ${s.message}`, 176);
      doc.text(lines, 16, y);
      y += lines.length * 5 + 3;
    });

    doc.save(`${resume.file_name.replace(/\.pdf$/i, '')}_ATS_Report.pdf`);
    toast.success('ATS report exported as PDF.');
  };

  const ScoreBar = ({ label, value, color }: { label: string; value: number; color: string }) => (
    <div>
      <div className="flex justify-between mb-1.5">
        <span className="text-xs font-medium" style={{ color: 'var(--hs-text-muted)' }}>
          {label}
        </span>
        <span className="text-xs font-bold tabular-nums" style={{ color }}>
          {value}%
        </span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  );

  if (loadingList) {
    return (
      <div className="max-w-6xl mx-auto space-y-4">
        <div className="saas-card h-44 skeleton" />
        <div className="saas-card h-64 skeleton" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}>
            Resume PDF Parser & ATS Report
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-muted)' }}>
            Real server-side PDF extraction with ATS scoring, section audit, and impact rewrites
          </p>
        </div>
        <div className="flex items-center gap-2">
          {resumes.length > 0 && (
            <select
              value={resume?.id || ''}
              onChange={(e) => {
                const picked = resumes.find((r) => r.id === e.target.value);
                if (picked) {
                  setResume(picked);
                  setShowDropzone(false);
                }
              }}
              className="input-field py-2 text-xs w-52"
            >
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.file_name} ({r.ats_score}%)
                </option>
              ))}
            </select>
          )}
          <button
            onClick={() => setShowDropzone((s) => !s)}
            className="btn-primary flex items-center gap-2 text-xs"
          >
            <Upload size={14} /> {showDropzone && resume ? 'Back to Report' : 'Upload New PDF'}
          </button>
        </div>
      </div>

      {(showDropzone || !resume) && !uploading && (
        <div
          {...getRootProps()}
          className="saas-card border-2 border-dashed p-12 text-center cursor-pointer transition-colors"
          style={{
            borderColor: isDragActive ? '#4f46e5' : 'var(--hs-border-strong)',
          }}
        >
          <input {...getInputProps()} />
          <div
            className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center text-white"
            style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
          >
            <Upload size={24} />
          </div>
          <h3 className="text-base font-bold mb-1" style={{ color: 'var(--hs-text)' }}>
            {isDragActive ? 'Drop your PDF resume here' : 'Upload PDF Resume for ATS Analysis'}
          </h3>
          <p className="text-xs mb-4" style={{ color: 'var(--hs-text-muted)' }}>
            Drag and drop a valid .pdf file (up to 10 MB) or click to browse
          </p>
          <span className="btn-primary inline-flex items-center gap-2 text-xs">
            <FileText size={14} /> Choose PDF Document
          </span>
        </div>
      )}

      {uploading && (
        <div className="saas-card p-10 text-center">
          <RefreshCw size={26} className="mx-auto mb-3 text-indigo-500 animate-spin" />
          <h3 className="text-base font-bold mb-1" style={{ color: 'var(--hs-text)' }}>
            Parsing PDF & Generating ATS Report...
          </h3>
          <p className="text-xs mb-4" style={{ color: 'var(--hs-text-muted)' }}>
            Extracting text, skills, structural headings, and impact metrics
          </p>
          <div className="max-w-sm mx-auto progress-bar h-2">
            <div className="progress-fill h-full" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {resume && !uploading && !showDropzone && (
        <div className="space-y-5">
          {resume.ai_notice && (
            <div
              className="px-4 py-2.5 rounded-xl text-xs flex items-center gap-2"
              style={{ backgroundColor: 'var(--hs-surface)', border: '1px solid var(--hs-border)', color: 'var(--hs-text-muted)' }}
            >
              <Sparkles size={14} className="text-indigo-500 flex-shrink-0" />
              <span>{resume.ai_notice}</span>
            </div>
          )}

          {/* Header Banner */}
          <div className="saas-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-indigo-500/10 text-indigo-500">
                <FileText size={18} />
              </div>
              <div>
                <p className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                  {resume.file_name}
                </p>
                <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                  {resume.page_count ? `${resume.page_count} page(s) · ` : ''}
                  {resume.word_count ? `${resume.word_count} words · ` : ''}
                  Analyzed {new Date(resume.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => navigate(`/job-analyzer?resumeId=${resume.id}`)}
                className="btn-primary text-xs py-2 px-3 flex items-center gap-1.5"
              >
                <Briefcase size={14} /> Match Against JD <ArrowRight size={13} />
              </button>
              <button onClick={handleExportPdf} className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5">
                <Download size={14} /> Export Report PDF
              </button>
              <button
                onClick={() => handleDelete(resume.id)}
                aria-label="Delete resume"
                className="btn-secondary text-xs py-2 px-2.5 text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'ATS Compatibility', value: `${resume.ats_score}%`, color: '#4f46e5', icon: Target },
              { label: 'Content Quality', value: `${resume.quality_score}%`, color: '#10b981', icon: CheckCircle },
              { label: 'Skills Extracted', value: `${resume.parsed_skills.length}`, color: '#0ea5e9', icon: Zap },
              { label: 'Audit Findings', value: `${resume.suggestions.length}`, color: '#f59e0b', icon: AlertTriangle },
            ].map((stat) => (
              <div key={stat.label} className="saas-card p-4 text-center">
                <stat.icon size={17} className="mx-auto mb-1.5" style={{ color: stat.color }} />
                <p className="text-2xl font-bold tabular-nums" style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}>
                  {stat.value}
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-subtle)' }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1.5 p-1 rounded-xl w-fit" style={{ backgroundColor: 'var(--hs-surface-muted)' }}>
            {(['overview', 'skills', 'suggestions', 'experience'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  activeTab === tab ? 'bg-indigo-600 text-white' : ''
                }`}
                style={activeTab === tab ? {} : { color: 'var(--hs-text-muted)' }}
              >
                {tab}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid md:grid-cols-2 gap-5"
              >
                <div className="saas-card p-5 space-y-4">
                  <h3 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                    ATS Score Breakdown
                  </h3>
                  <ScoreBar
                    label="Keyword Density"
                    value={resume.ats_breakdown?.keyword_density ?? resume.ats_score}
                    color="#4f46e5"
                  />
                  <ScoreBar
                    label="Format & Structure"
                    value={resume.ats_breakdown?.format_structure ?? 84}
                    color="#10b981"
                  />
                  <ScoreBar
                    label="Impact Statements"
                    value={resume.ats_breakdown?.impact_statements ?? 70}
                    color="#f59e0b"
                  />
                  <ScoreBar
                    label="Section Completeness"
                    value={resume.ats_breakdown?.section_completeness ?? 80}
                    color="#0ea5e9"
                  />
                  <ScoreBar
                    label="Readability"
                    value={resume.ats_breakdown?.readability ?? resume.quality_score}
                    color="#8b5cf6"
                  />
                </div>

                <div className="saas-card p-5 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold mb-2.5" style={{ color: 'var(--hs-text)' }}>
                      Missing Sections
                    </h3>
                    {resume.missing_sections.length === 0 ? (
                      <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 text-xs font-medium flex items-center gap-2">
                        <CheckCircle size={14} /> All essential ATS sections detected.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {resume.missing_sections.map((s) => (
                          <div key={s} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-rose-500/10 text-rose-500 text-xs font-medium">
                            <XCircle size={14} /> {s}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold mb-2.5" style={{ color: 'var(--hs-text)' }}>
                      Bullet Point Rewrites
                    </h3>
                    {resume.bullet_rewrites && resume.bullet_rewrites.length > 0 ? (
                      <div className="space-y-2.5">
                        {resume.bullet_rewrites.map((rw, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl space-y-1.5"
                            style={{ backgroundColor: 'var(--hs-surface-muted)' }}
                          >
                            <p className="text-xs line-through text-rose-500">{rw.original}</p>
                            <p className="text-xs font-semibold text-emerald-500">{rw.improved}</p>
                            <p className="text-[11px]" style={{ color: 'var(--hs-text-subtle)' }}>
                              {rw.reason}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                        No weak passive bullets flagged.
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'skills' && (
              <motion.div
                key="skills"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="saas-card p-5 space-y-5"
              >
                <div>
                  <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--hs-text)' }}>
                    Extracted Technical Skills ({resume.parsed_skills.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {resume.parsed_skills.map((skill) => (
                      <span key={skill} className="badge bg-indigo-500/10 text-indigo-500">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--hs-text)' }}>
                    Certifications
                  </h3>
                  {resume.parsed_certifications.length === 0 ? (
                    <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                      No certifications detected in PDF.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {resume.parsed_certifications.map((cert) => (
                        <span key={cert} className="badge bg-emerald-500/10 text-emerald-500 gap-1">
                          <CheckCircle size={12} /> {cert}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'suggestions' && (
              <motion.div
                key="suggestions"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                {resume.suggestions.map((s, i) => (
                  <SuggestionItem key={i} s={s} />
                ))}
              </motion.div>
            )}

            {activeTab === 'experience' && (
              <motion.div
                key="experience"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {resume.parsed_experience.map((exp, i) => (
                  <div key={i} className="saas-card p-5">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                          {exp.title}
                        </h3>
                        <p className="text-xs text-indigo-500 font-medium">{exp.company}</p>
                      </div>
                      <span className="badge" style={{ backgroundColor: 'var(--hs-surface-muted)', color: 'var(--hs-text-muted)' }}>
                        {exp.duration}
                      </span>
                    </div>
                    <ul className="space-y-1.5 mt-2">
                      {exp.bullets.map((b, j) => (
                        <li key={j} className="text-xs leading-relaxed" style={{ color: 'var(--hs-text-muted)' }}>
                          • {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                {resume.parsed_projects.map((proj, i) => (
                  <div key={i} className="saas-card p-5">
                    <h3 className="text-sm font-bold mb-1" style={{ color: 'var(--hs-text)' }}>
                      {proj.name}
                    </h3>
                    <p className="text-xs mb-3" style={{ color: 'var(--hs-text-muted)' }}>
                      {proj.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {proj.tech.map((t) => (
                        <span key={t} className="badge bg-indigo-500/10 text-indigo-500">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}

                {resume.parsed_education.map((edu, i) => (
                  <div key={i} className="saas-card p-5 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                        {edu.degree}
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--hs-text-muted)' }}>
                        {edu.institution}
                      </p>
                    </div>
                    <span className="badge" style={{ backgroundColor: 'var(--hs-surface-muted)', color: 'var(--hs-text-muted)' }}>
                      {edu.year}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
