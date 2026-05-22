import { index, jsonb, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { timestamps } from './_shared';

/**
 * Trigger-populated audit trail per CLAUDE.md rule #38. Rows are inserted by
 * the `log_activity()` Postgres trigger attached to critical tables (added
 * in a later migration alongside auth/RLS).
 *
 * Application code does NOT write to this table directly. It's read-only from
 * the app side: dashboard activity feeds, audit views, etc.
 */
export const activityLog = pgTable(
  'activity_log',
  {
    ...timestamps(),
    actorId: uuid(),
    entityType: text().notNull(),
    entityId: uuid().notNull(),
    action: text().notNull(), // 'insert' | 'update' | 'delete'
    changes: jsonb().notNull(),
  },
  (t) => [
    index().on(t.entityType, t.entityId, t.createdAt.desc()),
    index().on(t.actorId, t.createdAt.desc()),
  ],
);
