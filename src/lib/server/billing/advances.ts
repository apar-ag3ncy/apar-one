'use server';

import { eq } from 'drizzle-orm';
import { z } from 'zod';

import { logActivity } from '@/lib/activity';
import { logAudit } from '@/lib/audit';
import { fyStartForDate } from '@/lib/billing/fy';
import { db, type DbClient } from '@/lib/db/client';
import {
  clients,
  customerAdvances,
  entityAddresses,
  entityTaxIdentifiers,
  organizations,
  receiptVouchers,
  receipts,
} from '@/lib/db/schema';
import { AppError } from '@/lib/errors';
import { requireCapability } from '@/lib/rbac';
import { getActorContext } from '@/lib/server/actor';
import { createDraftTransaction, postTransaction } from '@/lib/server/ledger';

import { loadBillingSettings, nextDocumentNumber, withNumberingRetry } from './numbering';
import { renderReceiptVoucherPdf, type ReceiptVoucherPdfData } from './pdf/receipt-voucher';
import { uploadBillingPdf } from './pdf/upload';

/**
 * Customer-advance receipt flow. Phase 4.6.
 *
 *   recordCustomerAdvance(input)
 *     - Capability: receive_payment.
 *     - Creates (in one DB tx):
 *         a) receipts row     (the inbound payment)
 *         b) receipt_vouchers row (the Rule 50 voucher)
 *         c) customer_advances row (linking the two, balance = advance)
 *     - Generates + uploads the Rule 50 receipt-voucher PDF, sets
 *       receipt_vouchers.sourceDocumentId.
 *     - Posts a single ledger transaction via the extended
 *       client_advance_received template:
 *         Dr 1120 Bank sub:bank          advancePaise
 *           Cr 2180 Client Advances sub:client   advancePaise
 *         Dr 1252 Advance-Output-GST-Asset       advanceTaxPaise (if > 0)
 *           Cr 2120 GST Output Payable           advanceTaxPaise (if > 0)
 *     - Logs advance.received.
 *
 *   Adjustment (Phase 4.7) and refund (Phase 4.8) live in the next
 *   commit; both reference the customer_advances + receipt_vouchers
 *   rows created here.
 */

const RecordCustomerAdvanceInputSchema = z.object({
  clientId: z.string().uuid(),
  bankAccountId: z.string().uuid(),
  receiptDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Advance net amount (paise). Tax is on top of this. */
  advancePaise: z.bigint().positive(),
  /** Captured advance-stage GST. USER-ENTERED. 0n if no GST applies. */
  advanceTaxPaise: z.bigint().nonnegative().default(0n),
  advanceTaxRateBps: z.number().int().min(0).max(10000).default(1800),
  placeOfSupply: z
    .string()
    .trim()
    .nullish()
    .refine((v) => !v || /^[0-9]{2}$/.test(v), {
      message: 'placeOfSupply must be a 2-digit state code.',
    }),
  /** SAC code of the planned service the advance is against. */
  sacCode: z
    .string()
    .trim()
    .max(8)
    .nullish()
    .refine((v) => !v || /^[0-9]{4,8}$/.test(v), { message: 'SAC must be 4 to 8 digits.' }),
  /** Free-text description of the planned service (rendered on the voucher). */
  description: z.string().trim().max(2000).nullish(),
  method: z.enum(['bank_transfer', 'upi', 'cheque', 'card']).default('bank_transfer'),
  notes: z.string().trim().max(2000).nullish(),
});

export type RecordCustomerAdvanceInput = z.input<typeof RecordCustomerAdvanceInputSchema>;

export type RecordCustomerAdvanceResult = {
  advanceId: string;
  receiptId: string;
  receiptVoucherId: string;
  voucherNumber: string;
  receiptVoucherDocumentId: string;
  transactionId: string;
};

