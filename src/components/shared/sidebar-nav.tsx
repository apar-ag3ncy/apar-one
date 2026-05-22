'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { NAV_SECTIONS, type NavItem } from './nav-config';

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

type SidebarNavProps = {
  onNavigate?: () => void;
  className?: string;
};

export function SidebarNav({ onNavigate, className }: SidebarNavProps) {
  const pathname = usePathname();
  return (
    <nav className={cn('flex flex-col gap-5', className)} aria-label="Primary">
      {NAV_SECTIONS.map((section) => (
        <div key={section.heading} className="flex flex-col gap-0.5">
          <div className="text-muted-foreground/80 px-3 pb-1.5 text-[10px] font-semibold tracking-[0.08em] uppercase">
            {section.heading}
          </div>
          {section.items.map((item: NavItem) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group focus-visible:ring-ring focus-visible:ring-offset-background flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/15'
                    : 'text-sidebar-foreground hover:bg-muted hover:text-sidebar-foreground',
                )}
              >
                <Icon
                  className={cn(
                    'size-4 shrink-0 transition-colors',
                    active
                      ? 'text-primary-foreground'
                      : 'text-muted-foreground group-hover:text-sidebar-foreground',
                  )}
                  aria-hidden
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
