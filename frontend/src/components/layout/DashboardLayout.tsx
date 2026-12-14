import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useAppStore } from '../../stores';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { LayoutDashboard, FileText, Briefcase, Map, MessageSquare } from 'lucide-react';

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Career Intelligence Dashboard', subtitle: 'ATS diagnostics, job match scores & preparation history' },
  '/resume': { title: 'Resume ATS Analyzer', subtitle: 'Upload a PDF resume for deterministic + AI ATS compatibility reporting' },
  '/job-analyzer': { title: 'Job Description Matcher', subtitle: 'Measure alignment against your uploaded resume & discover skill gaps' },
  '/roadmap': { title: 'Personalized Learning Roadmap', subtitle: 'Adaptive weekly milestones tailored to close skill gaps' },
  '/interview': { title: 'AI Mock Interview Studio', subtitle: 'Role and company-specific interview practice with scored feedback' },
  '/coding': { title: 'Coding Practice Arena', subtitle: 'Multi-language editor with test cases and AI complexity review' },
  '/analytics': { title: 'Progress Analytics', subtitle: 'Track ATS scores, JD alignment, and skill gaps over time' },
  '/communication': { title: 'Communication Coach', subtitle: 'Practice clear, concise spoken STAR responses' },
  '/resources-hub': { title: 'Resources Hub', subtitle: 'Curated interview guides, system design & ATS checklists' },
  '/chat': { title: 'AI Career Mentor', subtitle: 'Context-aware guidance powered by Google Gemini' },
  '/settings': { title: 'Account & Profile Settings', subtitle: 'Configure target role, education, and appearance' },
  '/notifications': { title: 'Notifications', subtitle: 'Recent ATS reports, job matches, and milestones' },
};

const MOBILE_NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { to: '/resume', icon: FileText, label: 'Resume' },
  { to: '/job-analyzer', icon: Briefcase, label: 'JD Match' },
  { to: '/roadmap', icon: Map, label: 'Roadmap' },
  { to: '/chat', icon: MessageSquare, label: 'Mentor' },
];

export function DashboardLayout() {
  const { sidebarOpen } = useAppStore();
  const [isMobile, setIsMobile] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const meta = PAGE_TITLES[pathname] || { title: 'HireSense AI', subtitle: 'ATS & Placement Intelligence' };

  return (
    <div className="flex min-h-screen mesh-bg">
      <Sidebar />
      <motion.div
        animate={{ marginLeft: isMobile ? 0 : sidebarOpen ? 244 : 74 }}
        transition={{ duration: 0.22, ease: 'easeInOut' }}
        className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0"
      >
        <Topbar title={meta.title} subtitle={meta.subtitle} />
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <Outlet />
        </main>
      </motion.div>

      <nav
        className="fixed bottom-0 left-0 right-0 md:hidden z-40 flex items-center justify-around h-14 px-2"
        style={{
          backgroundColor: 'var(--hs-surface)',
          borderTop: '1px solid var(--hs-border)',
        }}
      >
        {MOBILE_NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
                isActive ? 'text-indigo-500' : ''
              }`
            }
            style={({ isActive }) => (isActive ? {} : { color: 'var(--hs-text-muted)' })}
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