export async function recordCustomerAdvance(
  input: RecordCustomerAdvanceInput,
): Promise<RecordCustomerAdvanceResult> {
  const ctx = await getActorContext();
  requireCapability(ctx, 'receive_payment');

  const v = RecordCustomerAdvanceInputSchema.parse(input);
  const settings = await loadBillingSettings();
  const fyStart = fyStartForDate(v.receiptDate, settings.fyStartMonth);
  const grossPaise = v.advancePaise + v.advanceTaxPaise;

  // Step 1 — allocate numbers + insert receipt + receipt_voucher +
  // customer_advances rows, post the ledger. All inside one DB tx so
  // they succeed-or-fail together.
  const ids = await withNumberingRetry(async () =>
    db.transaction(async (tx) =>
      insertAdvanceCore(tx as unknown as DbClient, ctx, v, fyStart, grossPaise),
    ),
  );

  // Step 2 — generate the Rule 50 voucher PDF (snapshot now that the
  // numbers exist), upload, back-link to receipt_vouchers.sourceDocumentId.
  const pdfData = await assembleVoucherPdfData(ids.receiptVoucherId, v.placeOfSupply ?? null);
  const pdfBytes = await renderReceiptVoucherPdf(pdfData);
  const { documentId } = await uploadBillingPdf({
    ownerId: ids.receiptVoucherId,
    attachToEntity: { entityType: 'client', entityId: v.clientId },
    documentNumber: ids.voucherNumber,
    category: 'receipt_voucher',
    pdfBytes,
    actorId: ctx.userId,
  });
  await db
    .update(receiptVouchers)
    .set({ sourceDocumentId: documentId, updatedBy: ctx.userId })
    .where(eq(receiptVouchers.id, ids.receiptVoucherId));

  return {
    advanceId: ids.advanceId,
    receiptId: ids.receiptId,
    receiptVoucherId: ids.receiptVoucherId,
    voucherNumber: ids.voucherNumber,
    receiptVoucherDocumentId: documentId,
    transactionId: ids.transactionId,
  };
}

