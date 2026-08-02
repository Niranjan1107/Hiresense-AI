import { Bell, Search, Menu, Sun, Moon, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useAuthStore, useAppStore, useNotificationStore } from '../../stores';
import { useNavigate } from 'react-router-dom';

interface TopbarProps {
  title: string;
  subtitle?: string;
}

export function Topbar({ title, subtitle }: TopbarProps) {
  const { user } = useAuthStore();
  const { toggleSidebar, theme, toggleTheme, language, setLanguage } = useAppStore();
  const { unreadCount, clearUnread } = useNotificationStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();

  const notifications = [
    { id: '1', title: 'Interview Ready!', message: 'Your mock interview is ready to start.', time: '2m ago', type: 'success' },
    { id: '2', title: 'Resume Analyzed', message: 'Your ATS score improved to 78%', time: '1h ago', type: 'info' },
    { id: '3', title: 'New Tip', message: 'Practice System Design today — interview tomorrow!', time: '3h ago', type: 'warning' },
  ];

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header className="h-16 flex items-center justify-between px-6"
      style={{
        background: 'rgba(10, 10, 15, 0.8)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Left */}
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="text-white/50 hover:text-white transition-colors md:hidden">
          <Menu size={20} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{title}</h1>
          {subtitle && <p className="text-xs text-white/40">{subtitle}</p>}
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl text-white/40 text-sm"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <Search size={14} />
          <span>Search...</span>
          <kbd className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.1)' }}>⌘K</kbd>
        </div>

        {/* Theme Toggle */}
        <button onClick={toggleTheme} className="w-9 h-9 rounded-xl flex items-center justify-center text-white/60 hover:text-white transition-all hover:bg-white/5">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Language Toggle */}
        <div className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-xl text-white/60 text-sm hover:bg-white/5 transition-colors cursor-pointer">
          <Globe size={14} />
          <select 
            className="bg-transparent border-none outline-none cursor-pointer appearance-none text-white/80"
            onChange={(e) => setLanguage(e.target.value as any)}
            value={language}
          >
            <option value="en" className="bg-gray-900 text-white">EN</option>
            <option value="ta" className="bg-gray-900 text-white">தமிழ்</option>
          </select>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setShowNotifications(!showNotifications); clearUnread(); }}
            className="relative w-9 h-9 rounded-xl flex items-center justify-center text-white/60 hover:text-white transition-all hover:bg-white/5"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-xs font-bold flex items-center justify-center text-white"
                style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-12 w-80 rounded-2xl overflow-hidden z-50"
                style={{
                  background: 'rgba(14, 14, 24, 0.98)',
                  border: '1px solid rgba(99,102,241,0.2)',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                }}
              >
                <div className="px-4 py-3 border-b border-white/5">
                  <h3 className="font-semibold text-white text-sm">Notifications</h3>
                </div>
                {notifications.map((n) => (
                  <div key={n.id} className="px-4 py-3 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-0">
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${n.type === 'success' ? 'bg-green-400' : n.type === 'warning' ? 'bg-yellow-400' : 'bg-indigo-400'}`} />
                      <div>
                        <p className="text-sm font-medium text-white">{n.title}</p>
                        <p className="text-xs text-white/50">{n.message}</p>
                        <p className="text-xs text-white/30 mt-1">{n.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="px-4 py-2 text-center">
                  <button className="text-xs text-indigo-400 hover:text-indigo-300" onClick={() => navigate('/notifications')}>View all</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Avatar */}
        <button onClick={() => navigate('/settings')} className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-colors">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
            {user?.name?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-medium text-white">{user?.name}</p>
            <p className="text-xs text-white/40">{getTimeOfDay()}</p>
          </div>
        </button>
      </div>
    </header>
  );
}
