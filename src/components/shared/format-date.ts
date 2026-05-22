import { format, isValid } from 'date-fns';

// TODO(backend): replace this module's exports with imports from `@/lib/date` once Backend
// ships the canonical helpers. Frontend-local copy until then so detail pages, list cells,
// and inputs render dates consistently.

/**
 * Long date display, IST-presented, e.g. "16 Nov 2025".
 * Returns `null` for null/undefined/invalid input — callers render their own em-dash.
 */
export function formatDateIST(value: Date | string | number | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (!isValid(date)) return null;
  return format(date, 'dd MMM yyyy');
}
