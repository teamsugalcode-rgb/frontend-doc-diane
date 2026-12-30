import { ClipboardPen, LayoutDashboard, ListChecks, Pill, Settings, ShieldCheck, Users, UsersRound } from 'lucide-react';

export type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  /** Any one of these grants access. */
  permissions?: string[];
  section: 'Clinic' | 'Admin';
};

export const NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, permissions: ['dashboard.view'], section: 'Clinic' },
  { href: '/patients', label: 'Patients', icon: UsersRound, permissions: ['patients.manage'], section: 'Clinic' },
  {
    href: '/prescriptions',
    label: 'Prescriptions',
    icon: ClipboardPen,
    permissions: ['prescriptions.view', 'prescriptions.manage'],
    section: 'Clinic',
  },
  { href: '/medicines', label: 'Medicines', icon: Pill, permissions: ['medicines.manage'], section: 'Clinic' },
  { href: '/users', label: 'Users', icon: Users, permissions: ['users.manage'], section: 'Admin' },
  { href: '/roles/permissions', label: 'Roles', icon: ShieldCheck, permissions: ['roles.manage'], section: 'Admin' },
  { href: '/settings', label: 'Settings', icon: Settings, permissions: ['settings.manage'], section: 'Admin' },
  { href: '/audit-log', label: 'Audit log', icon: ListChecks, permissions: ['audit_logs.view'], section: 'Admin' },
];

export function canSee(item: NavItem, permissions: string[]) {
  return !item.permissions || item.permissions.some((p) => permissions.includes(p));
}

/** Longest nav entry matching the path. */
export function matchNavItem(pathname: string | null): NavItem | undefined {
  if (!pathname) return undefined;
  return NAV.filter((item) => pathname === item.href || pathname.startsWith(item.href + '/')).sort(
    (a, b) => b.href.length - a.href.length,
  )[0];
}

/** Where a user lands after login: the first screen they are allowed to use. */
export function homeFor(permissions: string[]): string {
  return NAV.find((n) => canSee(n, permissions))?.href ?? '/no-access';
}
