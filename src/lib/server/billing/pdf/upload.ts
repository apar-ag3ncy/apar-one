import 'server-only';

import { db, type DbClient } from '@/lib/db/client';
import { documents } from '@/lib/db/schema';
import { AppError } from '@/lib/errors';
import { createAdminClient } from '@/lib/supabase/server';

/**
 * Upload invoice PDF bytes to Supabase Storage and create the matching
 * `documents` row. Returns the new document id, ready to be used as
 * `transactions.source_document_id` by the ledger post path.
 *
 * Bucket: `internal-docs` (CLAUDE rule #26: KYC-only goes to
 * `restricted-kyc`; everything else here). Visibility: `internal`.
 *
 * Idempotency: storage upload uses `upsert: true`, so re-sending the
 * same invoice overwrites the prior PDF bytes in place. The `documents`
 * row insert is NOT idempotent on its own; callers should pass an
 * existing `existingDocumentId` if they intend to refresh bytes for
 * an already-tracked invoice (the row is reused; we just rewrite the
 * stored file).
 */

export type UploadInvoicePdfArgs = {
  invoiceId: string;
  clientId: string;
  documentNumber: string;
  pdfBytes: Uint8Array;
  /** Pass the existing documents.id to refresh in place; omit to insert a new row. */
  existingDocumentId?: string;
  actorId: string;
};

export async function uploadInvoicePdf(
  args: UploadInvoicePdfArgs,
  client: DbClient = db,
): Promise<{
  documentId: string;
  bucket: 'internal-docs';
  storagePath: string;
  sizeBytes: number;
}> {
  const bucket = 'internal-docs' as const;
  const storagePath = `invoices/${args.invoiceId}.pdf`;

  const admin = createAdminClient();
  const { error: uploadErr } = await admin.storage.from(bucket).upload(storagePath, args.pdfBytes, {
    contentType: 'application/pdf',
    upsert: true,
  });
  if (uploadErr) {
    throw new AppError('internal', 'Failed to upload invoice PDF to Storage.', {
      cause: uploadErr,
      detail: { bucket, storagePath, invoice_id: args.invoiceId },
    });
  }

  const sizeBytes = args.pdfBytes.byteLength;
  const filename = `${args.documentNumber.replace(/[^\w.\-/]+/g, '_')}.pdf`;

  if (args.existingDocumentId) {
    await client
      .update(documents)
      .set({
        bucket,
        storagePath,
        sizeBytes,
        originalFilename: filename,
        mimeType: 'application/pdf',
        updatedBy: args.actorId,
      })
      .where(eqDocumentId(args.existingDocumentId));
    return { documentId: args.existingDocumentId, bucket, storagePath, sizeBytes };
  }

  const [row] = await client
    .insert(documents)
    .values({
      entityType: 'client',
      entityId: args.clientId,
      bucket,
      storagePath,
      visibility: 'internal',
      category: 'invoice',
      originalFilename: filename,
      mimeType: 'application/pdf',
      sizeBytes,
      createdBy: args.actorId,
      updatedBy: args.actorId,
    })
    .returning({ id: documents.id });
  if (!row) {
    throw new AppError('internal', 'documents.insert returned no row');
  }
  return { documentId: row.id, bucket, storagePath, sizeBytes };
}

// Small inline helper to avoid pulling drizzle's `eq` in here purely
// for the `existingDocumentId` branch.
import { eq } from 'drizzle-orm';
function eqDocumentId(id: string) {
  return eq(documents.id, id);
}
