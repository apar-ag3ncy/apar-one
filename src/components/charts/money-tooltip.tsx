'use client';

import { formatINR } from '@/components/shared/format-inr';

type TooltipPayloadItem = {
  dataKey?: string | number;
  name?: string | number;
  value?: number | string | bigint;
  color?: string;
};

export type MoneyTooltipProps = {
  active?: boolean;
  label?: string | number;
  payload?: TooltipPayloadItem[];
  /**
   * Multiplier applied to numeric values before formatting as paise.
   * Default 1 (values are already paise). Use 100 if data is rupees.
   */
  multiplier?: number;
};

function toPaise(value: number | string | bigint | undefined, multiplier: number): bigint | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'bigint') return value;
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return BigInt(Math.round(n * multiplier));
}

/**
 * Tooltip styled after the Apār One Recharts treatment: warm content surface,
 * subtle border, uppercase label, right-aligned tabular figures.
 */
export function MoneyTooltip({ active, label, payload, multiplier = 1 }: MoneyTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  // Recharts re-renders without "name" sometimes (Area shadow series). Filter those out.
  const items = payload.filter((p) => p.name !== undefined || p.dataKey !== undefined);
  if (items.length === 0) return null;

  return (
    <div className="bg-card text-card-foreground border-border min-w-[180px] rounded-lg border px-3 py-2.5 text-xs shadow-[0_8px_24px_-12px_rgba(20,8,4,0.22)]">
      {label !== undefined ? (
        <div className="text-muted-foreground mb-2 text-[10px] font-semibold tracking-[0.08em] uppercase">
          {String(label)}
        </div>
      ) : null}
      <ul className="space-y-1.5">
        {items.map((item, idx) => {
          const paise = toPaise(item.value, multiplier);
          return (
            <li key={idx} className="flex items-center gap-2">
              <span
                aria-hidden
                className="size-2.5 rounded-sm"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-foreground/80 truncate">
                {String(item.name ?? item.dataKey ?? '')}
              </span>
              <span className="ml-auto pl-3 font-medium tabular-nums">
                {paise === null ? '—' : formatINR(paise)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
