import {
  BarChart3,
  Building2,
  ClipboardList,
  Eye,
  FilePlus2,
  LayoutGrid,
  Settings,
  Shield,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface SidebarNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface RoleSidebarConfig {
  portalLabel: string;
  items: SidebarNavItem[];
}

export const BARANGAY_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', to: '/barangays', icon: LayoutGrid, end: true },
  { label: 'Complaints', to: '/barangays/complaints', icon: ClipboardList },
  { label: 'Residents', to: '/barangays/residents', icon: Users },
  { label: 'Report Logs', to: '/barangays/reports', icon: BarChart3 },
  { label: 'Settings', to: '/barangays/settings', icon: Settings },
];

export const SUPERADMIN_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Dashboard', to: '/superadmin', icon: LayoutGrid, end: true },
  {
    label: 'Registration',
    to: '/superadmin/registration',
    icon: Building2,
  },
  {
    label: 'Barangay Management',
    to: '/superadmin/barangays',
    icon: Shield,
  },
  {
    label: 'Resident Management',
    to: '/superadmin/residents',
    icon: Users,
  },
  { label: 'Settings', to: '/superadmin/settings', icon: Settings },
];

export const RESIDENT_NAV_ITEMS: SidebarNavItem[] = [
  {
    label: 'Submit a Complaint',
    to: '/residents',
    icon: FilePlus2,
    end: true,
  },
  { label: 'View My Complaints', to: '/residents/complaints', icon: Eye },
  { label: 'Report Logs', to: '/residents/reports', icon: ClipboardList },
  { label: 'Settings', to: '/residents/settings', icon: Settings },
];

export function getSidebarConfigForRole(role?: string): RoleSidebarConfig {
  switch (role?.toLowerCase()) {
    case 'superadmin':
    case 'super_admin':
      return {
        portalLabel: 'Super Admin',
        items: SUPERADMIN_NAV_ITEMS,
      };
    case 'resident':
      return {
        portalLabel: 'Resident Portal',
        items: RESIDENT_NAV_ITEMS,
      };
    case 'barangay':
    case 'barangay_admin':
    default:
      return {
        portalLabel: 'Barangay Portal',
        items: BARANGAY_NAV_ITEMS,
      };
  }
}
