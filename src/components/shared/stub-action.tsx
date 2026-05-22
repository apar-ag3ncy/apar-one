'use client';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

type StubActionProps = {
  children: React.ReactNode;
  variant?: 'default' | 'outline';
  size?: 'sm' | 'default';
  /** Tooltip body. Defaults to the standard Backend-pending hint. */
  hint?: string;
  className?: string;
};

const DEFAULT_HINT = 'Server action pending (Backend agent).';

/**
 * Disabled action button used wherever a server action is pending. Centralised so the day
 * Backend lands its actions, every consumer becomes a real `<Button onClick={action}>` via a
 * one-file swap. Uses shadcn's Tooltip instead of a native title= for better UX.
 */
export function StubAction({
  children,
  variant = 'default',
  size = 'sm',
  hint = DEFAULT_HINT,
  className,
}: StubActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* Disabled buttons don't fire pointer events, so wrap in a span so the trigger
            still receives focus/hover for the tooltip. */}
        <span tabIndex={0} className="inline-block">
          <Button
            size={size}
            variant={variant}
            disabled
            aria-disabled
            className={className}
            tabIndex={-1}
          >
            {children}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  );
}
