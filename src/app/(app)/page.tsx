import type { Metadata } from 'next';
import {
  LayoutDashboardIcon,
  UsersIcon,
  FolderKanbanIcon,
  UserCogIcon,
  ActivityIcon,
  type LucideIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';

export const metadata: Metadata = {
  title: 'Dashboard · Apār Dashboard',
};

type Kpi = {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  /** Tone hex pulled directly from the Apār One token set. */
  tone: 'red' | 'slate' | 'green' | 'umber';
};

/**
 * Tones match the .report-tile + status pills from the Apār One mock.
 * Each chip uses color-mix on a CSS variable so dark mode stays warm.
 */
const TONE_CHIP: Record<Kpi['tone'], string> = {
  red: 'bg-[color-mix(in_oklab,var(--apar-red)_14%,transparent)] text-[color:var(--apar-red)]',
  slate:
    'bg-[color-mix(in_oklab,var(--apar-slate)_14%,transparent)] text-[color:var(--apar-slate)]',
  green:
    'bg-[color-mix(in_oklab,var(--apar-green)_14%,transparent)] text-[color:var(--apar-green)]',
  umber:
    'bg-[color-mix(in_oklab,var(--apar-umber)_14%,transparent)] text-[color:var(--apar-umber)]',
};

const KPI_PLACEHOLDERS: readonly Kpi[] = [
  { label: 'Active clients', value: '—', hint: 'On the books', icon: UsersIcon, tone: 'red' },
  {
    label: 'Active projects',
    value: '—',
    hint: 'In progress',
    icon: FolderKanbanIcon,
    tone: 'green',
  },
  {
    label: 'Active employees',
    value: '—',
    hint: 'On payroll',
    icon: UserCogIcon,
    tone: 'umber',
  },
  {
    label: 'Recent activity',
    value: '—',
    hint: 'Last 24 hours',
    icon: ActivityIcon,
    tone: 'slate',
  },
];

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        eyebrow="Operations · FY26"
        title="Dashboard"
        description="Top-level KPIs and recent activity will land here once Backend ships the queries."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {KPI_PLACEHOLDERS.map(({ label, value, hint, icon: Icon, tone }) => (
          <Card
            key={label}
            className="border-border bg-card hover:border-primary/40 group relative overflow-hidden shadow-[0_1px_2px_rgba(20,8,4,0.04)] transition-all hover:shadow-[0_8px_20px_-12px_rgba(20,8,4,0.18)]"
          >
            <span
              aria-hidden
              className="bg-primary absolute inset-x-0 top-0 h-0.5 opacity-0 transition-opacity group-hover:opacity-100"
            />
            <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
              <CardTitle className="text-muted-foreground text-[11px] font-semibold tracking-[0.06em] uppercase">
                {label}
              </CardTitle>
              <div
                className={`flex size-9 items-center justify-center rounded-lg ${TONE_CHIP[tone]}`}
                aria-hidden
              >
                <Icon className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="font-display text-foreground text-[34px] leading-none font-semibold tabular-nums">
                {value}
              </div>
              {hint ? <div className="text-muted-foreground mt-2 text-xs">{hint}</div> : null}
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-8">
        <EmptyState
          icon={LayoutDashboardIcon}
          title="Dashboard data not wired yet"
          description="KPI tiles and the activity feed will populate once Backend's queries and RLS are in place."
        />
      </div>
    </>
  );
}
