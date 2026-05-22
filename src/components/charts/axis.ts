import { formatINRCompact } from '@/components/shared/format-inr';

/**
 * Build a Recharts tickFormatter that compacts a numeric tick (treated as paise scaled by
 * `multiplier`) into an INR string with L/Cr suffixes.
 *
 * Use the same multiplier you pass to <MoneyTooltip>: 1 if the chart datum is already paise,
 * 100 if the datum is rupees-as-Number.
 */
export function makeMoneyTickFormatter(multiplier = 1): (value: number) => string {
  return (value: number) => formatINRCompact(BigInt(Math.round(value * multiplier)));
}
