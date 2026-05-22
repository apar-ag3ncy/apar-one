import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'missing';

const COPY: Record<ConfidenceLevel, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  missing: 'Missing',
};

/**
 * Mirrors the Apār One pill colours: high=green, medium=amber, low=red, missing=slate.
 * Backgrounds use color-mix tints so they sit calmly on warm paper surfaces.
 */
const TONE: Record<ConfidenceLevel, string> = {
  high: 'bg-[color-mix(in_oklab,var(--apar-green)_16%,transparent)] text-[color:var(--apar-green)] border-transparent',
  medium:
    'bg-[color-mix(in_oklab,var(--apar-amber)_16%,transparent)] text-[color:var(--apar-amber)] border-transparent',
  low: 'bg-[color-mix(in_oklab,var(--apar-red)_14%,transparent)] text-[color:var(--apar-red)] border-transparent',
  missing:
    'bg-[color-mix(in_oklab,var(--apar-slate)_12%,transparent)] text-[color:var(--apar-slate)] border-transparent',
};

const DOT: Record<ConfidenceLevel, string> = {
  high: 'bg-[color:var(--apar-green)]',
  medium: 'bg-[color:var(--apar-amber)]',
  low: 'bg-[color:var(--apar-red)]',
  missing: 'bg-[color:var(--apar-slate)]',
};

export function ConfidenceBadge({
  level,
  className,
  showLabel = true,
}: {
  level: ConfidenceLevel;
  className?: string;
  showLabel?: boolean;
}) {
  return (
    <Badge
      variant="outline"
      aria-label={`Extraction confidence: ${COPY[level]}`}
      className={cn(
        'inline-flex h-5 items-center gap-1.5 rounded-full px-2 py-0 text-[11px] font-medium',
        TONE[level],
        className,
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-full', DOT[level])} />
      {showLabel ? COPY[level] : null}
    </Badge>
  );
}
