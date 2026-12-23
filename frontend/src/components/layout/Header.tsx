import { Menu } from 'lucide-react';
import { NotificationMenu } from './NotificationMenu';

interface HeaderProps {
  title?: string;
  onOpenSidebar: () => void;
}

export function Header({ title = 'Overview', onOpenSidebar }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white">
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-950 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8] lg:hidden"
          >
            <Menu aria-hidden="true" className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2 text-sm">
            <span className="hidden font-medium text-slate-400 sm:inline">
              Davao City Barangay
            </span>
            <span aria-hidden="true" className="hidden text-slate-300 sm:inline">
              /
            </span>
            <h1 className="font-semibold tracking-tight text-slate-900">
              {title}
            </h1>
          </div>
        </div>

        <NotificationMenu />
      </div>
    </header>
  );
}
