import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { NavLink } from 'react-router';
import {
  getSidebarConfigForRole,
  type SidebarNavItem,
} from '../../config/navigation';
import type { User } from '../../types/auth';

interface SidebarProps {
  user: User | null;
  portalLabel?: string;
  items?: SidebarNavItem[];
  isCollapsed: boolean;
  isMobileOpen: boolean;
  isLoggingOut: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

function getInitials(name?: string, username?: string): string {
  const source = (name || username || 'BA').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Sidebar({
  user,
  portalLabel,
  items,
  isCollapsed,
  isMobileOpen,
  isLoggingOut,
  onToggleCollapse,
  onCloseMobile,
  onLogout,
}: SidebarProps) {
  const roleConfig = getSidebarConfigForRole(user?.role);
  const resolvedPortalLabel = portalLabel ?? roleConfig.portalLabel;
  const resolvedItems = items ?? roleConfig.items;

  useEffect(() => {
    if (!isMobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileOpen, onCloseMobile]);

  const initials = getInitials(user?.name, user?.username);

  function renderContent(collapsed: boolean, isMobile: boolean) {
    return (
      <div className="relative flex h-full flex-col justify-between bg-[#0b1528] pb-3.5 text-white">
        {/* Permanent edge toggle button on desktop */}
        {!isMobile && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="absolute -end-3 top-4 z-40 inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-950 shadow-xs transition hover:border-[#1449a8] hover:text-[#1449a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8]"
          >
            {collapsed ? (
              <ChevronRight
                aria-hidden="true"
                className="h-3.5 w-3.5"
                strokeWidth={2.25}
              />
            ) : (
              <ChevronLeft
                aria-hidden="true"
                className="h-3.5 w-3.5"
                strokeWidth={2.25}
              />
            )}
          </button>
        )}

        {/* Top: Brand header aligned with main Header (h-14) + Nav */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div
            className={`flex h-14 shrink-0 items-center border-b border-white/10 ${
              collapsed ? 'justify-center px-2' : 'justify-between gap-2 px-3.5'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                title="Complaint Management System"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1449a8] text-white"
              >
                <ShieldCheck
                  aria-hidden="true"
                  className="h-4 w-4"
                  strokeWidth={2}
                />
              </div>

              {!collapsed && (
                <div className="min-w-0">
                  <p className="truncate text-[13px] leading-tight font-semibold tracking-tight text-white">
                    CMS
                  </p>
                  <p className="truncate text-[11px] leading-tight text-slate-400">
                    {resolvedPortalLabel}
                  </p>
                </div>
              )}
            </div>

            {isMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close sidebar"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            )}
          </div>

          <nav
            aria-label="Main navigation"
            className={`flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pt-3 pb-2 ${
              collapsed ? 'items-center px-2' : 'px-3'
            }`}
          >
            {resolvedItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={isMobile ? onCloseMobile : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `group relative flex items-center rounded-lg text-[13px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                      collapsed
                        ? 'h-10 w-10 justify-center'
                        : 'gap-3 px-3 py-2.5'
                    } ${
                      isActive
                        ? 'bg-[#172a4a] text-white ring-1 ring-white/12'
                        : 'text-slate-300 hover:bg-white/8 hover:text-white'
                    }`
                  }
                >
                  <Icon
                    aria-hidden="true"
                    className="h-[18px] w-[18px] shrink-0"
                    strokeWidth={1.85}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {collapsed && (
                    <span
                      role="tooltip"
                      className="pointer-events-none invisible absolute start-full z-40 ms-3 rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-md transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
                    >
                      {item.label}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom: Combined user row + logout button on the right */}
        <div
          className={`flex flex-col gap-2 ${
            collapsed ? 'items-center px-2' : 'px-3'
          }`}
        >
          <div
            aria-hidden="true"
            className={`mx-auto h-px bg-white/10 ${
              collapsed ? 'w-7' : 'w-full'
            }`}
          />

          {collapsed ? (
            <div className="flex flex-col items-center gap-2 py-0.5">
              <div
                title={user?.name ?? user?.username ?? 'District Admin'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-xs font-semibold text-white select-none"
              >
                {initials}
              </div>

              <button
                type="button"
                onClick={onLogout}
                disabled={isLoggingOut}
                aria-label="Log out"
                className="group relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 transition hover:bg-red-500/15 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut
                  aria-hidden="true"
                  className="h-[18px] w-[18px] shrink-0"
                  strokeWidth={1.85}
                />
                <span
                  role="tooltip"
                  className="pointer-events-none invisible absolute start-full z-40 ms-3 rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-md transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
                >
                  Log out
                </span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 px-1.5 py-1">
              <div className="flex min-w-0 items-center gap-2.5">
                <div
                  title={user?.name ?? user?.username ?? 'District Admin'}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-xs font-semibold text-white select-none"
                >
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    {user?.name ?? 'District Admin'}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">
                    {user?.role?.toLowerCase() === 'barangay' ||
                    user?.role?.toLowerCase() === 'barangay_admin'
                      ? 'Admin Interface'
                      : user?.username?.includes('@')
                        ? user.username
                        : `@${user?.username ?? 'user'}`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                disabled={isLoggingOut}
                aria-label="Log out"
                title="Log out"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.85}
                />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`relative z-40 hidden shrink-0 border-e border-slate-900/20 bg-[#0b1528] transition-[width] duration-200 ease-out lg:block ${
          isCollapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        <div className="sticky top-0 h-screen">
          {renderContent(isCollapsed, false)}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/35"
          />
          <aside className="relative z-10 h-[100dvh] w-64 max-w-[82vw] bg-[#0b1528] shadow-xl">
            {renderContent(false, true)}
          </aside>
        </div>
      )}
    </>
  );
}
