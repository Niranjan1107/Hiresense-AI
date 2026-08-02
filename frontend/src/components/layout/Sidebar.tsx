import { motion } from 'framer-motion';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Briefcase, Mic, Code2, Map,
  BarChart3, MessageSquare, Settings, Shield, LogOut,
  ChevronLeft, Brain, Sun, Moon, Globe, MessageCircle
} from 'lucide-react';
import { useAuthStore, useAppStore, useNotificationStore } from '../../stores';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/resources-hub', icon: Map, label: 'Resources Hub' },
  { to: '/resume', icon: FileText, label: 'Resume' },
  { to: '/job-analyzer', icon: Briefcase, label: 'JD Analyzer' },
  { to: '/interview', icon: Mic, label: 'Interview' },
  { to: '/coding', icon: Code2, label: 'Coding' },
  { to: '/roadmap', icon: Map, label: 'Roadmap' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/communication', icon: MessageCircle, label: 'Communication' },
  { to: '/chat', icon: MessageSquare, label: 'AI Chat' },
];

export function Sidebar() {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar, theme, toggleTheme, language, setLanguage } = useAppStore();
  const { unreadCount } = useNotificationStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 240 : 72 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen z-50 flex flex-col overflow-hidden"
      style={{
        background: 'rgba(10, 10, 15, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 animate-pulse-glow"
          style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
          <Brain size={20} className="text-white" />
        </div>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <span className="font-bold text-base gradient-text" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>HireSense</span>
            <span className="text-xs text-white/40 block">AI Mentor</span>
          </motion.div>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            {sidebarOpen && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{label}</motion.span>}
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <NavLink to="/admin" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Shield size={18} className="flex-shrink-0" />
            {sidebarOpen && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Admin</motion.span>}
          </NavLink>
        )}
        
        {user?.role === 'recruiter' && (
          <NavLink to="/recruiter" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Briefcase size={18} className="flex-shrink-0" />
            {sidebarOpen && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Recruiter</motion.span>}
          </NavLink>
        )}
      </nav>

      {/* Bottom Actions */}
      <div className="px-2 py-4 border-t border-white/5 space-y-1">
        {/* Theme Toggle */}
        <button onClick={toggleTheme} className="sidebar-link w-full">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          {sidebarOpen && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {/* Language */}
        <button onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')} className="sidebar-link w-full">
          <Globe size={18} />
          {sidebarOpen && <span>{language === 'en' ? 'தமிழ்' : 'English'}</span>}
        </button>

        {/* Settings */}
        <NavLink to="/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Settings size={18} />
          {sidebarOpen && <span>Settings</span>}
        </NavLink>

        {/* Logout */}
        <button onClick={handleLogout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
          <LogOut size={18} />
          {sidebarOpen && <span>Logout</span>}
        </button>

        {/* User Info */}
        {user && (
          <div className="flex items-center gap-3 px-2 py-3 mt-2 rounded-xl bg-white/5">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
              {user.name[0].toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                <p className="text-xs text-white/40 truncate">{user.email}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Collapse Button */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-white/60 hover:text-white transition-colors"
        style={{ background: 'rgba(99, 102, 241, 0.8)', border: '1px solid rgba(255,255,255,0.2)' }}
      >
        <motion.div animate={{ rotate: sidebarOpen ? 0 : 180 }} transition={{ duration: 0.3 }}>
          <ChevronLeft size={14} />
        </motion.div>
      </button>
    </motion.aside>
  );
}
