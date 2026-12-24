import { Bell, CheckCheck, ClipboardList, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { useComplaints } from '../../hooks/useComplaints';
import { api } from '../../services/api';

interface NotificationItem {
  id: string;
  type: 'complaint' | 'resident';
  title: string;
  description: string;
  timestamp: string;
  to: string;
  read: boolean;
}

export function NotificationMenu() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { complaints, reportLogs } = useComplaints();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get<{ notifications: NotificationItem[] }>(
        '/notifications'
      );
      setNotifications(res.data.notifications ?? []);
    } catch {
      // Ignore transient network errors
    }
  }, [user]);

  useEffect(() => {
    void fetchNotifications();
  }, [fetchNotifications, complaints, reportLogs]);

  useEffect(() => {
    if (!user) return;
    const interval = window.setInterval(() => {
      void fetchNotifications();
    }, 5000);
    return () => window.clearInterval(interval);
  }, [user, fetchNotifications]);

  const unreadCount = notifications.filter((item) => !item.read).length;

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  async function handleMarkAllRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    try {
      await api.patch('/notifications/read-all');
    } catch {
      // Ignore errors
    }
  }

  async function handleSelectNotification(item: NotificationItem) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    );
    setIsOpen(false);
    try {
      await api.patch(`/notifications/${item.id}/read`);
    } catch {
      // Ignore errors
    }
    navigate(item.to);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : 'Notifications'
        }
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={`relative inline-flex h-9 w-9 items-center justify-center rounded-lg border bg-white text-slate-900 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8] ${
          isOpen
            ? 'border-[#1449a8] text-[#1449a8]'
            : 'border-slate-200 hover:bg-slate-50'
        }`}
      >
        <Bell aria-hidden="true" className="h-4 w-4" strokeWidth={1.85} />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -end-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white tabular-nums"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="menu"
          className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg sm:absolute sm:inset-x-auto sm:top-auto sm:end-0 sm:mt-2 sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-950">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#eef3fb] px-2 py-0.5 text-[11px] font-semibold text-[#1449a8] tabular-nums">
                  {unreadCount} new
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => void handleMarkAllRead()}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1449a8] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
              >
                <CheckCheck aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="max-h-80 divide-y divide-slate-200/80 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-slate-500">
                No notifications yet.
              </p>
            ) : (
              notifications.map((item) => {
                const Icon =
                  item.type === 'complaint' ? ClipboardList : UserPlus;

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => void handleSelectNotification(item)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1449a8] ${
                      item.read ? 'bg-white' : 'bg-[#f6f9ff]'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-[#1449a8]"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-slate-950">
                          {item.title}
                        </p>
                        <span className="shrink-0 text-[11px] text-slate-400 tabular-nums">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                        {item.description}
                      </p>
                    </div>

                    {!item.read && (
                      <span
                        aria-hidden="true"
                        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#1449a8]"
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
