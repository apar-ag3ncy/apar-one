'use client';

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { makeMoneyTickFormatter } from './axis';
import { MoneyTooltip } from './money-tooltip';

export type MoneyLineSeries = {
  dataKey: string;
  name: string;
  color?: string;
};

type Props<TDatum> = {
  data: readonly TDatum[];
  xKey: keyof TDatum & string;
  series: readonly MoneyLineSeries[];
  /** Pass 100 if the data is rupees (number) rather than paise. Default 1. */
  multiplier?: number;
};

/**
 * Recharts line chart with a soft gradient fill under the primary series.
 * The fill mirrors the Apār One ReportDetail AreaChart treatment.
 */
export function MoneyLineChart<TDatum extends Record<string, unknown>>({
  data,
  xKey,
  series,
  multiplier = 1,
}: Props<TDatum>) {
  const primary = series[0];
  const primaryColor = primary?.color ?? 'var(--chart-1)';

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data as TDatum[]} margin={{ top: 12, right: 12, bottom: 0, left: 4 }}>
        <defs>
          <linearGradient id="money-line-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity={0.32} />
            <stop offset="100%" stopColor={primaryColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          vertical={false}
          stroke="color-mix(in oklab, var(--border) 90%, transparent)"
          strokeDasharray="3 3"
        />
        <XAxis
          dataKey={xKey as string}
          tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickMargin={8}
        />
        <YAxis
          tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={makeMoneyTickFormatter(multiplier)}
          width={64}
        />
        <Tooltip
          cursor={{ stroke: 'var(--muted-foreground)', strokeDasharray: '3 3', opacity: 0.5 }}
          content={<MoneyTooltip multiplier={multiplier} />}
        />
        {primary ? (
          <Area
            type="monotone"
            dataKey={primary.dataKey}
            stroke="transparent"
            fill="url(#money-line-fill)"
            isAnimationActive={false}
            activeDot={false}
            legendType="none"
          />
        ) : null}
        {series.map((s, idx) => (
          <Line
            key={s.dataKey}
            type="monotone"
            dataKey={s.dataKey}
            name={s.name}
            stroke={s.color ?? `var(--chart-${(idx % 5) + 1})`}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
        ))}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
