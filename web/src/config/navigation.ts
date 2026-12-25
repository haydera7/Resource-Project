import {
  BarChart3,
  BookMarked,
  BookOpen,
  Building2,
  CreditCard,
  FileText,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  Layers,
  Receipt,
  ShieldCheck,
  Tags,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Role } from '@/types/auth';

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  roles: Role[];
  group?: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
    roles: ['SUPER_ADMIN', 'ADMIN'],
  },
  {
    title: 'Admins',
    href: '/admins',
    icon: ShieldCheck,
    roles: ['SUPER_ADMIN'],
  },
  {
    title: 'Faculties',
    href: '/faculties',
    icon: Building2,
    roles: ['SUPER_ADMIN'],
    group: 'Academic Structure',
  },
  {
    title: 'Departments',
    href: '/departments',
    icon: GraduationCap,
    roles: ['SUPER_ADMIN', 'ADMIN'],
    group: 'Academic Structure',
  },
  {
    title: 'Courses',
    href: '/courses',
    icon: BookMarked,
    roles: ['SUPER_ADMIN', 'ADMIN'],
    group: 'Academic Structure',
  },
  {
    title: 'Categories',
    href: '/categories',
    icon: Tags,
    roles: ['SUPER_ADMIN'],
    group: 'Content',
  },
  {
    title: 'Resources',
    href: '/resources',
    icon: BookOpen,
    roles: ['SUPER_ADMIN', 'ADMIN'],
    group: 'Content',
  },
  {
    title: 'Examinations',
    href: '/examinations',
    icon: FileText,
    roles: ['SUPER_ADMIN', 'ADMIN'],
    group: 'Content',
  },
  {
    title: 'Plans',
    href: '/plans',
    icon: Layers,
    roles: ['SUPER_ADMIN'],
    group: 'Subscriptions',
  },
  {
    title: 'Bank Accounts',
    href: '/bank-accounts',
    icon: Landmark,
    roles: ['SUPER_ADMIN'],
    group: 'Subscriptions',
  },
  {
    title: 'Payment Verification',
    href: '/payments',
    icon: CreditCard,
    roles: ['SUPER_ADMIN'],
    group: 'Subscriptions',
  },
  {
    title: 'Students',
    href: '/reports/students',
    icon: Users,
    roles: ['SUPER_ADMIN'],
    group: 'Reports',
  },
  {
    title: 'Subscriptions',
    href: '/reports/subscriptions',
    icon: Receipt,
    roles: ['SUPER_ADMIN'],
    group: 'Reports',
  },
  {
    title: 'Faculty statistics',
    href: '/reports/faculty',
    icon: BarChart3,
    roles: ['SUPER_ADMIN', 'ADMIN'],
    group: 'Reports',
  },
];

export function filterNavByRole(items: NavItem[], role?: Role): NavItem[] {
  if (!role) return items;
  return items.filter((item) => item.roles.includes(role));
}
