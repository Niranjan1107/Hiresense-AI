import { Bell, Search, Sun, Moon, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useAuthStore, useAppStore, useNotificationStore } from '../../stores';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '../../services/api';
import type { Notification } from '../../types';

interface TopbarProps {
  title: string;
  subtitle?: string;
}

const QUICK_ROUTES = [
  { label: 'Dashboard Overview', path: '/dashboard', hint: 'KPIs & history' },
  { label: 'Resume ATS Analyzer', path: '/resume', hint: 'Upload PDF & report' },
  { label: 'Job Description Matcher', path: '/job-analyzer', hint: 'Compare JD & gaps' },
  { label: 'Learning Roadmap', path: '/roadmap', hint: 'Weekly upskilling' },
  { label: 'Mock Interview Studio', path: '/interview', hint: 'Technical & HR' },
  { label: 'Coding Practice', path: '/coding', hint: 'Monaco editor' },
  { label: 'AI Mentor Chat', path: '/chat', hint: 'Ask Gemini' },
  { label: 'Account Settings', path: '/settings', hint: 'Profile & role' },
];

export function Topbar({ title, subtitle }: TopbarProps) {
  const { user, isAuthenticated } = useAuthStore();
  const { theme, toggleTheme } = useAppStore();
  const { unreadCount, setUnreadCount, clearUnread } = useNotificationStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickJump, setShowQuickJump] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [items, setItems] = useState<Notification[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) return;
    notificationService
      .getAll()
      .then((res) => {
        const list: Notification[] = res.data?.data || [];
        setItems(list);
        setUnreadCount(list.filter((n) => !n.is_read).length);
      })
      .catch(() => {});
  }, [isAuthenticated, setUnreadCount]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowQuickJump((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setShowQuickJump(false);
        setShowNotifications(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleOpenNotifications = () => {
    const next = !showNotifications;
    setShowNotifications(next);
    if (next && unreadCount > 0) {
      notificationService.markAllRead().catch(() => {});
      clearUnread();
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  };

  const filteredRoutes = QUICK_ROUTES.filter(
    (r) =>
      r.label.toLowerCase().includes(quickQuery.toLowerCase()) ||
      r.hint.toLowerCase().includes(quickQuery.toLowerCase())
  );

  return (
    <>
      <header
        className="h-16 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30 backdrop-blur-md"
        style={{
          backgroundColor: 'var(--hs-surface)',
          borderBottom: '1px solid var(--hs-border)',
        }}
      >
        <div className="min-w-0">
          <h1
            className="text-base md:text-lg font-bold tracking-tight truncate"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs truncate" style={{ color: 'var(--hs-text-subtle)' }}>
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowQuickJump(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs transition-colors"
            style={{
              backgroundColor: 'var(--hs-surface-muted)',
              border: '1px solid var(--hs-border)',
              color: 'var(--hs-text-muted)',
            }}
          >
            <Search size={13} />
            <span>Quick jump...</span>
            <kbd
              className="px-1.5 py-0.5 rounded text-[10px] font-mono inline-flex items-center gap-0.5"
              style={{ backgroundColor: 'var(--hs-surface)', border: '1px solid var(--hs-border)' }}
            >
              <Command size={10} />K
            </kbd>
          </button>

          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{
              backgroundColor: 'var(--hs-surface-muted)',
              border: '1px solid var(--hs-border)',
              color: 'var(--hs-text-muted)',
            }}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <div className="relative">
            <button
              onClick={handleOpenNotifications}
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
              style={{
                backgroundColor: 'var(--hs-surface-muted)',
                border: '1px solid var(--hs-border)',
                color: 'var(--hs-text-muted)',
              }}
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center text-white bg-indigo-600">
                  {unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 top-12 w-80 rounded-2xl overflow-hidden z-50 shadow-xl"
                  style={{
                    backgroundColor: 'var(--hs-surface)',
                    border: '1px solid var(--hs-border-strong)',
                  }}
                >
                  <div
                    className="px-4 py-3 flex items-center justify-between"
                    style={{ borderBottom: '1px solid var(--hs-border)' }}
                  >
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--hs-text)' }}>
                      Notifications
                    </h3>
                    <button
                      onClick={() => {
                        setShowNotifications(false);
                        navigate('/notifications');
                      }}
                      className="text-xs text-indigo-500 hover:underline font-medium"
                    >
                      View all
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {items.length === 0 ? (
                      <p className="p-4 text-xs text-center" style={{ color: 'var(--hs-text-subtle)' }}>
                        No notifications yet.
                      </p>
                    ) : (
                      items.slice(0, 4).map((n) => (
                        <div
                          key={n.id}
                          className="px-4 py-3"
                          style={{ borderBottom: '1px solid var(--hs-border)' }}
                        >
                          <p className="text-xs font-semibold" style={{ color: 'var(--hs-text)' }}>
                            {n.title}
                          </p>
                          <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-muted)' }}>
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={() => navigate('/settings')}
            className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl transition-colors"
            style={{
              backgroundColor: 'var(--hs-surface-muted)',
              border: '1px solid var(--hs-border)',
            }}
          >
            {user?.avatar && user.avatar.startsWith('https://') ? (
              <img
                src={user.avatar}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-lg object-cover"
              />
            ) : (
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
              >
                {user?.name?.[0]?.toUpperCase() ?? 'U'}
              </div>
            )}
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold leading-tight" style={{ color: 'var(--hs-text)' }}>
                {user?.name || 'Candidate'}
              </p>
              <p className="text-[11px] leading-tight" style={{ color: 'var(--hs-text-subtle)' }}>
                {user?.target_role || 'Career Track'}
              </p>
            </div>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {showQuickJump && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowQuickJump(false)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
          >
            <motion.div
              initial={{ scale: 0.96, y: -8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: -8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
              style={{
                backgroundColor: 'var(--hs-surface)',
                border: '1px solid var(--hs-border-strong)',
              }}
            >
              <div className="p-3" style={{ borderBottom: '1px solid var(--hs-border)' }}>
                <input
                  autoFocus
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Jump to Resume ATS, JD Matcher, Roadmap..."
                  className="input-field"
                />
              </div>
              <div className="max-h-72 overflow-y-auto p-2 space-y-1">
                {filteredRoutes.map((route) => (
                  <button
                    key={route.path}
                    onClick={() => {
                      navigate(route.path);
                      setShowQuickJump(false);
                      setQuickQuery('');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left hover:bg-indigo-500/10 transition-colors"
                  >
                    <span className="text-sm font-medium" style={{ color: 'var(--hs-text)' }}>
                      {route.label}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--hs-text-subtle)' }}>
                      {route.hint}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