async function insertAdvanceCore(
  tx: DbClient,
  ctx: Awaited<ReturnType<typeof getActorContext>>,
  v: z.infer<typeof RecordCustomerAdvanceInputSchema>,
  fyStart: string,
  grossPaise: bigint,
): Promise<{
  advanceId: string;
  receiptId: string;
  receiptVoucherId: string;
  voucherNumber: string;
  transactionId: string;
}> {
  // Allocate receipt + voucher numbers under their own FY sequences.
  const { documentNumber: receiptNumber } = await nextDocumentNumber('receipt', fyStart, tx);
  const { documentNumber: voucherNumber } = await nextDocumentNumber(
    'receipt_voucher',
    fyStart,
    tx,
  );

  // a) receipts — total = gross (advance + tax) since that's what hit the bank.
  const [receiptRow] = await tx
    .insert(receipts)
    .values({
      receiptNumber,
      receiptDate: v.receiptDate,
      financialYearStart: fyStart,
      clientId: v.clientId,
      bankAccountId: v.bankAccountId,
      totalPaise: grossPaise,
      method: v.method,
      notes: v.notes ?? 'Customer advance (Rule 50 voucher generated).',
      validationFlags: [],
      createdBy: ctx.userId,
      updatedBy: ctx.userId,
    })
    .returning({ id: receipts.id });
  if (!receiptRow) throw new AppError('internal', 'receipts.insert returned no row');

  // b) receipt_vouchers — Rule 50.
  const [voucherRow] = await tx
    .insert(receiptVouchers)
    .values({
      voucherNumber,
      voucherDate: v.receiptDate,
      financialYearStart: fyStart,
      clientId: v.clientId,
      advancePaise: v.advancePaise,
      taxPaise: v.advanceTaxPaise,
      taxRateBps: v.advanceTaxRateBps,
      placeOfSupply: v.placeOfSupply ?? null,
      sacCode: v.sacCode ?? null,
      notes: v.description ?? v.notes ?? null,
      createdBy: ctx.userId,
      updatedBy: ctx.userId,
    })
    .returning({ id: receiptVouchers.id });
  if (!voucherRow) throw new AppError('internal', 'receipt_vouchers.insert returned no row');

  // c) customer_advances — links the receipt + voucher, balance = advance.
  const [advanceRow] = await tx
    .insert(customerAdvances)
    .values({
      clientId: v.clientId,
      originalReceiptId: receiptRow.id,
      receiptVoucherId: voucherRow.id,
      advancePaise: v.advancePaise,
      advanceTaxPaise: v.advanceTaxPaise,
      advanceTaxRateBps: v.advanceTaxRateBps,
      balancePaise: v.advancePaise,
      notes: v.notes ?? null,
      createdBy: ctx.userId,
      updatedBy: ctx.userId,
    })
    .returning({ id: customerAdvances.id });
  if (!advanceRow) throw new AppError('internal', 'customer_advances.insert returned no row');

  // d) post the ledger transaction via the extended template.
  const draft = await createDraftTransaction(
    ctx,
    {
      kind: 'client_advance_received',
      input: {
        clientId: v.clientId,
        bankAccountId: v.bankAccountId,
        amountPaise: v.advancePaise,
        advanceTaxPaise: v.advanceTaxPaise,
        externalRef: `advance:${voucherNumber}`,
        txnDate: v.receiptDate,
        notes: v.notes ?? null,
      },
    },
    tx as unknown as typeof db,
  );
  await postTransaction(
    ctx,
    { transactionId: draft.transactionId, acknowledgedFlags: [] },
    tx as unknown as typeof db,
  );

  // Back-link the txn on receipts.
  await tx
    .update(receipts)
    .set({ postedTransactionId: draft.transactionId, updatedBy: ctx.userId })
    .where(eq(receipts.id, receiptRow.id));

  await logActivity(
    {
      entityType: 'client',
      entityId: v.clientId,
      actorId: ctx.userId,
      kind: 'advance.received',
      summary: `Advance ${voucherNumber} for ₹${v.advancePaise.toString()} paise (+ ₹${v.advanceTaxPaise.toString()} GST)`,
      payload: {
        advance_id: advanceRow.id,
        receipt_id: receiptRow.id,
        receipt_voucher_id: voucherRow.id,
        voucher_number: voucherNumber,
        receipt_number: receiptNumber,
        advance_paise: v.advancePaise.toString(),
        advance_tax_paise: v.advanceTaxPaise.toString(),
        posted_transaction_id: draft.transactionId,
      },
    },
    tx as unknown as typeof db,
  );

  await logAudit(
    {
      actorId: ctx.userId,
      entityType: 'customer_advance',
      entityId: advanceRow.id,
      action: 'insert',
      changes: {
        voucher_number: voucherNumber,
        advance_paise: v.advancePaise.toString(),
        advance_tax_paise: v.advanceTaxPaise.toString(),
      },
    },
    tx as unknown as typeof db,
  );

  return {
    advanceId: advanceRow.id,
    receiptId: receiptRow.id,
    receiptVoucherId: voucherRow.id,
    voucherNumber,
    transactionId: draft.transactionId,
  };
}

/* -------------------------------------------------------------------------- */
/* PDF data assembly — exported for reuse by 4.7/4.8                          */
/* -------------------------------------------------------------------------- */

