'use server';

import { eq } from 'drizzle-orm';
import { z } from 'zod';

import { db } from '@/lib/db/client';
import { invoices } from '@/lib/db/schema';
import { AppError } from '@/lib/errors';
import { logActivity } from '@/lib/activity';
import { logAudit } from '@/lib/audit';
import { requireCapability } from '@/lib/rbac';
import { getActorContext } from '@/lib/server/actor';
import { reverseTransaction } from '@/lib/server/ledger';

/**
 * Invoice state-transition actions.
 *
 *   sendInvoice(id)        — draft → sent. Marks sentAt. Per Phase 1 design,
 *     the LEDGER write happens here too (Dr 1200 / Cr 4100 / Cr 2120 via the
 *     existing client_invoice posting template). HOWEVER: the existing
 *     posting template requires a real `documents.id` for source_document_id
 *     (LEDGER-SPEC §1.2 + the source_document_required CHECK). Generating the
 *     invoice PDF lives in Phase 2.4; until that ships, sendInvoice flips the
 *     state and records sentAt + validation_flags but does NOT post to the
 *     ledger. The follow-up Phase 2.4 commit closes that loop. Razorpay link
 *     minting (Phase 4) and Resend email send (Phase 9) are also deferred.
 *
 *   voidInvoice(id, reason) — sent → void. If a posted ledger transaction
 *     exists, reverse it; otherwise just flip the state.
 *
 *   markInvoiceViewed(id)   — bumps viewed_at. Idempotent (only sets if NULL).
 */

const InvoiceIdSchema = z.string().uuid();

export type SendInvoiceResult = {
  id: string;
  state: 'sent';
  pendingLedger: boolean;
  pendingPdf: boolean;
  pendingGatewayLink: boolean;
  pendingEmail: boolean;
};

export async function sendInvoice(id: string): Promise<SendInvoiceResult> {
  const ctx = await getActorContext();
  requireCapability(ctx, 'send_invoice');
  const invoiceId = InvoiceIdSchema.parse(id);

  return db.transaction(async (tx) => {
    const [current] = await tx.select().from(invoices).where(eq(invoices.id, invoiceId)).limit(1);
    if (!current) throw new AppError('not_found', `invoice ${invoiceId} not found`);
    if (current.state !== 'draft') {
      throw new AppError(
        'validation',
        `invoice ${invoiceId} is ${current.state}; only drafts may be sent.`,
      );
    }
    if (!current.clientId) {
      throw new AppError('validation', `invoice ${invoiceId} has no client.`);
    }
    if (current.capturedTotalPaise <= 0n) {
      throw new AppError(
        'validation',
        'Invoice total must be > 0 to send. Add at least one priced line.',
      );
    }

    // TODO(phase-2.4): generate PDF, upload, set sourceDocumentId.
    // TODO(phase-4): mint Razorpay payment link via PaymentGateway interface.
    // TODO(phase-9): send via Resend; log to invoice_reminder_log on send/bounce.
    // Once those land, this method will additionally:
    //   1. uploadInvoicePdf(invoiceId) → documentId
    //   2. createDraftTransaction({ kind: 'client_invoice', input: { ... } })
    //   3. postTransaction(transactionId)
    //   4. gateway.mintPaymentLink({ invoiceId, amount: capturedTotalPaise })
    //   5. resend.emails.send({ to: client.primaryEmail, html, attachments: [pdf] })
    // Posting + gateway-link + email side-effects are tracked here as
    // pendingLedger / pendingGatewayLink / pendingEmail so the UI can show
    // an at-a-glance status.

    const now = new Date();

    await tx
      .update(invoices)
      .set({
        state: 'sent',
        sentAt: now,
        updatedBy: ctx.userId,
      })
      .where(eq(invoices.id, invoiceId));

    await logActivity(
      {
        entityType: 'client',
        entityId: current.clientId,
        actorId: ctx.userId,
        kind: 'invoice.sent',
        summary: `Invoice ${current.documentNumber} marked sent`,
        payload: {
          invoice_id: invoiceId,
          document_number: current.documentNumber,
          captured_total_paise: current.capturedTotalPaise.toString(),
          pending_ledger: true,
          pending_pdf: true,
        },
      },
      tx as unknown as typeof db,
    );

    await logAudit(
      {
        actorId: ctx.userId,
        entityType: 'invoice',
        entityId: invoiceId,
        action: 'update',
        changes: { state: { before: 'draft', after: 'sent' } },
      },
      tx as unknown as typeof db,
    );

    return {
      id: invoiceId,
      state: 'sent' as const,
      pendingLedger: true,
      pendingPdf: true,
      pendingGatewayLink: true,
      pendingEmail: true,
    };
  });
}

