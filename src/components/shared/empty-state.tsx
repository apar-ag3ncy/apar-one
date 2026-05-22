import { type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'border-border bg-secondary/40 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-16 text-center',
        className,
      )}
    >
      {Icon ? (
        <div
          aria-hidden
          className="bg-primary/10 text-primary ring-primary/20 mb-5 flex size-14 items-center justify-center rounded-full ring-1"
        >
          <Icon className="size-6" />
        </div>
      ) : null}
      <h2 className="font-display text-foreground text-xl font-semibold tracking-tight">
        {title}
      </h2>
      {description ? (
        <p className="text-muted-foreground mt-2 max-w-md text-[13px] leading-relaxed">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
