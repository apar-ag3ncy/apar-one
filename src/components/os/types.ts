// Domain types for the Apār One desktop demo.
// Demo-grade — the production dashboard has its own typed models elsewhere.

import type { IconName } from './icons';

export type AppId =
  | 'clients'
  | 'vendors'
  | 'projects'
  | 'employees'
  | 'inbox'
  | 'ledger'
  | 'reports'
  | 'settings'
  | 'admin';

export type AppDef = {
  id: AppId;
  name: string;
  icon: IconName;
  size: { w: number; h: number };
  accent: string;
};

export type Client = {
  id: string;
  name: string;
  industry: string;
  manager: string;
  status: string;
  activity: string;
  logo: string;
  tone: string;
};

export type Vendor = {
  id: string;
  name: string;
  cat: string;
  outstanding: number;
  last: string;
  /** Capture-only metadata — never used for tax computation. */
  gstin?: string;
  pan?: string;
  email?: string;
  phone?: string;
  address?: string;
  /** Net payment terms in days (e.g. 30, 45). Captured from the agreement. */
  paymentTermsDays?: number;
  notes?: string;
  /** ISO date string the vendor was added. */
  createdAt?: string;
};

export type VendorInvoiceStatus = 'Draft' | 'Pending' | 'Approved' | 'Paid';

export type VendorInvoice = {
  id: string;
  vendorId: string;
  /** Invoice number captured from the document. */
  number: string;
  /** ISO date (DD MMM YY shown on screen). */
  date: string;
  /** Amounts captured from the document, stored in rupees for the demo. */
  subtotal: number;
  gst: number;
  tds: number;
  total: number;
  status: VendorInvoiceStatus;
  /** Optional reference to an uploaded file (data URL or name). */
  fileName?: string;
  notes?: string;
  createdAt: string;
};

export type VendorDocumentKind =
  | 'Agreement'
  | 'MSA'
  | 'NDA'
  | 'PO'
  | 'KYC'
  | 'GST Certificate'
  | 'Bank Details'
  | 'Other';

export type VendorDocument = {
  id: string;
  vendorId: string;
  kind: VendorDocumentKind;
  title: string;
  fileName: string;
  /** ISO date string. */
  uploadedAt: string;
  /** Optional contract end date (for agreements). */
  expiresOn?: string;
  notes?: string;
};

export type Project = {
  code: string;
  name: string;
  client: string;
  lead: string;
  col: 'Proposed' | 'Active' | 'Review' | 'Completed';
  fee: number;
};

export type Employee = {
  id: string;
  name: string;
  role: string;
  dept: string;
  tone: string;
};

export type InboxDoc = {
  id: string;
  file: string;
  type: string;
  conf: 'green' | 'amber' | 'red';
  by: string;
  ago: string;
};

export type LedgerTx = {
  date: string;
  type: string;
  party: string;
  amount: number;
  status: string;
  dir: 'in' | 'out';
};

export type Report = {
  id: string;
  label: string;
  value: string;
  trend: string;
  spark: number[];
  color: string;
};

export type DetailKind = 'client' | 'report' | 'vendor';

export type WindowState = {
  id: string;
  app: AppId;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  isMinimized: boolean;
  isMaximized: boolean;
  opening: boolean;
  preX?: number;
  preY?: number;
  preW?: number;
  preH?: number;
  detailKind: DetailKind | null;
  // detailData is heterogeneous; keep loose for the demo.
  detailData: Client | Report | Vendor | null;
};

export type DockBounds = Record<string, { x: number; y: number }>;

export type CmdAction = {
  icon: IconName;
  label: string;
  hint?: string;
  run: () => void;
};
