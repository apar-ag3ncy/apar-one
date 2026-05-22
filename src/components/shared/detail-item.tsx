import { cn } from '@/lib/utils';

type DetailItemProps = {
  label: string;
  value: React.ReactNode;
  /** When true, renders the value in a monospaced font (GSTIN, PAN, codes). */
  mono?: boolean;
  /** Shown when value is null/undefined. Default: muted em-dash. */
  emptyFallback?: React.ReactNode;
  className?: string;
};

const DEFAULT_EMPTY = <span className="text-muted-foreground/60">—</span>;

export function DetailItem({
  label,
  value,
  mono,
  emptyFallback = DEFAULT_EMPTY,
  className,
}: DetailItemProps) {
  const display = value === null || value === undefined ? emptyFallback : value;
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <dt className="text-muted-foreground text-[10px] font-semibold tracking-[0.08em] uppercase">
        {label}
      </dt>
      <dd
        className={cn(
          'text-foreground text-[13px] leading-snug',
          mono && 'font-mono text-[12px] tracking-tight',
        )}
      >
        {display}
      </dd>
    </div>
  );
}
