import { Link } from 'react-router-dom';
import {
  Brain,
  ArrowRight,
  CheckCircle,
  FileText,
  Briefcase,
  Mic,
  Code2,
  TrendingUp,
  Map,
  MessageSquare,
  Shield,
  Sun,
  Moon,
} from 'lucide-react';
import { useAppStore } from '../stores';

const FEATURES = [
  {
    icon: FileText,
    title: 'Real PDF ATS Parser',
    desc: 'Extract text, skills, sections, and passive bullet points directly from PDF resumes.',
    color: '#4f46e5',
  },
  {
    icon: Briefcase,
    title: 'JD Compatibility Engine',
    desc: 'Compare your resume against any job description with 4-axis fit scoring.',
    color: '#0ea5e9',
  },
  {
    icon: Map,
    title: 'Skill-Gap Learning Paths',
    desc: 'Generate prioritized 4-week study plans directly from missing JD requirements.',
    color: '#10b981',
  },
  {
    icon: Mic,
    title: 'AI Mock Interviews',
    desc: 'Practice role-specific technical and behavioral interviews with structured feedback.',
    color: '#8b5cf6',
  },
  {
    icon: Code2,
    title: 'Coding & Complexity Review',
    desc: 'Solve DSA challenges in Monaco with Big-O and edge-case feedback.',
    color: '#f59e0b',
  },
  {
    icon: TrendingUp,
    title: 'Analysis History & Trends',
    desc: 'Track ATS scores, job matches, and skill gaps in a unified workspace.',
    color: '#ec4899',
  },
  {
    icon: MessageSquare,
    title: 'Context-Aware AI Mentor',
    desc: 'Ask targeted career questions grounded in your latest resume and JD fit.',
    color: '#6366f1',
  },
  {
    icon: Shield,
    title: 'Server-Side Security',
    desc: 'HttpOnly session cookies, strict PDF validation, and server-side AI keys.',
    color: '#14b8a6',
  },
];

export function LandingPage() {
  const { theme, toggleTheme } = useAppStore();

  return (
    <div className="min-h-screen mesh-bg">
      <header
        className="sticky top-0 z-40 h-16 px-6 flex items-center justify-between backdrop-blur-md"
        style={{ backgroundColor: 'var(--hs-surface)', borderBottom: '1px solid var(--hs-border)' }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
            style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
          >
            <Brain size={19} />
          </div>
          <span
            className="font-bold text-lg tracking-tight"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}
          >
            HireSense AI
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold" style={{ color: 'var(--hs-text-muted)' }}>
          <a href="#features" className="hover:text-indigo-500 transition-colors">
            Capabilities
          </a>
          <a href="#workflow" className="hover:text-indigo-500 transition-colors">
            Workflow
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--hs-surface-muted)', border: '1px solid var(--hs-border)', color: 'var(--hs-text-muted)' }}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Link to="/login" className="btn-secondary text-xs py-2 px-3.5">
            Sign In
          </Link>
          <Link to="/register" className="btn-primary text-xs py-2 px-3.5">
            Get Started
          </Link>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-16 pb-14 text-center">
        <span className="badge bg-indigo-500/10 text-indigo-500 mb-4">
          ATS Intelligence & Placement Preparation Suite
        </span>
        <h1
          className="text-4xl md:text-6xl font-bold tracking-tight max-w-4xl mx-auto leading-[1.1]"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}
        >
          Turn Your PDF Resume Into <span className="gradient-text">Interview-Ready Precision</span>
        </h1>
        <p className="text-base md:text-lg max-w-2xl mx-auto mt-5" style={{ color: 'var(--hs-text-muted)' }}>
          Parse real resume PDFs, benchmark ATS compatibility against live job descriptions, close missing skill gaps, and practice technical interviews in one professional SaaS workspace.
        </p>

        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <Link to="/login" className="btn-primary px-6 py-3 flex items-center gap-2">
            Open Workspace <ArrowRight size={16} />
          </Link>
          <Link to="/register" className="btn-secondary px-6 py-3">
            Create Free Account
          </Link>
        </div>

        {/* Clean Product Snapshot */}
        <div className="saas-card max-w-4xl mx-auto mt-12 p-6 text-left">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
            {[
              { label: 'ATS Compatibility', val: '84%', color: '#4f46e5' },
              { label: 'JD Skill Match', val: '78%', color: '#0ea5e9' },
              { label: 'Missing Skills', val: '3 gaps', color: '#f59e0b' },
              { label: 'Interview Readiness', val: '81%', color: '#10b981' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-4 rounded-xl"
                style={{ backgroundColor: 'var(--hs-surface-muted)', border: '1px solid var(--hs-border)' }}
              >
                <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                  {stat.label}
                </p>
                <p className="text-2xl font-bold tabular-nums mt-1" style={{ color: stat.color }}>
                  {stat.val}
                </p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--hs-text-muted)' }}>
            <span className="flex items-center gap-1.5">
              <CheckCircle size={14} className="text-emerald-500" /> Section-by-section ATS audit & bullet rewrites
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle size={14} className="text-emerald-500" /> PDF report export & weekly study roadmap
            </span>
          </div>
        </div>
      </section>

      <section id="features" className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}>
            Everything Required From Resume Parsing to Offer
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="saas-card p-5">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ backgroundColor: `${f.color}18`, color: f.color }}
              >
                <f.icon size={18} />
              </div>
              <h3 className="text-sm font-bold mb-1" style={{ color: 'var(--hs-text)' }}>
                {f.title}
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--hs-text-muted)' }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="workflow" className="max-w-5xl mx-auto px-6 py-12">
        <div className="saas-card p-8 grid md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Upload PDF Resume', desc: 'Instant text extraction and 5-metric ATS audit.' },
            { step: '02', title: 'Match Job Description', desc: 'Pinpoint missing skills and keyword coverage.' },
            { step: '03', title: 'Follow Roadmap', desc: 'Close gaps via prioritized weekly milestones.' },
            { step: '04', title: 'Ace Interviews', desc: 'Benchmark technical, coding, and STAR responses.' },
          ].map((s) => (
            <div key={s.step}>
              <span className="text-xs font-bold text-indigo-500 font-mono">{s.step}</span>
              <h3 className="text-sm font-bold mt-1 mb-1" style={{ color: 'var(--hs-text)' }}>
                {s.title}
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--hs-text-muted)' }}>
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="py-8 px-6 text-center text-xs" style={{ color: 'var(--hs-text-subtle)', borderTop: '1px solid var(--hs-border)' }}>
        HireSense AI — Resume ATS & Placement Intelligence Platform
      </footer>
    </div>
  );
}
