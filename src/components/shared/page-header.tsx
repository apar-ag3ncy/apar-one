import { cn } from '@/lib/utils';

type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  /** Optional small eyebrow above the title (e.g. "Finance · Q1 FY26"). */
  eyebrow?: React.ReactNode;
  className?: string;
};

/**
 * Page header — Khand display for the title, Inter for description.
 * The thin bottom rule mirrors the .main-header line in the Apār One mock.
 */
export function PageHeader({ title, description, actions, eyebrow, className }: PageHeaderProps) {
  return (
    <div
      className={cn(
        'border-border/70 mb-6 flex flex-col gap-3 border-b pb-5 md:flex-row md:items-end md:gap-6',
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        {eyebrow ? (
          <div className="text-primary mb-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase">
            {eyebrow}
          </div>
        ) : null}
        <h1 className="font-display text-foreground text-3xl leading-[1.05] font-semibold md:text-[34px]">
          {title}
        </h1>
        {description ? (
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
