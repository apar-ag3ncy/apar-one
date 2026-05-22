// Fake data for Apār One demo. Mirrors data.jsx from the design bundle.

import type {
  AppDef,
  Client,
  Employee,
  InboxDoc,
  LedgerTx,
  Project,
  Report,
  Vendor,
} from './types';

export const APPS: readonly AppDef[] = [
  { id: 'clients', name: 'Clients', icon: 'building', size: { w: 880, h: 580 }, accent: '#E63A1F' },
  { id: 'vendors', name: 'Vendors', icon: 'truck', size: { w: 880, h: 560 }, accent: '#C46A28' },
  { id: 'projects', name: 'Projects', icon: 'folder', size: { w: 1080, h: 620 }, accent: '#7A4E2D' },
  { id: 'employees', name: 'Employees', icon: 'users', size: { w: 880, h: 560 }, accent: '#9B3826' },
  { id: 'inbox', name: 'Inbox', icon: 'inbox', size: { w: 820, h: 560 }, accent: '#B5391E' },
  { id: 'ledger', name: 'Ledger', icon: 'book', size: { w: 920, h: 580 }, accent: '#5B6677' },
  { id: 'reports', name: 'Reports', icon: 'chart', size: { w: 1000, h: 620 }, accent: '#2E8F5A' },
  { id: 'settings', name: 'Settings', icon: 'settings', size: { w: 780, h: 540 }, accent: '#1A1411' },
  // Admin Console — super-admin-only. OsRoot filters this out of the dock and
  // command palette for everyone else; `can(user, 'admin', 'view')` rejects too.
  { id: 'admin', name: 'Admin', icon: 'shield', size: { w: 980, h: 620 }, accent: '#E63A1F' },
] as const;

export const CLIENTS: readonly Client[] = [
  { id: 'c1', name: 'Tanishq Mumbai', industry: 'Jewellery & Lifestyle', manager: 'Ananya Iyer', status: 'Active', activity: '2h ago', logo: 'TM', tone: '#B5391E' },
  { id: 'c2', name: 'Lodha Group', industry: 'Real Estate', manager: 'Rohan Mehta', status: 'Active', activity: '4h ago', logo: 'L', tone: '#5B6677' },
  { id: 'c3', name: 'Tribhovandas Bhimji Zaveri', industry: 'Jewellery', manager: 'Ananya Iyer', status: 'Review', activity: '1d ago', logo: 'TBZ', tone: '#7A4E2D' },
  { id: 'c4', name: 'Marico', industry: 'FMCG', manager: 'Sahil Khurana', status: 'Active', activity: '3d ago', logo: 'M', tone: '#2E8F5A' },
  { id: 'c5', name: 'Nykaa', industry: 'Beauty & Retail', manager: 'Priya Shetty', status: 'Pitch', activity: '5h ago', logo: 'N', tone: '#C46A28' },
  { id: 'c6', name: 'Bombay Shaving Company', industry: 'D2C Grooming', manager: 'Sahil Khurana', status: 'Active', activity: '6h ago', logo: 'BSC', tone: '#1A1411' },
  { id: 'c7', name: 'Tata Cliq Luxury', industry: 'E-commerce', manager: 'Priya Shetty', status: 'Onboarding', activity: '8h ago', logo: 'TC', tone: '#D08A1E' },
  { id: 'c8', name: 'Asian Paints — Royale', industry: 'Paints', manager: 'Rohan Mehta', status: 'Paused', activity: '2w ago', logo: 'AP', tone: '#9B3826' },
];

export const VENDORS: readonly Vendor[] = [
  { id: 'v1', name: 'Sundara Lights', cat: 'Photographer', outstanding: 184500, last: '12 May 26' },
  { id: 'v2', name: 'Bombay Print House', cat: 'Printer', outstanding: 0, last: '28 Apr 26' },
  { id: 'v3', name: 'Cinemavault', cat: 'Production', outstanding: 642000, last: '14 May 26' },
  { id: 'v4', name: 'Adobe India', cat: 'Software', outstanding: 89999, last: '01 May 26' },
  { id: 'v5', name: 'Rangoli Studios', cat: 'Illustration', outstanding: 65000, last: '09 May 26' },
  { id: 'v6', name: 'Worli Couriers', cat: 'Logistics', outstanding: 12400, last: '18 May 26' },
  { id: 'v7', name: 'Saanvi Voiceovers', cat: 'Talent', outstanding: 0, last: '02 May 26' },
  { id: 'v8', name: 'Pixel & Brush', cat: 'Animation', outstanding: 380000, last: '11 May 26' },
  { id: 'v9', name: 'Mira Translation Co.', cat: 'Localisation', outstanding: 28000, last: '06 May 26' },
  { id: 'v10', name: 'Bandra Studios', cat: 'Photographer', outstanding: 145000, last: '15 May 26' },
];

