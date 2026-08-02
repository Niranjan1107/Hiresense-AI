import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  TrendingUp, FileText, Mic, Code2, ArrowRight, Zap,
  Clock, CheckCircle, BarChart3, Brain, Star, Target,
  Sparkles, Compass, Layers, Award, CheckSquare
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';
import { mockDashboardStats, mockProgressData, mockRoadmap } from '../lib/mockData';
import { useAuthStore } from '../stores';
import { format } from 'date-fns';

// Animated circular progress ring
function CircularProgress({ value, size = 80, color = '#6366f1', label }: { value: number; size?: number; color?: string; label?: string }) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={8} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
      </svg>
      <div className="text-center" style={{ marginTop: -size * 0.62, zIndex: 1 }}>
        <p className="text-lg font-bold text-white">{value}%</p>
        {label && <p className="text-xs text-white/40">{label}</p>}
      </div>
    </div>
  );
}

// Stat card component
function StatCard({ title, value, icon: Icon, color, change, onClick }: {
  title: string; value: string | number; icon: LucideIcon; color: string;
  change?: string; onClick?: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      onClick={onClick}
      className="p-5 rounded-2xl cursor-pointer relative overflow-hidden"
      style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300"
        style={{ background: `radial-gradient(circle at 100% 0%, ${color}12, transparent 60%)` }} />
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-xs text-white/50 mb-1">{title}</p>
          <p className="text-2xl font-black text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{value}</p>
          {change && <p className="text-xs text-green-400 mt-1">↑ {change}</p>}
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}20`, border: `1px solid ${color}30` }}>
          <Icon size={18} style={{ color }} />
        </div>
      </div>
    </motion.div>
  );
}

const radarData = [
  { subject: 'Technical', A: 85 },
  { subject: 'Communication', A: 78 },
  { subject: 'Problem Solving', A: 87 },
  { subject: 'Confidence', A: 80 },
  { subject: 'Grammar', A: 92 },
  { subject: 'Behavior', A: 83 },
];

export function DashboardPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const stats = mockDashboardStats;
  const [roadmap, setRoadmap] = useState(mockRoadmap);
  const [selectedWeekNum, setSelectedWeekNum] = useState(2);

  const activeWeek = roadmap.weeks.find(w => w.week_number === selectedWeekNum) || roadmap.weeks[0];

  const handleToggleTask = (taskId: string) => {
    setRoadmap((prev) => ({
      ...prev,
      weeks: prev.weeks.map((week) => {
        if (week.week_number !== selectedWeekNum) return week;
        const updatedTasks = week.tasks.map((t) =>
          t.id === taskId ? { ...t, is_completed: !t.is_completed } : t
        );
        const allDone = updatedTasks.every((t) => t.is_completed);
        return { ...week, tasks: updatedTasks, is_completed: allDone };
      }),
    }));
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return '☀️ Good Morning';
    if (hour < 17) return '🌤️ Good Afternoon';
    return '🌙 Good Evening';
  };

  const activityIcons: Record<string, LucideIcon> = {
    interview: Mic, resume: FileText, roadmap: Target,
    coding: Code2, chat: Brain,
  };

  const activityColors: Record<string, string> = {
    interview: '#6366f1', resume: '#a855f7', roadmap: '#22d3ee',
    coding: '#f59e0b', chat: '#10b981',
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            {getGreeting()}, <span className="gradient-text">{user?.name?.split(' ')[0] ?? 'Student'}!</span>
          </h2>
          <p className="text-sm text-white/50 mt-1">Here's your placement progress overview</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/interview')}
          className="hidden md:flex items-center gap-2 btn-primary text-sm py-2.5 px-5"
        >
          <Zap size={16} /> Start Interview
        </motion.button>
      </motion.div>

      {/* Score Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="col-span-2 md:col-span-4 p-6 rounded-2xl"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.1))', border: '1px solid rgba(99,102,241,0.2)' }}>
          <div className="flex flex-wrap items-center justify-around gap-6">
            {[
              { label: 'Profile', value: stats.profile_completion, color: '#6366f1' },
              { label: 'ATS Score', value: stats.ats_score, color: '#a855f7' },
              { label: 'Skill Gap', value: stats.skill_gap_score, color: '#22d3ee' },
              { label: 'Interview Ready', value: stats.interview_readiness, color: '#10b981' },
            ].map((s) => (
              <CircularProgress key={s.label} value={s.value} size={90} color={s.color} label={s.label} />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { title: 'Practice Today', value: `${stats.today_practice_minutes}m`, icon: Clock, color: '#6366f1', change: '+15m vs yesterday' },
          { title: 'Weekly Progress', value: `${stats.weekly_progress}%`, icon: TrendingUp, color: '#a855f7', change: '8% this week' },
          { title: 'Interviews Done', value: stats.completed_interviews, icon: Mic, color: '#22d3ee', change: '+2 this week' },
          { title: 'Practice Hours', value: `${stats.total_practice_hours}h`, icon: BarChart3, color: '#10b981', change: '+5h this month' },
        ].map((s, i) => (
          <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}>
            <StatCard {...s} onClick={() => navigate(s.icon === Mic ? '/interview' : '/analytics')} />
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-3 gap-5">
        {/* Progress Line Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="md:col-span-2 p-5 rounded-2xl"
          style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white text-sm">Interview Score Trend</h3>
              <p className="text-xs text-white/40">Last 7 weeks performance</p>
            </div>
            <span className="badge text-green-400" style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.2)' }}>
              ↑ +33pts
            </span>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={mockProgressData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[40, 100]} />
              <Tooltip contentStyle={{ background: 'rgba(14,14,24,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="interview_score" stroke="#6366f1" strokeWidth={2.5} dot={false} name="Interview" />
              <Line type="monotone" dataKey="confidence" stroke="#a855f7" strokeWidth={2.5} dot={false} name="Confidence" />
              <Line type="monotone" dataKey="communication" stroke="#22d3ee" strokeWidth={2} dot={false} name="Communication" strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Radar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="p-5 rounded-2xl"
          style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <h3 className="font-semibold text-white text-sm mb-1">Skill Radar</h3>
          <p className="text-xs text-white/40 mb-3">Latest interview breakdown</p>
          <ResponsiveContainer width="100%" height={165}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
              <Radar name="Score" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Interactive & Animated Roadmap Hub */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
        className="p-6 rounded-2xl relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(15,15,26,0.95), rgba(24,24,42,0.9))',
          border: '1px solid rgba(99,102,241,0.25)',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="badge text-indigo-300 flex items-center gap-1.5 py-0.5 px-2.5" style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)' }}>
                <Sparkles size={12} className="animate-pulse text-indigo-400" /> Animated Roadmap
              </span>
              <span className="text-xs text-white/40">8-Week Adaptive Learning Track</span>
            </div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Compass size={20} className="text-indigo-400" />
              {roadmap.title}
            </h3>
            <p className="text-xs text-white/50 mt-0.5">Target: <span className="text-indigo-300 font-medium">{roadmap.target_role}</span></p>
          </div>

          <button
            onClick={() => navigate('/roadmap')}
            className="flex items-center gap-2 py-2 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 transition-all hover:scale-105"
          >
            Full Roadmap <ArrowRight size={14} />
          </button>
        </div>

        {/* Horizontal Week Stepper Track */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 pt-1 mb-6 scrollbar-none">
          {roadmap.weeks.map((w) => {
            const isSelected = w.week_number === selectedWeekNum;
            const isCompleted = w.is_completed;
            const isCurrent = w.week_number === 2;

            return (
              <motion.button
                key={w.week_number}
                onClick={() => setSelectedWeekNum(w.week_number)}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isSelected
                    ? 'text-white border shadow-lg'
                    : isCompleted
                    ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                    : 'text-white/50 bg-white/5 border border-white/5 hover:border-white/20'
                }`}
                style={
                  isSelected
                    ? {
                        background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                        borderColor: 'rgba(255,255,255,0.3)',
                        boxShadow: '0 0 15px rgba(99,102,241,0.4)',
                      }
                    : {}
                }
              >
                {isCompleted ? (
                  <CheckCircle size={14} className="text-emerald-400" />
                ) : isCurrent ? (
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
                  </span>
                ) : (
                  <span className="w-4 text-center font-mono opacity-60">{w.week_number}</span>
                )}
                <span>W{w.week_number}: {w.topic.split(' ')[0]}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Week Animated Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeWeek.week_number}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="p-5 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                    WEEK {activeWeek.week_number} FOCUS
                  </span>
                  {activeWeek.is_completed && (
                    <span className="badge text-emerald-400 text-xs" style={{ background: 'rgba(16,185,129,0.15)' }}>Completed ✓</span>
                  )}
                </div>
                <h4 className="text-base font-bold text-white mt-0.5">{activeWeek.topic}</h4>
                <p className="text-xs text-white/60 mt-1">{activeWeek.description}</p>
              </div>

              {/* Progress Metric */}
              <div className="text-right">
                <p className="text-xs text-white/40">Tasks Progress</p>
                <p className="text-sm font-bold text-white">
                  {activeWeek.tasks.filter(t => t.is_completed).length} / {activeWeek.tasks.length} Completed
                </p>
                <div className="w-28 h-1.5 bg-white/10 rounded-full mt-1.5 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${(activeWeek.tasks.filter(t => t.is_completed).length / (activeWeek.tasks.length || 1)) * 100}%`
                    }}
                    transition={{ duration: 0.8 }}
                    style={{ background: 'linear-gradient(90deg, #6366f1, #a855f7)' }}
                  />
                </div>
              </div>
            </div>

            {/* Interactive Tasks Checklist */}
            <div className="grid md:grid-cols-2 gap-2 mt-4">
              {activeWeek.tasks.map((task) => (
                <motion.div
                  key={task.id}
                  whileHover={{ scale: 1.01, x: 2 }}
                  onClick={() => handleToggleTask(task.id)}
                  className="flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors"
                  style={{
                    background: task.is_completed ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${task.is_completed ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.05)'}`
                  }}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all ${
                    task.is_completed ? 'bg-indigo-500 text-white' : 'border border-white/20 text-transparent'
                  }`}>
                    <CheckSquare size={14} className={task.is_completed ? 'opacity-100' : 'opacity-0'} />
                  </div>
                  <span className={`text-xs ${task.is_completed ? 'text-white/40 line-through' : 'text-white/90'}`}>
                    {task.title}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Bottom Row */}
      <div className="grid md:grid-cols-3 gap-5">
        {/* Recent Activities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="md:col-span-2 p-5 rounded-2xl"
          style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <h3 className="font-semibold text-white text-sm mb-4">Recent Activities</h3>
          <div className="space-y-3">
            {stats.recent_activities.map((activity, i) => {
              const Icon = activityIcons[activity.type] || Brain;
              const color = activityColors[activity.type] || '#6366f1';
              return (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `${color}20` }}>
                    <Icon size={14} style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{activity.title}</p>
                    <p className="text-xs text-white/40">{activity.description}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {activity.score && (
                      <span className="badge text-indigo-300" style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.2)', fontSize: 11 }}>
                        {activity.score}%
                      </span>
                    )}
                    <p className="text-xs text-white/30">
                      {format(new Date(activity.timestamp), 'h:mm a')}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* AI Suggestions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="p-5 rounded-2xl"
          style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
              <Brain size={12} className="text-white" />
            </div>
            <h3 className="font-semibold text-white text-sm">AI Suggestions</h3>
          </div>
          <div className="space-y-3">
            {stats.ai_suggestions.map((suggestion, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.07 }}
                className="flex gap-2 p-2.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
              >
                <Star size={12} className="flex-shrink-0 mt-0.5" style={{ color: '#f59e0b' }} />
                <p className="text-xs text-white/60 leading-relaxed">{suggestion}</p>
              </motion.div>
            ))}
          </div>

          <button
            onClick={() => navigate('/chat')}
            className="w-full mt-4 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 text-indigo-400 hover:bg-indigo-500/10 transition-colors"
            style={{ border: '1px solid rgba(99,102,241,0.2)' }}
          >
            <Brain size={14} /> Ask AI Mentor <ArrowRight size={12} />
          </button>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="p-5 rounded-2xl"
        style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <h3 className="font-semibold text-white text-sm mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Start Interview', icon: Mic, color: '#6366f1', path: '/interview' },
            { label: 'Upload Resume', icon: FileText, color: '#a855f7', path: '/resume' },
            { label: 'Coding Practice', icon: Code2, color: '#22d3ee', path: '/coding' },
            { label: 'Chat with AI', icon: Brain, color: '#10b981', path: '/chat' },
          ].map((a) => (
            <motion.button
              key={a.label}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(a.path)}
              className="flex items-center gap-3 p-3.5 rounded-xl transition-colors hover:bg-white/5"
              style={{ border: `1px solid ${a.color}20`, background: `${a.color}08` }}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: `${a.color}20` }}>
                <a.icon size={15} style={{ color: a.color }} />
              </div>
              <span className="text-sm font-medium text-white/80">{a.label}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
