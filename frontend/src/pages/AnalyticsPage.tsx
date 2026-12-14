import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { FileText, Briefcase, Award, TrendingUp } from 'lucide-react';
import { analyticsService } from '../services/api';
import type { ProgressData, SkillGap } from '../types';

export function AnalyticsPage() {
  const [userStats, setUserStats] = useState<any>(null);
  const [trends, setTrends] = useState<ProgressData[]>([]);
  const [skillGaps, setSkillGaps] = useState<SkillGap[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsService.getUserStats(),
      analyticsService.getTrends(),
      analyticsService.getSkillGaps(),
    ])
      .then(([uRes, tRes, gRes]) => {
        setUserStats(uRes.data?.data || {});
        setTrends(tRes.data?.data || []);
        setSkillGaps(gRes.data?.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="max-w-6xl mx-auto saas-card h-72 skeleton" />;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Avg ATS Score', value: `${userStats?.average_ats_score ?? 0}%`, icon: FileText, color: '#4f46e5' },
          { label: 'Avg JD Match', value: `${userStats?.average_jd_match ?? 0}%`, icon: Briefcase, color: '#0ea5e9' },
          { label: 'Resumes Analyzed', value: `${userStats?.resumes_analyzed ?? 0}`, icon: Award, color: '#10b981' },
          { label: 'Avg Interview', value: `${userStats?.average_interview_score ?? 0}%`, icon: TrendingUp, color: '#f59e0b' },
        ].map((card) => (
          <div key={card.label} className="saas-card p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium" style={{ color: 'var(--hs-text-muted)' }}>
                {card.label}
              </span>
              <card.icon size={16} style={{ color: card.color }} />
            </div>
            <p
              className="text-2xl font-bold tabular-nums"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}
            >
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="saas-card p-6">
        <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--hs-text)' }}>
          Multi-Metric Readiness Trend
        </h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={trends}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
            <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} domain={[30, 100]} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--hs-surface)',
                border: '1px solid var(--hs-border-strong)',
                borderRadius: 10,
                fontSize: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="ats_score" stroke="#4f46e5" strokeWidth={2.5} name="ATS Score" />
            <Line type="monotone" dataKey="interview_score" stroke="#10b981" strokeWidth={2} name="Interview" />
            <Line type="monotone" dataKey="coding_accuracy" stroke="#0ea5e9" strokeWidth={2} name="Coding" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="saas-card p-5">
          <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--hs-text)' }}>
            Confidence Growth
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} domain={[30, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--hs-surface)',
                  border: '1px solid var(--hs-border-strong)',
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Area type="monotone" dataKey="confidence" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.18} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="saas-card p-5">
          <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--hs-text)' }}>
            Current vs Target Skill Gaps
          </h3>
          {skillGaps.length === 0 ? (
            <p className="text-xs py-12 text-center" style={{ color: 'var(--hs-text-subtle)' }}>
              Analyze a job description to visualize skill gaps.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={skillGaps} layout="vertical" barSize={9}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} domain={[0, 100]} />
                <YAxis type="category" dataKey="skill_name" tick={{ fill: '#64748b', fontSize: 11 }} width={86} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--hs-surface)',
                    border: '1px solid var(--hs-border-strong)',
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="current_level" name="Current" fill="#4f46e5" radius={[0, 4, 4, 0]} />
                <Bar dataKey="required_level" name="Required" fill="#cbd5e1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