export const PROJECTS: readonly Project[] = [
  { code: 'APR-26-014', name: 'Tanishq Diwali Campaign', client: 'Tanishq Mumbai', lead: 'AI', col: 'Active', fee: 4800000 },
  { code: 'APR-26-021', name: 'Lodha Belmondo Brand Refresh', client: 'Lodha Group', lead: 'RM', col: 'Active', fee: 6200000 },
  { code: 'APR-26-018', name: 'TBZ Heritage Collection Launch', client: 'TBZ', lead: 'AI', col: 'Review', fee: 2100000 },
  { code: 'APR-26-007', name: 'Marico Saffola Reels Campaign', client: 'Marico', lead: 'SK', col: 'Active', fee: 1850000 },
  { code: 'APR-26-022', name: 'Nykaa Beauty Awards 2026', client: 'Nykaa', lead: 'PS', col: 'Proposed', fee: 3500000 },
  { code: 'APR-26-005', name: 'BSC Razor Launch — Phase II', client: 'BSC', lead: 'SK', col: 'Completed', fee: 980000 },
  { code: 'APR-26-026', name: 'Tata Cliq Luxe Onboarding', client: 'Tata Cliq', lead: 'PS', col: 'Proposed', fee: 1100000 },
  { code: 'APR-25-099', name: 'Asian Paints Royale Festive', client: 'Asian Paints', lead: 'RM', col: 'Completed', fee: 5400000 },
  { code: 'APR-26-019', name: 'TBZ Polki Shoot — Mehrangarh', client: 'TBZ', lead: 'AI', col: 'Review', fee: 720000 },
  { code: 'APR-26-024', name: 'Tanishq Mia Spring Collection', client: 'Tanishq Mumbai', lead: 'AI', col: 'Active', fee: 2400000 },
  { code: 'APR-26-011', name: 'Lodha Park Site Films', client: 'Lodha Group', lead: 'RM', col: 'Active', fee: 1650000 },
  { code: 'APR-26-027', name: 'Marico Hair&Care — Q3 Strategy', client: 'Marico', lead: 'SK', col: 'Proposed', fee: 900000 },
];

export const EMPLOYEES: readonly Employee[] = [
  { id: 'e1', name: 'Ananya Iyer', role: 'Senior Account Manager', dept: 'Accounts', tone: '#B5391E' },
  { id: 'e2', name: 'Rohan Mehta', role: 'Account Director', dept: 'Accounts', tone: '#5B6677' },
  { id: 'e3', name: 'Priya Shetty', role: 'Strategy Lead', dept: 'Strategy', tone: '#7A4E2D' },
  { id: 'e4', name: 'Sahil Khurana', role: 'Brand Manager', dept: 'Accounts', tone: '#2E8F5A' },
  { id: 'e5', name: 'Vikram Joshi', role: 'Head of Design', dept: 'Creative', tone: '#D08A1E' },
  { id: 'e6', name: 'Meera Bhattacharya', role: 'Copy Director', dept: 'Creative', tone: '#9B3826' },
  { id: 'e7', name: 'Karan Saxena', role: 'Motion Designer', dept: 'Creative', tone: '#1A1411' },
  { id: 'e8', name: 'Riya Sengupta', role: 'Senior Visualiser', dept: 'Creative', tone: '#C46A28' },
  { id: 'e9', name: 'Aditya Rao', role: 'Finance Controller', dept: 'Finance', tone: '#5B6677' },
  { id: 'e10', name: 'Tara Nair', role: 'People & Culture Lead', dept: 'People', tone: '#B5391E' },
];

export const INBOX_DOCS: readonly InboxDoc[] = [
  { id: 'd1', file: 'TBZ_Mehrangarh_Invoice_05.pdf', type: 'Vendor Invoice', conf: 'green', by: 'Vikram Joshi', ago: '12 min ago' },
  { id: 'd2', file: 'Lodha_PO_BMD-2418.pdf', type: 'Purchase Order', conf: 'green', by: 'Rohan Mehta', ago: '34 min ago' },
  { id: 'd3', file: 'Marico_Saffola_SOW_v3.pdf', type: 'SOW', conf: 'amber', by: 'Sahil Khurana', ago: '1h ago' },
  { id: 'd4', file: 'Cinemavault_Quote_2618.pdf', type: 'Vendor Quote', conf: 'amber', by: 'Karan Saxena', ago: '2h ago' },
  { id: 'd5', file: 'Tanishq_Festive_MSA_signed.pdf', type: 'Contract', conf: 'green', by: 'Ananya Iyer', ago: '3h ago' },
  { id: 'd6', file: 'Nykaa_Pitch_DraftBrief.pdf', type: 'Creative Brief', conf: 'red', by: 'Priya Shetty', ago: '4h ago' },
  { id: 'd7', file: 'BSC_Receipt_Adobe_May.pdf', type: 'Expense Receipt', conf: 'green', by: 'Aditya Rao', ago: '6h ago' },
  { id: 'd8', file: 'Pixel&Brush_Invoice_1132.pdf', type: 'Vendor Invoice', conf: 'amber', by: 'Vikram Joshi', ago: '1d ago' },
];

