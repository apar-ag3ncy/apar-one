import type { Row, SortingFn } from '@tanstack/react-table';

function compareBigint(a: bigint, b: bigint): number {
  if (a === b) return 0;
  return a > b ? 1 : -1;
}

function compareNullableDate(a: Date | null | undefined, b: Date | null | undefined): number {
  const av = a?.getTime() ?? Number.NEGATIVE_INFINITY;
  const bv = b?.getTime() ?? Number.NEGATIVE_INFINITY;
  return av - bv;
}

/**
 * Sort by a bigint field accessed via a callback. Use as `sortingFn` on a column whose
 * underlying value is bigint (paise amounts, counters that don't fit in Number, etc).
 */
export function bigintSortingFn<TData>(accessor: (row: TData) => bigint): SortingFn<TData> {
  return (a: Row<TData>, b: Row<TData>) =>
    compareBigint(accessor(a.original), accessor(b.original));
}

/**
 * Sort by a `Date | null | undefined` field. Nulls sort first (oldest) when ascending —
 * the convention we use for "no activity yet" rows.
 */
export function nullableDateSortingFn<TData>(
  accessor: (row: TData) => Date | null | undefined,
): SortingFn<TData> {
  return (a: Row<TData>, b: Row<TData>) =>
    compareNullableDate(accessor(a.original), accessor(b.original));
}
