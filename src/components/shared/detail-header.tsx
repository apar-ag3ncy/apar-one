import Link from 'next/link';
import { ArrowLeftIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type DetailHeaderProps = {
  /** Back-button destination, e.g. "/clients". */
  backHref: string;
  /** Back-button label, e.g. "All clients". */
  backLabel: string;
  /** Small line above the title — e.g. a project code. */
  eyebrow?: React.ReactNode;
  title: string;
  /** Status pill rendered to the right of the title. */
  status?: React.ReactNode;
  /** Single-line summary below the title, e.g. "Industry · City · AM Name". */
  subtitle?: React.ReactNode;
  /** Right-side action buttons (StubAction or real ones). */
  actions?: React.ReactNode;
  className?: string;
};

export function DetailHeader({
  backHref,
  backLabel,
  eyebrow,
  title,
  status,
  subtitle,
  actions,
  className,
}: DetailHeaderProps) {
  return (
    <>
      <div className="mb-3">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground hover:bg-muted -ml-2 h-7 cursor-pointer gap-1.5 px-2 text-xs"
        >
          <Link href={backHref}>
            <ArrowLeftIcon className="size-3.5" aria-hidden />
            {backLabel}
          </Link>
        </Button>
      </div>
      <div
        className={cn(
          'border-border/70 mb-6 flex flex-col gap-3 border-b pb-6 md:flex-row md:items-start md:justify-between md:gap-6',
          className,
        )}
      >
        <div className="min-w-0 space-y-2">
          {eyebrow ? (
            <div className="text-muted-foreground font-mono text-[11px] tracking-wide uppercase">
              {eyebrow}
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-foreground text-3xl leading-[1.05] font-semibold md:text-[34px]">
              {title}
            </h1>
            {status}
          </div>
          {subtitle ? (
            <p className="text-muted-foreground text-sm leading-relaxed">{subtitle}</p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
    </>
  );
}
