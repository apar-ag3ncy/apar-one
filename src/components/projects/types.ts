import type { StatusTone } from '@/components/shared/status-badge';

// TODO(backend): replace with Zod-schema-derived types from `@/types/project` once Backend
// ships them (P1.15). Frontend stand-ins until then.

export type ProjectStatus = 'pitching' | 'active' | 'on_hold' | 'delivered' | 'closed';

export type BillingModel = 'retainer' | 'fixed_fee' | 'time_and_materials' | 'milestone';

export type Project = {
  id: string;
  code: string; // APR-FY26-NNN
  name: string;
  clientId: string;
  clientName: string;
  status: ProjectStatus;
  billingModel: BillingModel;
  leadName: string;
  feePaise: bigint;
  startedAt: Date;
  endsAt: Date | null;
  deliverablesTotal: number;
  deliverablesDone: number;
  milestonesTotal: number;
  milestonesDone: number;
  documentsCount: number;
  notes: string | null;
};

export const PROJECT_STATUS_TONES: Record<ProjectStatus, StatusTone> = {
  pitching: 'info',
  active: 'success',
  on_hold: 'warning',
  delivered: 'accent',
  closed: 'neutral',
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  pitching: 'Pitching',
  active: 'Active',
  on_hold: 'On hold',
  delivered: 'Delivered',
  closed: 'Closed',
};

export const BILLING_MODEL_LABELS: Record<BillingModel, string> = {
  retainer: 'Retainer',
  fixed_fee: 'Fixed fee',
  time_and_materials: 'Time & materials',
  milestone: 'Milestone',
};
