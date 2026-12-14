import { useEffect, useState } from 'react';
import { Bell, CheckCheck, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { notificationService } from '../services/api';
import { useNotificationStore } from '../stores';
import type { Notification } from '../types';

export function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const { setUnreadCount, clearUnread } = useNotificationStore();

  useEffect(() => {
    notificationService
      .getAll()
      .then((res) => {
        const list: Notification[] = res.data?.data || [];
        setItems(list);
        setUnreadCount(list.filter((n) => !n.is_read).length);
      })
      .finally(() => setLoading(false));
  }, [setUnreadCount]);

  const markAll = async () => {
    await notificationService.markAllRead().catch(() => {});
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    clearUnread();
  };

  const markOne = async (id: string) => {
    await notificationService.markRead(id).catch(() => {});
    setItems((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(updated.filter((n) => !n.is_read).length);
      return updated;
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-xs" style={{ color: 'var(--hs-text-muted)' }}>
          Activity updates from ATS resume scans, job matches, and mock interviews
        </p>
        <button onClick={markAll} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
          <CheckCheck size={14} /> Mark all read
        </button>
      </div>

      <div className="saas-card divide-y" style={{ borderColor: 'var(--hs-border)' }}>
        {loading ? (
          <div className="p-8 text-center text-sm" style={{ color: 'var(--hs-text-muted)' }}>
            Loading notifications...
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center">
            <Bell size={28} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium" style={{ color: 'var(--hs-text)' }}>
              All caught up
            </p>
          </div>
        ) : (
          items.map((n) => {
            const Icon = n.type === 'success' ? CheckCircle2 : n.type === 'warning' ? AlertTriangle : Info;
            const iconColor = n.type === 'success' ? '#10b981' : n.type === 'warning' ? '#f59e0b' : '#6366f1';
            return (
              <div
                key={n.id}
                onClick={() => !n.is_read && markOne(n.id)}
                className="p-4 flex items-start gap-3 cursor-pointer transition-colors hover:bg-indigo-500/5"
              >
                <Icon size={17} style={{ color: iconColor }} className="mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold" style={{ color: 'var(--hs-text)' }}>
                      {n.title}
                    </p>
                    {!n.is_read && <span className="w-2 h-2 rounded-full bg-indigo-500" />}
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-muted)' }}>
                    {n.message}
                  </p>
                  <p className="text-[11px] mt-1 tabular-nums" style={{ color: 'var(--hs-text-subtle)' }}>
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
