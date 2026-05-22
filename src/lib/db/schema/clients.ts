import { index, pgEnum, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { auditColumns, timestamps } from './_shared';
import { users } from './users';

export const clientStatusEnum = pgEnum('client_status', ['prospect', 'active', 'inactive']);

export const clients = pgTable(
  'clients',
  {
    ...timestamps(),
    ...auditColumns(),
    name: text().notNull(),
    industry: text(),
    status: clientStatusEnum().notNull().default('active'),
    // FK enforced; SET NULL on user delete so a departed AM doesn't orphan the client.
    accountManagerId: uuid().references(() => users.id, { onDelete: 'set null' }),
    // GSTIN / PAN captured as entered. Format validated in src/lib/validators.ts
    // (added in a later session); no computation derived from these values.
    gstin: text(),
    pan: text(),
    notes: text(),
  },
  (t) => [index().on(t.status), index().on(t.accountManagerId), index().on(t.name)],
);
