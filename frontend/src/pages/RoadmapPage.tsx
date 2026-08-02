import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Lock, ChevronRight, Target, BookOpen, ExternalLink } from 'lucide-react';
import { mockRoadmap } from '../lib/mockData';
import type { RoadmapWeek } from '../types';

function WeekCard({ week, index, onToggleTask }: {
  week: RoadmapWeek;
  index: number;
  onToggleTask: (taskId: string, weekNum: number) => void;
}) {
  const [expanded, setExpanded] = useState(index === 0);
  const completedTasks = week.tasks.filter((t) => t.is_completed).length;
  const progress = week.tasks.length > 0 ? (completedTasks / week.tasks.length) * 100 : 0;
  const isLocked = index > 0 && !week.is_completed && index > 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className={`rounded-2xl overflow-hidden transition-all ${isLocked ? 'opacity-50' : ''}`}
      style={{
        background: week.is_completed ? 'rgba(16,185,129,0.08)' : 'rgba(15,15,26,0.8)',
        border: `1px solid ${week.is_completed ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.08)'}`,
      }}
    >
      {/* Header */}
      <button
        onClick={() => !isLocked && setExpanded(!expanded)}
        className="w-full flex items-center gap-4 p-5 text-left"
        disabled={isLocked}
      >
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 relative`}
          style={{
            background: week.is_completed
              ? 'linear-gradient(135deg, #10b981, #34d399)'
              : index === 1
              ? 'linear-gradient(135deg, #6366f1, #a855f7)'
              : 'rgba(255,255,255,0.06)',
          }}>
          {week.is_completed
            ? <CheckCircle size={20} className="text-white" />
            : isLocked
            ? <Lock size={16} className="text-white/40" />
            : <span className="text-white font-bold text-sm">{week.week_number.toString().padStart(2, '0')}</span>}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-xs text-white/40 font-medium">WEEK {week.week_number}</p>
            {week.is_completed && <span className="badge text-green-400 text-xs" style={{ background: 'rgba(16,185,129,0.1)' }}>Completed</span>}
          </div>
          <p className="font-bold text-white">{week.topic}</p>
          <p className="text-xs text-white/50 mt-0.5 truncate">{week.description}</p>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="text-right">
            <p className="text-sm font-bold text-white">{completedTasks}/{week.tasks.length}</p>
            <p className="text-xs text-white/40">tasks</p>
          </div>
          <div className="w-12">
            <div className="progress-bar h-1.5 mb-1">
              <motion.div
                className="progress-fill h-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, delay: index * 0.1 }}
                style={{ background: week.is_completed ? '#10b981' : 'linear-gradient(90deg, #6366f1, #a855f7)' }}
              />
            </div>
            <p className="text-xs text-white/40 text-right">{Math.round(progress)}%</p>
          </div>
          <motion.div animate={{ rotate: expanded ? 90 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronRight size={16} className="text-white/40" />
          </motion.div>
        </div>
      </button>

      {/* Expanded Content */}
      {expanded && !isLocked && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="px-5 pb-5"
        >
          <div className="border-t border-white/5 pt-4 space-y-4">
            {/* Tasks */}
            <div>
              <h4 className="text-sm font-semibold text-white/60 mb-3 uppercase tracking-wide">Tasks</h4>
              <div className="space-y-2">
                {week.tasks.map((task) => (
                  <motion.label
                    key={task.id}
                    whileHover={{ x: 3 }}
                    className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-white/5 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={task.is_completed}
                      onChange={() => onToggleTask(task.id, week.week_number)}
                      className="hidden"
                    />
                    <div className={`w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0 transition-all`}
                      style={{
                        background: task.is_completed ? 'linear-gradient(135deg, #6366f1, #a855f7)' : 'rgba(255,255,255,0.06)',
                        border: `1px solid ${task.is_completed ? 'transparent' : 'rgba(255,255,255,0.15)'}`,
                      }}>
                      {task.is_completed && <CheckCircle size={12} className="text-white" />}
                    </div>
                    <span className={`text-sm ${task.is_completed ? 'text-white/40 line-through' : 'text-white/80'}`}>
                      {task.title}
                    </span>
                  </motion.label>
                ))}
              </div>
            </div>

            {/* Resources */}
            {week.resources.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-white/60 mb-3 uppercase tracking-wide">Resources</h4>
                <div className="space-y-2">
                  {week.resources.map((r, i) => (
                    <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-indigo-500/10 transition-colors"
                      style={{ border: '1px solid rgba(99,102,241,0.15)' }}>
                      <BookOpen size={14} className="text-indigo-400" />
                      <div className="flex-1">
                        <p className="text-sm text-white">{r.title}</p>
                        <p className="text-xs text-white/40">{r.platform} • {r.type}</p>
                      </div>
                      <ExternalLink size={12} className="text-white/30" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export function RoadmapPage() {
  const [roadmap, setRoadmap] = useState(mockRoadmap);

  const handleToggleTask = (taskId: string, weekNum: number) => {
    setRoadmap((prev) => ({
      ...prev,
      weeks: prev.weeks.map((week) => {
        if (week.week_number !== weekNum) return week;
        const updatedTasks = week.tasks.map((t) =>
          t.id === taskId ? { ...t, is_completed: !t.is_completed } : t
        );
        const allDone = updatedTasks.every((t) => t.is_completed);
        return { ...week, tasks: updatedTasks, is_completed: allDone };
      }),
    }));
  };

  const totalTasks = roadmap.weeks.reduce((acc, w) => acc + w.tasks.length, 0);
  const completedTasks = roadmap.weeks.reduce((acc, w) => acc + w.tasks.filter((t) => t.is_completed).length, 0);
  const overallPct = Math.round((completedTasks / totalTasks) * 100);
  const completedWeeks = roadmap.weeks.filter((w) => w.is_completed).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-white">Personalized Learning Roadmap</h2>
        <p className="text-sm text-white/50 mt-1">AI-generated weekly plan tailored to your target role</p>
      </div>

      {/* Overview Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-2xl"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.1))', border: '1px solid rgba(99,102,241,0.25)' }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-white text-lg">{roadmap.title}</h3>
            <p className="text-white/50 text-sm mt-1">Target: {roadmap.target_role}</p>
          </div>
          <div className="flex gap-6">
            <div className="text-center">
              <p className="text-2xl font-black text-white">{overallPct}%</p>
              <p className="text-xs text-white/40">Complete</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-black text-white">{completedWeeks}/{roadmap.duration_weeks}</p>
              <p className="text-xs text-white/40">Weeks Done</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-black text-white">{completedTasks}/{totalTasks}</p>
              <p className="text-xs text-white/40">Tasks Done</p>
            </div>
          </div>
        </div>

        <div className="mt-4 progress-bar h-3">
          <motion.div
            className="progress-fill h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${overallPct}%` }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </div>
      </motion.div>

      {/* Target Icon & Info Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-4 rounded-xl flex items-center justify-between gap-4"
        style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
            <Target size={18} className="text-indigo-400 animate-pulse" />
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Adaptive Learning Engine Active</p>
            <p className="text-xs text-white/50">Tasks automatically recalibrate based on your mock interview and coding test performances.</p>
          </div>
        </div>
        <span className="badge text-xs text-indigo-300 hidden sm:inline-block" style={{ background: 'rgba(99,102,241,0.15)' }}>
          Updated 2 hours ago
        </span>
      </motion.div>

      {/* Phases Overview Pills */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { phase: 'Phase 1', title: 'DSA & Algorithms', weeks: 'W1 - W2', status: 'Completed', color: '#10b981' },
          { phase: 'Phase 2', title: 'DB & OS Concepts', weeks: 'W2 - W3', status: 'In Progress', color: '#6366f1' },
          { phase: 'Phase 3', title: 'System Design', weeks: 'W4 - W5', status: 'Upcoming', color: '#a855f7' },
          { phase: 'Phase 4', title: 'Cloud & AI Mocks', weeks: 'W6 - W8', status: 'Upcoming', color: '#22d3ee' }
        ].map((p, idx) => (
          <motion.div
            key={p.phase}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 + idx * 0.05 }}
            className="p-3.5 rounded-xl border relative overflow-hidden"
            style={{
              background: 'rgba(15,15,26,0.7)',
              borderColor: idx === 1 ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)'
            }}
          >
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-white/40 font-mono">{p.phase}</span>
              <span className="font-semibold text-white/70">{p.weeks}</span>
            </div>
            <p className="text-xs font-bold text-white truncate">{p.title}</p>
            <div className="mt-2 flex items-center justify-between">
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: `${p.color}20`, color: p.color }}
              >
                {p.status}
              </span>
              {idx === 1 && (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Weeks */}
      <div className="space-y-4">
        {roadmap.weeks.map((week, i) => (
          <WeekCard key={week.week_number} week={week} index={i} onToggleTask={handleToggleTask} />
        ))}
      </div>
    </div>
  );
}
