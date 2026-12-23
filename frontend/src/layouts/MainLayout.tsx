import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { Header } from '../components/layout/Header';
import { Sidebar } from '../components/layout/Sidebar';
import { ConfirmLogoutModal } from '../components/modals/ConfirmLogoutModal';
import type { SidebarNavItem } from '../config/navigation';
import { useAuth } from '../hooks/useAuth';

interface MainLayoutProps {
  title?: string;
  portalLabel?: string;
  navItems?: SidebarNavItem[];
  children: ReactNode;
}

const SIDEBAR_COLLAPSED_KEY = 'cms_sidebar_collapsed';

function getInitialSidebarCollapsed(): boolean {
  try {
    return window.sessionStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function MainLayout({
  title,
  portalLabel,
  navItems,
  children,
}: MainLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    getInitialSidebarCollapsed
  );
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  function handleToggleSidebarCollapse() {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.sessionStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      try {
        window.sessionStorage.removeItem(SIDEBAR_COLLAPSED_KEY);
      } catch {
        // Ignore storage errors
      }
      navigate('/', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-[#f4f7fc]">
      <Sidebar
        user={user}
        portalLabel={portalLabel}
        items={navItems}
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        isLoggingOut={isLoggingOut}
        onToggleCollapse={handleToggleSidebarCollapse}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onLogout={() => setIsLogoutModalOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={title}
          onOpenSidebar={() => setIsMobileSidebarOpen(true)}
        />

        <main className="flex flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      <ConfirmLogoutModal
        isOpen={isLogoutModalOpen}
        isLoggingOut={isLoggingOut}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
}
