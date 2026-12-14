import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  FileText,
  Briefcase,
  Mic,
  Code2,
  ArrowRight,
  Target,
  Brain,
  Search,
  CheckCircle2,
  Clock,
  TrendingUp,
  CheckSquare,
  Sparkles,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';
import { dashboardService, analyticsService, roadmapService } from '../services/api';
import { useAuthStore } from '../stores';
import type { AnalysisHistoryItem, DashboardStats, ProgressData, Roadmap } from '../types';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

function KpiCard({
  title,
  value,
  sublabel,
  icon: Icon,
  accent,
  onClick,
}: {
  title: string;
  value: string;
  sublabel: string;
  icon: LucideIcon;
  accent: string;
  onClick?: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="saas-card p-5 text-left w-full"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--hs-text-muted)' }}>
            {title}
          </p>
          <p
            className="text-2xl font-bold mt-1 tabular-nums"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}
          >
            {value}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--hs-text-subtle)' }}>
            {sublabel}
          </p>
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${accent}18`, color: accent }}
        >
          <Icon size={18} />
        </div>
      </div>
    </motion.button>
  );
}

export function DashboardPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trends, setTrends] = useState<ProgressData[]>([]);
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [selectedWeekNum, setSelectedWeekNum] = useState(1);
  const [historyQuery, setHistoryQuery] = useState('');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'resume' | 'jd'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardService.getStats(),
      analyticsService.getTrends(),
      dashboardService.getHistory(),
      roadmapService.getRoadmap(),
    ])
      .then(([statsRes, trendsRes, histRes, rmRes]) => {
        setStats(statsRes.data?.data || null);
        setTrends(trendsRes.data?.data || []);
        setHistory(histRes.data?.data || []);
        const rm: Roadmap | null = rmRes.data?.data || null;
        setRoadmap(rm);
        if (rm?.weeks?.length) {
          const nextIncomplete = rm.weeks.find((w) => !w.is_completed) || rm.weeks[0];
          setSelectedWeekNum(nextIncomplete.week_number);
        }
      })
      .catch(() => {
        toast.error('Failed to load dashboard metrics.');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleToggleTask = async (taskId: string, currentCompleted: boolean) => {
    if (!roadmap) return;
    try {
      const res = await roadmapService.updateTask(String(selectedWeekNum), taskId, !currentCompleted);
      setRoadmap(res.data.data);
    } catch {
      toast.error('Could not update roadmap task.');
    }
  };

  const filteredHistory = history.filter((item) => {
    if (historyFilter !== 'all' && item.kind !== historyFilter) return false;
    if (
      historyQuery.trim() &&
      !item.title.toLowerCase().includes(historyQuery.toLowerCase()) &&
      !item.subtitle.toLowerCase().includes(historyQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const activeWeek = roadmap?.weeks?.find((w) => w.week_number === selectedWeekNum) || roadmap?.weeks?.[0];

  const radarData = [
    { subject: 'ATS Fit', value: stats?.ats_score || 0 },
    { subject: 'JD Match', value: stats?.skill_gap_score || 0 },
    { subject: 'Readiness', value: stats?.interview_readiness || 0 },
    { subject: 'Roadmap', value: stats?.weekly_progress || 0 },
    { subject: 'Profile', value: stats?.profile_completion || 0 },
  ];

  const activityIcons: Record<string, LucideIcon> = {
    interview: Mic,
    resume: FileText,
    roadmap: Target,
    coding: Code2,
    chat: Brain,
    jd: Briefcase,
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="saas-card p-5 h-28 skeleton" />
          ))}
        </div>
        <div className="saas-card h-64 skeleton" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            className="text-xl font-bold tracking-tight"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}
          >
            Welcome back, {user?.name?.split(' ')[0] || 'Candidate'}
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-muted)' }}>
            Track ATS compatibility, job description gaps, and career preparation progress
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button onClick={() => navigate('/resume')} className="btn-secondary flex items-center gap-2">
            <FileText size={15} /> Analyze Resume
          </button>
          <button onClick={() => navigate('/job-analyzer')} className="btn-primary flex items-center gap-2">
            <Briefcase size={15} /> Match Job Description
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Latest ATS Score"
          value={`${stats?.ats_score ?? 0}%`}
          sublabel={`${stats?.resumes_count ?? 0} resume report(s)`}
          icon={FileText}
          accent="#4f46e5"
          onClick={() => navigate('/resume')}
        />
        <KpiCard
          title="Latest JD Match"
          value={`${stats?.skill_gap_score ?? 0}%`}
          sublabel={`${stats?.jds_count ?? 0} job analysis report(s)`}
          icon={Briefcase}
          accent="#0ea5e9"
          onClick={() => navigate('/job-analyzer')}
        />
        <KpiCard
          title="Interview Readiness"
          value={`${stats?.interview_readiness ?? 0}%`}
          sublabel={`${stats?.completed_interviews ?? 0} session(s) completed`}
          icon={Mic}
          accent="#10b981"
          onClick={() => navigate('/interview')}
        />
        <KpiCard
          title="Roadmap Completion"
          value={`${stats?.weekly_progress ?? 0}%`}
          sublabel={`${stats?.total_practice_hours ?? 0}h logged practice`}
          icon={TrendingUp}
          accent="#f59e0b"
          onClick={() => navigate('/roadmap')}
        />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="saas-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                Readiness & ATS Score Trend
              </h3>
              <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                Progression across ATS, coding, and interview benchmarks
              </p>
            </div>
            <button onClick={() => navigate('/analytics')} className="text-xs text-indigo-500 hover:underline font-semibold">
              Full Analytics
            </button>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} domain={[30, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--hs-surface)',
                  border: '1px solid var(--hs-border-strong)',
                  borderRadius: 10,
                  fontSize: 12,
                  color: 'var(--hs-text)',
                }}
              />
              <Line type="monotone" dataKey="ats_score" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 3 }} name="ATS Score" />
              <Line type="monotone" dataKey="interview_score" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="Interview" />
              <Line type="monotone" dataKey="coding_accuracy" stroke="#0ea5e9" strokeWidth={2} dot={false} name="Coding" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="saas-card p-5">
          <h3 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
            Placement Readiness Radar
          </h3>
          <p className="text-xs mb-2" style={{ color: 'var(--hs-text-subtle)' }}>
            Balance across resume, JD fit & prep
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(148,163,184,0.2)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
              <Radar name="Score" dataKey="value" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.22} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Analysis History Table */}
      <div className="saas-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
              Analysis History
            </h3>
            <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
              Click any saved resume ATS report or JD match to inspect full details
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--hs-text-subtle)' }} />
              <input
                value={historyQuery}
                onChange={(e) => setHistoryQuery(e.target.value)}
                placeholder="Search reports..."
                className="input-field pl-8 py-1.5 text-xs w-44"
              />
            </div>
            {(['all', 'resume', 'jd'] as const).map((kind) => (
              <button
                key={kind}
                onClick={() => setHistoryFilter(kind)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  historyFilter === kind ? 'bg-indigo-600 text-white' : ''
                }`}
                style={
                  historyFilter === kind
                    ? {}
                    : { backgroundColor: 'var(--hs-surface-muted)', color: 'var(--hs-text-muted)' }
                }
              >
                {kind === 'all' ? 'All' : kind === 'resume' ? 'Resumes' : 'Job Matches'}
              </button>
            ))}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-10 text-center text-xs" style={{ color: 'var(--hs-text-muted)' }}>
            No matching analysis reports yet. Upload a PDF resume or analyze a job description to begin.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  className="text-[11px] uppercase tracking-wider"
                  style={{ color: 'var(--hs-text-subtle)', borderBottom: '1px solid var(--hs-border)' }}
                >
                  <th className="py-2.5 pr-4 font-semibold">Report</th>
                  <th className="py-2.5 px-3 font-semibold">Type</th>
                  <th className="py-2.5 px-3 font-semibold">Score</th>
                  <th className="py-2.5 px-3 font-semibold">Verdict</th>
                  <th className="py-2.5 px-3 font-semibold">Date</th>
                  <th className="py-2.5 pl-3 text-right font-semibold">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--hs-border)' }}>
                {filteredHistory.map((item) => (
                  <tr
                    key={`${item.kind}-${item.id}`}
                    onClick={() =>
                      navigate(item.kind === 'resume' ? `/resume?id=${item.id}` : `/job-analyzer?id=${item.id}`)
                    }
                    className="cursor-pointer hover:bg-indigo-500/5 transition-colors"
                  >
                    <td className="py-3 pr-4">
                      <p className="text-sm font-semibold" style={{ color: 'var(--hs-text)' }}>
                        {item.title}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                        {item.subtitle}
                      </p>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`badge ${
                          item.kind === 'resume' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-sky-500/10 text-sky-500'
                        }`}
                      >
                        {item.kind === 'resume' ? 'Resume ATS' : 'JD Match'}
                      </span>
                    </td>
                    <td className="py-3 px-3 tabular-nums font-bold text-sm" style={{ color: 'var(--hs-text)' }}>
                      {item.score}%
                    </td>
                    <td className="py-3 px-3 text-xs" style={{ color: 'var(--hs-text-muted)' }}>
                      {item.status}
                    </td>
                    <td className="py-3 px-3 text-xs tabular-nums" style={{ color: 'var(--hs-text-subtle)' }}>
                      {format(new Date(item.created_at), 'MMM d, yyyy')}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-500">
                        View <ArrowRight size={13} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Roadmap Preview + Recent Activity & Suggestions */}
      <div className="grid lg:grid-cols-3 gap-5">
        {roadmap && activeWeek && (
          <div className="saas-card p-5 lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
                  {roadmap.title}
                </h3>
                <p className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                  Target: {roadmap.target_role} · {roadmap.overall_completion}% complete
                </p>
              </div>
              <button onClick={() => navigate('/roadmap')} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
                Full Roadmap <ArrowRight size={13} />
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {roadmap.weeks.map((w) => (
                <button
                  key={w.week_number}
                  onClick={() => setSelectedWeekNum(w.week_number)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                    w.week_number === selectedWeekNum ? 'bg-indigo-600 text-white' : ''
                  }`}
                  style={
                    w.week_number === selectedWeekNum
                      ? {}
                      : { backgroundColor: 'var(--hs-surface-muted)', color: 'var(--hs-text-muted)' }
                  }
                >
                  {w.is_completed && <CheckCircle2 size={12} />}
                  Week {w.week_number}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl" style={{ backgroundColor: 'var(--hs-surface-muted)' }}>
              <p className="text-sm font-semibold mb-1" style={{ color: 'var(--hs-text)' }}>
                {activeWeek.topic}
              </p>
              <p className="text-xs mb-3" style={{ color: 'var(--hs-text-muted)' }}>
                {activeWeek.description}
              </p>
              <div className="grid sm:grid-cols-2 gap-2">
                {activeWeek.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => handleToggleTask(task.id, task.is_completed)}
                    className="flex items-center gap-2.5 p-2.5 rounded-lg text-left transition-colors"
                    style={{
                      backgroundColor: 'var(--hs-surface)',
                      border: '1px solid var(--hs-border)',
                    }}
                  >
                    <CheckSquare
                      size={15}
                      className={task.is_completed ? 'text-indigo-500 flex-shrink-0' : 'opacity-30 flex-shrink-0'}
                    />
                    <span
                      className={`text-xs ${task.is_completed ? 'line-through opacity-50' : ''}`}
                      style={{ color: 'var(--hs-text)' }}
                    >
                      {task.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-5">
          <div className="saas-card p-5">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--hs-text)' }}>
              <Sparkles size={15} className="text-indigo-500" /> Recommended Next Actions
            </h3>
            <div className="space-y-2.5">
              {(stats?.ai_suggestions || []).map((tip, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl text-xs leading-relaxed"
                  style={{ backgroundColor: 'var(--hs-surface-muted)', color: 'var(--hs-text-muted)' }}
                >
                  {tip}
                </div>
              ))}
            </div>
            <button
              onClick={() => navigate('/chat')}
              className="btn-secondary w-full mt-3 text-xs flex items-center justify-center gap-2"
            >
              <Brain size={14} /> Ask AI Mentor <ArrowRight size={13} />
            </button>
          </div>

          <div className="saas-card p-5">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--hs-text)' }}>
              <Clock size={15} className="text-sky-500" /> Recent Activity
            </h3>
            <div className="space-y-2.5">
              {(stats?.recent_activities || []).slice(0, 4).map((act) => {
                const Icon = activityIcons[act.type] || Brain;
                return (
                  <div key={act.id} className="flex items-start gap-2.5">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: 'var(--hs-surface-muted)', color: 'var(--hs-accent)' }}
                    >
                      <Icon size={13} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate" style={{ color: 'var(--hs-text)' }}>
                        {act.title}
                      </p>
                      <p className="text-[11px] truncate" style={{ color: 'var(--hs-text-subtle)' }}>
                        {act.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