export async function assembleVoucherPdfData(
  receiptVoucherId: string,
  placeOfSupplyOverride: string | null = null,
  client: DbClient = db,
): Promise<ReceiptVoucherPdfData> {
  const [voucher] = await client
    .select()
    .from(receiptVouchers)
    .where(eq(receiptVouchers.id, receiptVoucherId))
    .limit(1);
  if (!voucher) {
    throw new AppError('not_found', `receipt_voucher ${receiptVoucherId} not found`);
  }

  const [supplierOrg] = await client.select().from(organizations).limit(1);
  if (!supplierOrg) {
    throw new AppError(
      'internal',
      "organizations table empty; seed Apār's organization row before rendering vouchers.",
    );
  }

  const [recipient] = await client
    .select()
    .from(clients)
    .where(eq(clients.id, voucher.clientId))
    .limit(1);
  if (!recipient) throw new AppError('not_found', `client ${voucher.clientId} not found`);

  const recipientAddresses = await client
    .select()
    .from(entityAddresses)
    .where(eq(entityAddresses.entityId, voucher.clientId));
  const recipientAddress =
    recipientAddresses.find((a) => a.entityType === 'client' && a.kind === 'registered') ??
    recipientAddresses.find((a) => a.entityType === 'client') ??
    null;

  const recipientTaxIds = await client
    .select()
    .from(entityTaxIdentifiers)
    .where(eq(entityTaxIdentifiers.entityId, voucher.clientId))
    .limit(5);
  const recipientGstin =
    recipientTaxIds.find((t) => t.entityType === 'client' && t.kind === 'gstin')?.maskedValue ??
    null;

  const supplierStateCode =
    supplierOrg.gstin && supplierOrg.gstin.length >= 2 ? supplierOrg.gstin.slice(0, 2) : '27';
  const pos = placeOfSupplyOverride ?? voucher.placeOfSupply ?? null;
  const isIntraState =
    !!pos &&
    (pos === supplierStateCode ||
      // accept 2-letter state-abbrev match for legacy address rows
      (recipientAddress?.stateCode === pos && supplierStateCode === pos));

  return {
    supplier: {
      name: supplierOrg.displayName ?? supplierOrg.legalName,
      address: supplierOrg.registeredAddress ?? '',
      gstin: supplierOrg.gstin ?? null,
      pan: supplierOrg.pan ?? null,
      stateCode: supplierStateCode,
    },
    recipient: {
      name: recipient.name,
      addressLines: recipientAddress
        ? [
            recipientAddress.line1,
            recipientAddress.line2 ?? '',
            [recipientAddress.city, recipientAddress.stateCode, recipientAddress.postalCode]
              .filter(Boolean)
              .join(', '),
          ].filter((s) => s && s.length > 0)
        : [],
      gstin: recipientGstin,
      stateCode: recipientAddress?.stateCode ?? null,
    },
    voucherNumber: voucher.voucherNumber,
    voucherDate: voucher.voucherDate,
    placeOfSupply: pos,
    sacCode: voucher.sacCode,
    description: voucher.notes,
    advancePaise: voucher.advancePaise,
    taxPaise: voucher.taxPaise,
    taxRateBps: voucher.taxRateBps,
    isIntraState,
    isReverseCharge: false,
    notes: voucher.notes,
  };
}

/* -------------------------------------------------------------------------- */
/* Read helpers                                                               */
/* -------------------------------------------------------------------------- */

export async function getCustomerAdvance(
  id: string,
): Promise<typeof customerAdvances.$inferSelect | null> {
  const ctx = await getActorContext();
  requireCapability(ctx, 'receive_payment');
  const parsedId = z.string().uuid().parse(id);
  const [row] = await db
    .select()
    .from(customerAdvances)
    .where(eq(customerAdvances.id, parsedId))
    .limit(1);
  return row ?? null;
}

export async function listCustomerAdvances(filters?: {
  clientId?: string;
  withBalance?: boolean;
}): Promise<Array<typeof customerAdvances.$inferSelect>> {
  const ctx = await getActorContext();
  requireCapability(ctx, 'receive_payment');
  const conds = [];
  if (filters?.clientId) conds.push(eq(customerAdvances.clientId, filters.clientId));
  // SQL-side `balance_paise > 0` would be tighter; the trigger keeps it in sync.
  const rows = await db
    .select()
    .from(customerAdvances)
    .where(conds.length > 0 ? conds[0] : undefined);
  return filters?.withBalance ? rows.filter((r) => r.balancePaise > 0n) : rows;
}
