import {
  LayoutDashboardIcon,
  UsersIcon,
  TruckIcon,
  FolderKanbanIcon,
  UserCogIcon,
  FileTextIcon,
  BookOpenIcon,
  BarChart3Icon,
  BookmarkIcon,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export type NavSection = {
  heading: string;
  items: readonly NavItem[];
};

export const NAV_SECTIONS: readonly NavSection[] = [
  {
    heading: 'Overview',
    items: [{ label: 'Dashboard', href: '/', icon: LayoutDashboardIcon }],
  },
  {
    heading: 'Records',
    items: [
      { label: 'Clients', href: '/clients', icon: UsersIcon },
      { label: 'Vendors', href: '/vendors', icon: TruckIcon },
      { label: 'Projects', href: '/projects', icon: FolderKanbanIcon },
      { label: 'Employees', href: '/employees', icon: UserCogIcon },
    ],
  },
  {
    heading: 'Operate',
    items: [
      { label: 'Documents', href: '/documents', icon: FileTextIcon },
      { label: 'Ledger', href: '/ledger', icon: BookOpenIcon },
    ],
  },
  {
    heading: 'Insights',
    items: [
      { label: 'Reports', href: '/reports', icon: BarChart3Icon },
      { label: 'Views', href: '/views', icon: BookmarkIcon },
    ],
  },
] as const;

export const NAV_ITEMS: readonly NavItem[] = NAV_SECTIONS.flatMap((s) => s.items);

const LABEL_BY_HREF = new Map(NAV_ITEMS.map((item) => [item.href, item.label] as const));

export function labelForSegment(href: string, segment: string): string {
  if (LABEL_BY_HREF.has(href)) return LABEL_BY_HREF.get(href)!;
  return segment
    .split('-')
    .map((part) => (part.length > 0 ? part[0]!.toUpperCase() + part.slice(1) : part))
    .join(' ');
}
