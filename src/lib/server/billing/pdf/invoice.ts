import 'server-only';

import { AppError } from '@/lib/errors';

/**
 * Invoice PDF generation. **SKELETON ONLY** — actual rendering pending
 * dependency approval per CLAUDE.md ("Do not introduce new dependencies
 * without explicit approval. Ask first.").
 *
 * NEEDS DEP: pick one and surface in BILL-STATUS.md before wiring:
 *
 *   @react-pdf/renderer
 *     - Pros: declarative JSX components, well-supported in Next.js,
 *       streams a Node Buffer, tree-shakes fonts; popular for invoice/
 *       receipt rendering; ~250kB to the server bundle.
 *     - Cons: limited CSS subset; flex-only layout (no grid).
 *
 *   puppeteer-core + chromium
 *     - Pros: render arbitrary HTML/CSS to PDF — full styling power;
 *       reuses our existing Tailwind / shadcn components for previews.
 *     - Cons: requires Chromium binary; awkward on Vercel Hobby (needs
 *       @sparticuz/chromium); heavier cold-start.
 *
 *   pdfkit (or pdf-lib)
 *     - Pros: tiny, imperative, no JSX dep; pure JS.
 *     - Cons: tedious to build complex tables; no React parity.
 *
 * Once the choice lands, this module exports `renderInvoicePdf` which
 * takes an `InvoicePdfData` snapshot and returns a `Buffer` (or
 * `Uint8Array`). The Phase 2.5 follow-up commit will:
 *   1. install the dep,
 *   2. implement `renderInvoicePdf` against it,
 *   3. wire `uploadInvoicePdf` to push the bytes into Supabase Storage
 *      and create the matching `documents` row,
 *   4. teach `sendInvoice` (currently in invoice-transitions.ts) to
 *      call that path and then post to the ledger via the existing
 *      `client_invoice` posting template.
 *
 * Rule 46 fields the PDF must include (CBIC GST tax-invoice requirements):
 *   1.  Supplier name, address, GSTIN, contact details
 *   2.  Sequential invoice number (per FY); date of issue
 *   3.  Recipient name, address, GSTIN (if registered)
 *   4.  Place of supply (state code; mandatory for inter-state)
 *   5.  HSN / SAC code per line (4–8 digits per turnover bracket)
 *   6.  Description, qty, unit, rate, taxable value per line
 *   7.  Tax-rate breakdown: CGST + SGST OR IGST OR cess
 *   8.  Total tax + grand total (paise-precise)
 *   9.  Reverse-charge flag where applicable
 *   10. Signature / digital sign indicator
 *   11. Terms of payment + due date
 *   12. Razorpay payment-link QR (Phase 4 wires the URL/QR data)
 */

export type InvoicePdfData = {
  // Supplier / company
  supplier: {
    name: string;
    address: string;
    gstin: string | null;
    pan: string | null;
    stateCode: string; // 2-digit
    contactEmail: string | null;
    contactPhone: string | null;
    logoBucket: string | null; // e.g. 'public-docs'
    logoStoragePath: string | null;
  };

  // Recipient
  recipient: {
    name: string;
    addressLines: string[];
    gstin: string | null;
    stateCode: string | null;
    contactEmail: string | null;
  };

  // Invoice header
  documentNumber: string;
  documentDate: string; // YYYY-MM-DD
  dueDate: string | null; // YYYY-MM-DD
  placeOfSupply: string | null; // 2-digit state code
  isReverseCharge: boolean;

  // Lines (each with USER-ENTERED captured values)
  lines: Array<{
    lineNo: number;
    description: string;
    sacCode: string | null;
    unit: string | null;
    qty: number;
    ratePaise: bigint;
    capturedTaxableValuePaise: bigint;
    capturedTaxRateBps: number;
    capturedTaxAmountPaise: bigint;
  }>;

  // Captured tax split + totals (also USER-ENTERED)
  subtotalPaise: bigint;
  capturedTaxSplit: {
    cgstPaise: bigint;
    sgstPaise: bigint;
    igstPaise: bigint;
    cessPaise: bigint;
  };
  capturedTaxTotalPaise: bigint;
  capturedTotalPaise: bigint;

  // Optional payment-link section (Phase 4)
  paymentLink: {
    url: string;
    qrPngBytes: Uint8Array | null;
  } | null;

  // Terms + notes
  terms: string | null;
  notes: string | null;
};

/**
 * Render an invoice to PDF bytes.
 *
 * @throws AppError('billing.pdf_not_implemented') until the renderer dep is
 *         chosen and wired (Phase 2.5 follow-up).
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function renderInvoicePdf(data: InvoicePdfData): Promise<Uint8Array> {
  throw new AppError(
    'internal',
    'Invoice PDF rendering is not yet wired — pending dependency choice. See BILL-STATUS.md → NEEDS DEP: invoice PDF renderer.',
    {
      detail: {
        reason: 'billing.pdf_not_implemented',
        candidates: ['@react-pdf/renderer', 'puppeteer-core + chromium', 'pdfkit', 'pdf-lib'],
      },
    },
  );
}

/**
 * Helper to compose the on-page totals strip. Returns a row-shape
 * structure the renderer maps directly into table rows. Pure (no I/O)
 * so unit-testable now; the renderer just iterates and styles.
 */
export function totalsRowsFor(data: InvoicePdfData): Array<{ label: string; valuePaise: bigint }> {
  const rows: Array<{ label: string; valuePaise: bigint }> = [
    { label: 'Subtotal', valuePaise: data.subtotalPaise },
  ];
  const s = data.capturedTaxSplit;
  if (s.cgstPaise > 0n) rows.push({ label: 'CGST', valuePaise: s.cgstPaise });
  if (s.sgstPaise > 0n) rows.push({ label: 'SGST', valuePaise: s.sgstPaise });
  if (s.igstPaise > 0n) rows.push({ label: 'IGST', valuePaise: s.igstPaise });
  if (s.cessPaise > 0n) rows.push({ label: 'CESS', valuePaise: s.cessPaise });
  rows.push({ label: 'Total tax', valuePaise: data.capturedTaxTotalPaise });
  rows.push({ label: 'Grand total', valuePaise: data.capturedTotalPaise });
  return rows;
}
