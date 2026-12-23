import { Bell, CheckCheck, ClipboardList, UserPlus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

interface NotificationItem {
  id: string;
  type: 'complaint' | 'resident';
  title: string;
  description: string;
  timestamp: string;
  to: string;
  read: boolean;
}

const READ_NOTIFS_KEY = 'cms_read_notifications';

function getInitialReadIds(): Set<string> {
  try {
    const raw = window.sessionStorage.getItem(READ_NOTIFS_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function saveReadIds(ids: Set<string>) {
  try {
    window.sessionStorage.setItem(READ_NOTIFS_KEY, JSON.stringify([...ids]));
  } catch {
    // Ignore storage errors
  }
}

// Dev-only placeholder notifications until connected to the backend API.
const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'complaint',
    title: 'New complaint submitted',
    description: 'CID-1 — Maria Santos reported Drainage & Flooding.',
    timestamp: '5m ago',
    to: '/barangays/complaints?view=CID-1',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'complaint',
    title: 'New complaint submitted',
    description: 'CID-2 — Juan Dela Cruz reported Street Lighting.',
    timestamp: '1h ago',
    to: '/barangays/complaints?view=CID-2',
    read: false,
  },
  {
    id: 'notif-3',
    type: 'resident',
    title: 'New resident registration',
    description: 'RID-1 — Maria Santos registered in Barangay 76-A Bucana.',
    timestamp: '2h ago',
    to: '/barangays/residents',
    read: false,
  },
];

export function NotificationMenu() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const readIds = getInitialReadIds();
    return INITIAL_NOTIFICATIONS.map((item) => ({
      ...item,
      read: item.read || readIds.has(item.id),
    }));
  });
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  function handleMarkAllRead() {
    const nextIds = new Set(notifications.map((item) => item.id));
    saveReadIds(nextIds);
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }

  function handleSelectNotification(item: NotificationItem) {
    const readIds = getInitialReadIds();
    readIds.add(item.id);
    saveReadIds(readIds);
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    );
    setIsOpen(false);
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
          className="absolute end-0 z-50 mt-2 w-80 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg sm:w-96"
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
                onClick={handleMarkAllRead}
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
                    onClick={() => handleSelectNotification(item)}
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
