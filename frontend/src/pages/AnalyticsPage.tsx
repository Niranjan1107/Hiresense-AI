import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, BarChart, Bar, AreaChart, Area, Legend
} from 'recharts';
import { mockProgressData } from '../lib/mockData';
import { TrendingUp, Award, Zap, BarChart3 } from 'lucide-react';

const skillGapData = [
  { skill: 'React', current: 85, required: 90 },
  { skill: 'Node.js', current: 70, required: 85 },
  { skill: 'DSA', current: 65, required: 90 },
  { skill: 'System Design', current: 50, required: 85 },
  { skill: 'SQL', current: 75, required: 80 },
  { skill: 'Docker', current: 40, required: 75 },
  { skill: 'AWS', current: 35, required: 70 },
  { skill: 'TypeScript', current: 80, required: 85 },
];

const radarData = [
  { subject: 'Technical', A: 85, fullMark: 100 },
  { subject: 'Communication', A: 78, fullMark: 100 },
  { subject: 'Problem Solving', A: 87, fullMark: 100 },
  { subject: 'Confidence', A: 80, fullMark: 100 },
  { subject: 'Grammar', A: 92, fullMark: 100 },
  { subject: 'Behavior', A: 83, fullMark: 100 },
];

const TooltipStyle = {
  contentStyle: {
    background: 'rgba(14,14,24,0.95)',
    border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: 8,
    fontSize: 12,
  },
};

export function AnalyticsPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-white">Progress Analytics</h2>
        <p className="text-sm text-white/50 mt-1">Track your improvement across all dimensions over time</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Interview Score', value: '82%', change: '+33pts', color: '#6366f1', icon: BarChart3 },
          { label: 'Best Score', value: '91%', change: 'This Week', color: '#10b981', icon: Award },
          { label: 'Improvement Rate', value: '+7%/wk', change: 'On track', color: '#a855f7', icon: TrendingUp },
          { label: 'Streak', value: '12 days', change: 'Keep going!', color: '#f59e0b', icon: Zap },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex items-start justify-between mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${s.color}20` }}>
                <s.icon size={16} style={{ color: s.color }} />
              </div>
              <span className="text-xs text-green-400">{s.change}</span>
            </div>
            <p className="text-2xl font-black text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{s.value}</p>
            <p className="text-xs text-white/40 mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Full Progress Line Chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="p-6 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <h3 className="font-semibold text-white mb-5">All Metrics — 7 Week Trend</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={mockProgressData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[40, 100]} />
            <Tooltip {...TooltipStyle} />
            <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }} />
            <Line type="monotone" dataKey="interview_score" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3 }} name="Interview Score" />
            <Line type="monotone" dataKey="confidence" stroke="#a855f7" strokeWidth={2} dot={{ r: 3 }} name="Confidence" />
            <Line type="monotone" dataKey="communication" stroke="#22d3ee" strokeWidth={2} dot={{ r: 3 }} name="Communication" />
            <Line type="monotone" dataKey="coding_accuracy" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Coding" />
            <Line type="monotone" dataKey="ats_score" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="ATS Score" />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Area Chart + Radar */}
      <div className="grid md:grid-cols-2 gap-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="font-semibold text-white mb-4">Confidence Growth</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={mockProgressData}>
              <defs>
                <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} />
              <Tooltip {...TooltipStyle} />
              <Area type="monotone" dataKey="confidence" stroke="#a855f7" strokeWidth={2} fill="url(#confGrad)" name="Confidence" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="font-semibold text-white mb-4">Interview Skill Radar</h3>
          <ResponsiveContainer width="100%" height={180}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.07)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
              <Radar dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Skill Gap Bar Chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="p-5 rounded-2xl" style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <h3 className="font-semibold text-white mb-5">Skill Gap Analysis</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={skillGapData} layout="vertical" barSize={8} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
            <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} domain={[0, 100]} />
            <YAxis type="category" dataKey="skill" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} width={80} axisLine={false} />
            <Tooltip {...TooltipStyle} />
            <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }} />
            <Bar dataKey="current" name="Current Level" fill="#6366f1" radius={[0, 4, 4, 0]} />
            <Bar dataKey="required" name="Required Level" fill="rgba(168,85,247,0.35)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
