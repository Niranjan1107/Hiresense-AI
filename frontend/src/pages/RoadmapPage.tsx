import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, ChevronRight, BookOpen, ExternalLink, Sparkles, CheckSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { roadmapService } from '../services/api';
import { sanitizeExternalUrl } from '../lib/sanitizeUrl';
import type { Roadmap, RoadmapWeek } from '../types';

function WeekCard({
  week,
  index,
  onToggleTask,
  onCompleteWeek,
}: {
  week: RoadmapWeek;
  index: number;
  onToggleTask: (taskId: string, currentCompleted: boolean) => void;
  onCompleteWeek: (weekNum: number) => void;
}) {
  const [expanded, setExpanded] = useState(index === 0 || !week.is_completed);
  const completedTasks = week.tasks.filter((t) => t.is_completed).length;
  const progress = week.tasks.length > 0 ? Math.round((completedTasks / week.tasks.length) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="saas-card overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 p-5 text-left hover:bg-indigo-500/5 transition-colors"
      >
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-bold text-sm"
          style={{
            background: week.is_completed
              ? 'linear-gradient(135deg, #10b981, #059669)'
              : 'linear-gradient(135deg, #4f46e5, #6366f1)',
          }}
        >
          {week.is_completed ? <CheckCircle size={18} /> : `W${week.week_number}`}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--hs-text-subtle)' }}>
              Week {week.week_number}
            </span>
            {week.is_completed && <span className="badge bg-emerald-500/15 text-emerald-500">Completed</span>}
          </div>
          <p className="text-sm font-bold mt-0.5" style={{ color: 'var(--hs-text)' }}>
            {week.topic}
          </p>
          <p className="text-xs truncate" style={{ color: 'var(--hs-text-muted)' }}>
            {week.description}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="text-right tabular-nums">
            <p className="text-xs font-bold" style={{ color: 'var(--hs-text)' }}>
              {completedTasks}/{week.tasks.length}
            </p>
            <p className="text-[11px]" style={{ color: 'var(--hs-text-subtle)' }}>
              {progress}%
            </p>
          </div>
          <ChevronRight size={16} className={`transition-transform ${expanded ? 'rotate-90' : ''}`} />
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-3 space-y-4" style={{ borderTop: '1px solid var(--hs-border)' }}>
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--hs-text-subtle)' }}>
              Milestones & Tasks
            </h4>
            {!week.is_completed && (
              <button
                type="button"
                onClick={() => onCompleteWeek(week.week_number)}
                className="text-xs font-semibold text-indigo-500 hover:underline"
              >
                Mark week complete
              </button>
            )}
          </div>

          <div className="space-y-2">
            {week.tasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => onToggleTask(task.id, task.is_completed)}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors"
                style={{ backgroundColor: 'var(--hs-surface-muted)' }}
              >
                <CheckSquare
                  size={16}
                  className={task.is_completed ? 'text-indigo-500 flex-shrink-0' : 'opacity-35 flex-shrink-0'}
                />
                <span
                  className={`text-xs font-medium ${task.is_completed ? 'line-through opacity-50' : ''}`}
                  style={{ color: 'var(--hs-text)' }}
                >
                  {task.title}
                </span>
              </button>
            ))}
          </div>

          {week.resources.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--hs-text-subtle)' }}>
                Learning Resources
              </h4>
              <div className="grid sm:grid-cols-2 gap-2">
                {week.resources.map((r, i) => {
                  const safeUrl = sanitizeExternalUrl(r.url);
                  if (!safeUrl) return null;
                  return (
                    <a
                      key={i}
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 p-3 rounded-xl transition-colors hover:bg-indigo-500/10"
                      style={{ border: '1px solid var(--hs-border)' }}
                    >
                      <BookOpen size={14} className="text-indigo-500 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate" style={{ color: 'var(--hs-text)' }}>
                          {r.title}
                        </p>
                        <p className="text-[11px]" style={{ color: 'var(--hs-text-subtle)' }}>
                          {r.platform} · {r.type}
                        </p>
                      </div>
                      <ExternalLink size={12} style={{ color: 'var(--hs-text-subtle)' }} />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

export function RoadmapPage() {
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [targetRole, setTargetRole] = useState('Full-Stack Developer');
  const [weakAreas, setWeakAreas] = useState('Docker, GraphQL, System Design, Testing');
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    roadmapService
      .getRoadmap()
      .then((res) => {
        const rm: Roadmap | null = res.data?.data || null;
        setRoadmap(rm);
        if (rm?.target_role) setTargetRole(rm.target_role);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleToggleTask = async (taskId: string, currentCompleted: boolean) => {
    try {
      const res = await roadmapService.updateTask('0', taskId, !currentCompleted);
      setRoadmap(res.data.data);
    } catch {
      toast.error('Could not update task.');
    }
  };

  const handleCompleteWeek = async (weekNumber: number) => {
    try {
      const res = await roadmapService.completeWeek(weekNumber);
      setRoadmap(res.data.data);
      toast.success(`Week ${weekNumber} completed!`);
    } catch {
      toast.error('Could not update week.');
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await roadmapService.generate({
        target_role: targetRole,
        experience_years: 1,
        weak_areas: weakAreas
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setRoadmap(res.data.data);
      toast.success('Personalized 4-week roadmap generated!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to generate roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto saas-card h-64 skeleton" />;
  }

  const totalTasks = roadmap?.weeks.reduce((acc, w) => acc + w.tasks.length, 0) || 0;
  const completedTasks = roadmap?.weeks.reduce((acc, w) => acc + w.tasks.filter((t) => t.is_completed).length, 0) || 0;
  const overallPct = roadmap?.overall_completion ?? 0;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <form onSubmit={handleGenerate} className="saas-card p-5 grid sm:grid-cols-3 gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
            Target Role
          </label>
          <input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="input-field" required />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
            Focus Skills / Gaps (comma-separated)
          </label>
          <input value={weakAreas} onChange={(e) => setWeakAreas(e.target.value)} className="input-field" />
        </div>
        <button type="submit" disabled={generating} className="btn-primary flex items-center justify-center gap-2 py-2.5">
          <Sparkles size={15} /> {generating ? 'Generating...' : 'Regenerate Roadmap'}
        </button>
      </form>

      {roadmap && (
        <>
          <div className="saas-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}>
                  {roadmap.title}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-muted)' }}>
                  Target: {roadmap.target_role}
                </p>
              </div>
              <div className="flex gap-6 tabular-nums">
                <div className="text-center">
                  <p className="text-xl font-bold" style={{ color: 'var(--hs-text)' }}>
                    {overallPct}%
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--hs-text-subtle)' }}>
                    Overall
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold" style={{ color: 'var(--hs-text)' }}>
                    {completedTasks}/{totalTasks}
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--hs-text-subtle)' }}>
                    Tasks Done
                  </p>
                </div>
              </div>
            </div>
            <div className="progress-bar h-2.5">
              <div className="progress-fill h-full" style={{ width: `${overallPct}%` }} />
            </div>
          </div>

          <div className="space-y-4">
            {roadmap.weeks.map((week, idx) => (
              <WeekCard
                key={week.week_number}
                week={week}
                index={idx}
                onToggleTask={handleToggleTask}
                onCompleteWeek={handleCompleteWeek}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
