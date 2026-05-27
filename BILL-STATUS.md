# BILL-STATUS — Billing Backend agent notes

## Phase 1 — schema + seeds

### Done in this commit (Phase 1.1 of 6)

- 20 schema files under `src/lib/db/schema/` (one — `service_items.ts` —
  pre-existed as untracked working-tree work; honored its shape rather
  than overwriting it).
- `drizzle/0019_billing_phase1.sql` — enums, tables (FK order), indexes,
  CHECK constraints, allocation-sum triggers (payment + advance),
  advance-balance refresh trigger, posted-document immutability +
  no-delete triggers for invoices / credit_notes / bills / receipt
  vouchers / refund vouchers, RLS baseline (service-role-all).
- `src/lib/db/schema/index.ts` — billing module re-exports.
- `src/types/db.ts` — billing model + enum re-exports for the
  Dashboard / OS agents to consume.
- `drizzle/meta/_journal.json` — appended `0019_billing_phase1` entry.

### Not done in this commit (subsequent Phase 1 commits)

- **1.2** seed `tds_reference_sections` rows (192 / 194C / 194J /
  194I-b / 194I-p / 194H / 194Q, all effective 2025-04-01).
- **1.3** seed `service_items` with common SAC catalog (998311,
  998313, 998361, 998363, 998391, 998399).
- **1.4** extend `validation_rules` seeds: `gst_split_mismatch`,
  `hsn_digit_count_vs_turnover`, `tds_threshold_crossed`,
  `credit_note_outside_window`, `advance_tax_default_rate`,
  `place_of_supply_vs_supplier_state` (all warn, enabled).
- **1.5** extend `lib/rbac.ts` CAPABILITIES + DEFAULT_GRANTS + seed
  `role_capabilities` rows.
- Add **1252 Advance-Output-GST-Asset** (asset, non-control) +
  **6600 Bank Charges** (expense, non-control) to the chart of
  accounts — required by Phase 4 advance + Razorpay postings.
  (Brief explicitly flagged 1252; verified during anchor read that
  6600 is also missing from `0007_ledger.sql:94-126`.)

## Deviations from the agent brief

| Item | Brief | Actual | Reason |
|---|---|---|---|
| Repo path | `~/apar-one-billing-backend` | `E:\Code\Apar Backend Analytics\apar-dashboard\` | Inner repo of a nested layout; outer holds docs. |
| Package manager | pnpm | npm | Matches existing `package.json` + lock file. |
| Schema path | `db/schema/**` | `src/lib/db/schema/**` | Existing convention. |
| Migration path | `db/migrations/**` | `drizzle/**` | Existing Drizzle convention. |
| Pre-commit | `pnpm typecheck && pnpm lint && pnpm test && pnpm db:check` | `npm run check` (typecheck + lint + format:check + test + db:check + check:money) | The repo's full gate. `format:check` has 360+ pre-existing failures on unrelated files; new billing files format clean. |
| `types/db.ts` | "regenerate" | extend (it's a curated re-export, not auto-generated) | The file ships type names per-table, not a generated dump. |
| Branch | `agent/billing-backend` | `agent/billing-backend` (newly created off `main`) | Brief's branch didn't exist. Created it. See "Branch state" below. |
| `service_items` shape | text `default_income_account_code`, `default_tax_rate_bps`, no unit | FK `default_income_account_id`, `default_gst_rate_bps`, `default_unit`, `default_tds_section` | Pre-existing draft in the working tree was honored — it's better aligned with the codebase. The Phase 1.3 seeder uses `default_gst_rate_bps = 1800`. |

## Branch state — IMPORTANT for the user

The inner repo `apar-dashboard/` has an unusual VCS pattern:

- `main` has only the `d383d13 Initial commit: Apār One desktop OS demo`
  commit — 163 tracked files.
- Branches `agent/backend`, `agent/billing-dashboard` are at the same
  initial state + 3 docs-only commits (`audit: backend gap audit v1/v2/v3`).
- All real foundation code (18 migrations 0001-0018, the polymorphic
  entity subgraph, the ledger module, server actions, components) lives
  **uncommitted in the working tree** of `agent/billing-dashboard`.
  The OUTER repo (`E:\Code\Apar Backend Analytics`) does periodic
  snapshot-commits of `apar-dashboard/` as a whole (`Sync latest
  changes…` etc.) and is the canonical history.

**What I did:**

1. Created `agent/billing-backend` from `main`.
2. Stashed the dashboard agent's WIP as `stash@{0}` BEFORE switching
   branches: `"dashboard-agent WIP + billing-backend Phase 1 schema
   (preserved by billing-backend agent during branch swap)"`.
   The pre-existing `stash@{1}` (`wip: dashboard page.tsx (frontend
   territory; not mine)`) is untouched.
3. After branching, re-applied stash@{0} to restore the buildable
   working tree, then committed ONLY the 24 billing-specific paths
   explicitly. The other ~80 dashboard-WIP modifications and ~370
   foundation/dashboard-untracked files remain in the working tree
   (and in stash@{0}).
4. Did NOT drop the stash — dashboard's WIP is recoverable from it.

**Implications for the user:**

- This branch's HEAD diff vs `main` includes contributions to three
  shared files (`drizzle/meta/_journal.json`,
  `src/lib/db/schema/index.ts`, `src/types/db.ts`) that pulled in
  dashboard's foundation additions alongside my billing additions —
  unavoidable because those files are shared and need both for the
  codebase to function.
- The branch is NOT independently buildable. A fresh `git clone` +
  `git checkout agent/billing-backend` would fail typecheck because
  the imports in my billing schemas reference `clients`,
  `transactions`, `documents`, `vendors`, etc. — none of which exist
  at this branch's HEAD. The branch is buildable only when overlaid
  on the same foundation working-tree state the user already has.
- Continue treating the outer repo as canonical history; commits on
  the inner repo's agent branches are advisory.

## Stop-and-asks / open items

None blocking yet. Will surface when reaching:

- **Phase 4.2** (Razorpay) — needs `RAZORPAY_KEY_ID`,
  `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` env vars and the
  `razorpay` npm dep (`NEEDS DEP:` will be surfaced in the relevant
  commit).
- **Phase 4.6** (advance receipt postings) — needs 1252 +
  Advance-Output-GST-Asset chart entry (planned as next commit per
  user-confirmed plan).
- **Phase 8.1** (GSTR-1 export) — `TODO(human): verify schema against
  latest CBIC Phase-3 notification before filing` will be embedded in
  the export code. Recommend CA review.
- **Phase 2.4** (PDF generation) — need to choose between
  `@react-pdf/renderer` and `puppeteer-core`. Will surface a
  `NEEDS DEP:` notice with both options when reached.

## File territory (per brief)

I write:
- `src/lib/db/schema/{billing tables listed above}.ts`
- `drizzle/0019_*.sql` and successor billing migrations
- `src/lib/server/billing/**` (Phase 2+)
- `src/lib/server/payments/**` (Phase 4+)
- `src/app/api/webhooks/razorpay/**` (Phase 4.4)
- `src/app/api/cron/billing-reminders/**` (Phase 9)
- `src/lib/server/exports/**` (Phase 8)
- `src/lib/server/billing/pdf/**` (Phase 2.4+)
- `src/types/db.ts` (additive; billing entries only)
- `BILL-STATUS.md` (this file)

I read but do not edit:
- `components/`, `app/(dashboard)/billing/`, `app/os/billing/`,
  `lib/os/`, `CLAUDE.md`, `LEDGER-SPEC.md`, `SPEC-AMENDMENT-001.md`,
  `docs/tasks/`.