export const LEDGER_TX: readonly LedgerTx[] = [
  { date: '21 May 26', type: 'Receipt', party: 'Tanishq Mumbai', amount: 1850000, status: 'Cleared', dir: 'in' },
  { date: '20 May 26', type: 'Payment', party: 'Cinemavault', amount: 642000, status: 'Sent', dir: 'out' },
  { date: '20 May 26', type: 'Invoice', party: 'Lodha Group', amount: 2400000, status: 'Pending', dir: 'in' },
  { date: '19 May 26', type: 'Receipt', party: 'Marico', amount: 980000, status: 'Cleared', dir: 'in' },
  { date: '18 May 26', type: 'Payment', party: 'Adobe India', amount: 89999, status: 'Sent', dir: 'out' },
  { date: '17 May 26', type: 'Bill', party: 'Pixel & Brush', amount: 380000, status: 'Approved', dir: 'out' },
  { date: '16 May 26', type: 'Invoice', party: 'Nykaa', amount: 1100000, status: 'Draft', dir: 'in' },
  { date: '15 May 26', type: 'Receipt', party: 'TBZ', amount: 720000, status: 'Cleared', dir: 'in' },
  { date: '14 May 26', type: 'Bill', party: 'Bandra Studios', amount: 145000, status: 'Pending', dir: 'out' },
  { date: '13 May 26', type: 'Payment', party: 'Rangoli Studios', amount: 65000, status: 'Sent', dir: 'out' },
  { date: '12 May 26', type: 'Receipt', party: 'Asian Paints', amount: 5400000, status: 'Cleared', dir: 'in' },
  { date: '11 May 26', type: 'Invoice', party: 'Tata Cliq Luxury', amount: 1100000, status: 'Sent', dir: 'in' },
  { date: '10 May 26', type: 'Bill', party: 'Sundara Lights', amount: 184500, status: 'Approved', dir: 'out' },
  { date: '09 May 26', type: 'Payment', party: 'Worli Couriers', amount: 12400, status: 'Sent', dir: 'out' },
  { date: '08 May 26', type: 'Receipt', party: 'Bombay Shaving Co.', amount: 220000, status: 'Cleared', dir: 'in' },
];

export const REPORTS: readonly Report[] = [
  { id: 'r1', label: 'AR Aging', value: '₹ 86.4L', trend: '+12.4% vs Apr', spark: [12, 18, 16, 22, 28, 26, 34, 40, 42, 48], color: '#E63A1F' },
  { id: 'r2', label: 'AP Aging', value: '₹ 42.1L', trend: '-4.2% vs Apr', spark: [38, 36, 34, 30, 32, 28, 26, 24, 22, 20], color: '#5B6677' },
  { id: 'r3', label: 'Cash Flow', value: '₹ 1.2Cr', trend: '+8.1% MoM', spark: [10, 14, 12, 18, 20, 24, 26, 30, 32, 38], color: '#2E8F5A' },
  { id: 'r4', label: 'Revenue YTD', value: '₹ 14.8Cr', trend: '+22% YoY', spark: [4, 6, 9, 12, 14, 18, 22, 26, 30, 38], color: '#E63A1F' },
  { id: 'r5', label: 'Project Margin', value: '38.2%', trend: '+3.4 pts', spark: [22, 24, 26, 28, 30, 32, 34, 36, 37, 38], color: '#7A4E2D' },
  { id: 'r6', label: 'WIP — Unbilled', value: '₹ 24.7L', trend: '+1.8L vs Apr', spark: [8, 10, 12, 14, 16, 18, 20, 22, 23, 24], color: '#D08A1E' },
  { id: 'r7', label: 'Employee Utilisation', value: '76%', trend: '+2% MoM', spark: [60, 62, 64, 66, 68, 70, 72, 74, 75, 76], color: '#9B3826' },
  { id: 'r8', label: 'Top Client Share', value: 'Tanishq 24%', trend: '-1% MoM', spark: [28, 28, 27, 27, 27, 26, 26, 25, 25, 24], color: '#B5391E' },
  { id: 'r9', label: 'Vendor Spend', value: '₹ 38.6L', trend: '+6% vs Apr', spark: [20, 22, 24, 26, 28, 30, 32, 33, 35, 38], color: '#1A1411' },
];