export type VoidInvoiceResult = {
  id: string;
  state: 'void';
  reversalTransactionId: string | null;
};

export async function voidInvoice(id: string, reason: string): Promise<VoidInvoiceResult> {
  const ctx = await getActorContext();
  requireCapability(ctx, 'void_invoice');
  const invoiceId = InvoiceIdSchema.parse(id);

  if (reason.trim().length < 10) {
    throw new AppError('validation', 'Void reason must be at least 10 characters.');
  }

  const [current] = await db.select().from(invoices).where(eq(invoices.id, invoiceId)).limit(1);
  if (!current) throw new AppError('not_found', `invoice ${invoiceId} not found`);
  if (current.state === 'void') {
    return { id: invoiceId, state: 'void', reversalTransactionId: null };
  }
  if (current.state === 'paid') {
    throw new AppError(
      'validation',
      `invoice ${invoiceId} is already paid; issue a credit note instead of voiding.`,
    );
  }

  // If a ledger txn was posted (post-Phase 2.4), reverse it FIRST. Outside the
  // invoice-update transaction because reverseTransaction has its own
  // tx-boundary discipline (audit + activity logs).
  let reversalTransactionId: string | null = null;
  if (current.postedTransactionId) {
    const result = await reverseTransaction(ctx, {
      transactionId: current.postedTransactionId,
      reason: `Invoice ${current.documentNumber} voided: ${reason}`,
    });
    reversalTransactionId = result.reversalTransactionId;
  }

  await db.transaction(async (tx) => {
    await tx
      .update(invoices)
      .set({
        state: 'void',
        notes: appendNote(current.notes, `[void] ${reason}`),
        updatedBy: ctx.userId,
      })
      .where(eq(invoices.id, invoiceId));

    if (current.clientId) {
      await logActivity(
        {
          entityType: 'client',
          entityId: current.clientId,
          actorId: ctx.userId,
          kind: 'invoice.voided',
          summary: `Invoice ${current.documentNumber} voided`,
          payload: {
            invoice_id: invoiceId,
            document_number: current.documentNumber,
            reason,
            reversal_transaction_id: reversalTransactionId,
          },
        },
        tx as unknown as typeof db,
      );
    }
    await logAudit(
      {
        actorId: ctx.userId,
        entityType: 'invoice',
        entityId: invoiceId,
        action: 'update',
        changes: { state: { before: current.state, after: 'void' }, reason },
      },
      tx as unknown as typeof db,
    );
  });

  return { id: invoiceId, state: 'void', reversalTransactionId };
}

function appendNote(existing: string | null, addition: string): string {
  if (!existing || existing.trim().length === 0) return addition;
  return `${existing}\n${addition}`;
}

/**
 * Idempotent — only writes the first time. Future click-tracking link
 * (Phase 9) calls this on first open.
 */
export async function markInvoiceViewed(id: string): Promise<void> {
  const ctx = await getActorContext();
  requireCapability(ctx, 'create_invoice');
  const invoiceId = InvoiceIdSchema.parse(id);

  const [current] = await db
    .select({ id: invoices.id, viewedAt: invoices.viewedAt, state: invoices.state })
    .from(invoices)
    .where(eq(invoices.id, invoiceId))
    .limit(1);
  if (!current) return; // silent for tracking-pixel use
  if (current.viewedAt !== null) return;
  if (current.state === 'draft') return; // drafts can't be "viewed" externally

  await db
    .update(invoices)
    .set({ viewedAt: new Date(), updatedBy: ctx.userId })
    .where(eq(invoices.id, invoiceId));
}
