import { motion } from 'framer-motion';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Mic,
  Code2,
  Map,
  BarChart3,
  MessageSquare,
  Settings,
  LogOut,
  ChevronLeft,
  Brain,
  Sun,
  Moon,
  Bell,
  MessageCircle,
  BookOpen,
} from 'lucide-react';
import { useAuthStore, useAppStore, useNotificationStore } from '../../stores';
import { authService } from '../../services/api';
import { signOutFirebase } from '../../lib/firebase';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/resume', icon: FileText, label: 'Resume ATS' },
  { to: '/job-analyzer', icon: Briefcase, label: 'JD Matcher' },
  { to: '/roadmap', icon: Map, label: 'Learning Roadmap' },
  { to: '/interview', icon: Mic, label: 'Mock Interview' },
  { to: '/coding', icon: Code2, label: 'Coding Practice' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/communication', icon: MessageCircle, label: 'Communication' },
  { to: '/resources-hub', icon: BookOpen, label: 'Resources Hub' },
  { to: '/chat', icon: MessageSquare, label: 'AI Mentor Chat' },
];

export function Sidebar() {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar, theme, toggleTheme } = useAppStore();
  const { unreadCount } = useNotificationStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await Promise.allSettled([authService.logout(), signOutFirebase()]);
    logout();
    navigate('/login');
  };

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 244 : 74 }}
      transition={{ duration: 0.22, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen z-40 hidden md:flex flex-col overflow-hidden"
      style={{
        backgroundColor: 'var(--hs-surface)',
        borderRight: '1px solid var(--hs-border)',
      }}
    >
      <div
        className="flex items-center gap-3 px-4 h-16"
        style={{ borderBottom: '1px solid var(--hs-border)' }}
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
        >
          <Brain size={19} className="text-white" />
        </div>
        {sidebarOpen && (
          <div className="min-w-0">
            <span
              className="font-bold text-base tracking-tight block"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}
            >
              HireSense AI
            </span>
            <span className="text-[11px]" style={{ color: 'var(--hs-text-subtle)' }}>
              ATS & Placement Suite
            </span>
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            title={!sidebarOpen ? label : undefined}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={17} className="flex-shrink-0" />
            {sidebarOpen && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div
        className="px-2.5 py-3 space-y-1"
        style={{ borderTop: '1px solid var(--hs-border)' }}
      >
        <NavLink
          to="/notifications"
          title={!sidebarOpen ? 'Notifications' : undefined}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <Bell size={17} className="flex-shrink-0" />
          {sidebarOpen && (
            <span className="flex-1 flex items-center justify-between">
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-500">
                  {unreadCount}
                </span>
              )}
            </span>
          )}
        </NavLink>

        <button
          onClick={toggleTheme}
          title={!sidebarOpen ? 'Toggle Theme' : undefined}
          className="sidebar-link w-full text-left"
        >
          {theme === 'dark' ? <Sun size={17} className="flex-shrink-0" /> : <Moon size={17} className="flex-shrink-0" />}
          {sidebarOpen && <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>}
        </button>

        <NavLink
          to="/settings"
          title={!sidebarOpen ? 'Settings' : undefined}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <Settings size={17} className="flex-shrink-0" />
          {sidebarOpen && <span>Settings</span>}
        </NavLink>

        <button
          onClick={handleLogout}
          title={!sidebarOpen ? 'Sign Out' : undefined}
          className="sidebar-link w-full text-left text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
        >
          <LogOut size={17} className="flex-shrink-0" />
          {sidebarOpen && <span>Sign Out</span>}
        </button>

        {user && (
          <div
            className="flex items-center gap-2.5 px-2.5 py-2.5 mt-2 rounded-xl"
            style={{ backgroundColor: 'var(--hs-surface-muted)' }}
          >
            {user.avatar && user.avatar.startsWith('https://') ? (
              <img
                src={user.avatar}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
              />
            ) : (
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
              >
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            {sidebarOpen && (
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color: 'var(--hs-text)' }}>
                  {user.name}
                </p>
                <p className="text-[11px] truncate" style={{ color: 'var(--hs-text-subtle)' }}>
                  {user.target_role || user.email}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <button
        onClick={toggleSidebar}
        aria-label="Toggle sidebar"
        className="absolute -right-3 top-20 w-6 h-6 rounded-full flex items-center justify-center transition-colors shadow-sm"
        style={{
          backgroundColor: 'var(--hs-surface)',
          border: '1px solid var(--hs-border-strong)',
          color: 'var(--hs-text-muted)',
        }}
      >
        <ChevronLeft size={13} className={`transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} />
      </button>
    </motion.aside>
  );
}
