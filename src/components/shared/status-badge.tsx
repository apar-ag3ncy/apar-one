import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type StatusTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

/**
 * Pill styling mirrors .pill / .pill.green / .pill.amber / .pill.red / .pill.slate
 * from the Apār One mock: tinted background via color-mix at 16-18% opacity,
 * coloured text for the same hue. Rounded-full, small dot indicator.
 */
const TONE_CLASSES: Record<StatusTone, string> = {
  neutral:
    'bg-[color-mix(in_oklab,var(--apar-slate)_12%,transparent)] text-[color:var(--apar-slate)] border-transparent',
  success:
    'bg-[color-mix(in_oklab,var(--apar-green)_16%,transparent)] text-[color:var(--apar-green)] border-transparent',
  warning:
    'bg-[color-mix(in_oklab,var(--apar-amber)_16%,transparent)] text-[color:var(--apar-amber)] border-transparent',
  danger:
    'bg-[color-mix(in_oklab,var(--apar-red)_14%,transparent)] text-[color:var(--apar-red)] border-transparent',
  info: 'bg-[color-mix(in_oklab,var(--apar-slate)_16%,transparent)] text-[color:var(--apar-slate)] border-transparent',
  accent:
    'bg-[color-mix(in_oklab,var(--apar-umber)_14%,transparent)] text-[color:var(--apar-umber)] border-transparent',
};

const DOT_CLASSES: Record<StatusTone, string> = {
  neutral: 'bg-[color:var(--apar-slate)]',
  success: 'bg-[color:var(--apar-green)]',
  warning: 'bg-[color:var(--apar-amber)]',
  danger: 'bg-[color:var(--apar-red)]',
  info: 'bg-[color:var(--apar-slate)]',
  accent: 'bg-[color:var(--apar-umber)]',
};

type StatusBadgeProps = {
  label: string;
  tone?: StatusTone;
  dot?: boolean;
  className?: string;
};

export function StatusBadge({ label, tone = 'neutral', dot = true, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'inline-flex h-5 items-center gap-1.5 rounded-full px-2 py-0 text-[11px] font-medium',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {dot ? <span aria-hidden className={cn('size-1.5 rounded-full', DOT_CLASSES[tone])} /> : null}
      {label}
    </Badge>
  );
}
