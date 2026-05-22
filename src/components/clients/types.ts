import type { StatusTone } from '@/components/shared/status-badge';

// TODO(backend): replace this module with Zod-schema-derived types from `@/types/client`
// once Backend ships them (P1.12). The shapes below are frontend stand-ins so the UI shell
// can be built and reviewed before the schema is final.

export type ClientStatus = 'active' | 'onboarding' | 'inactive' | 'archived';
export type ClientPriority = 'low' | 'medium' | 'high' | 'strategic';

export type ClientPoc = {
  id: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  isPrimary: boolean;
};

export type Client = {
  id: string;
  name: string;
  industry: string;
  status: ClientStatus;
  priority: ClientPriority;
  accountManager: string;
  gstin: string | null;
  pan: string | null;
  city: string;
  onboardedAt: Date;
  lastActivityAt: Date | null;
  tags: readonly string[];
  pocs: readonly ClientPoc[];
  projectsCount: number;
  documentsCount: number;
  notes: string | null;
};

export const CLIENT_STATUS_TONES: Record<ClientStatus, StatusTone> = {
  active: 'success',
  onboarding: 'info',
  inactive: 'neutral',
  archived: 'neutral',
};

export const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
  active: 'Active',
  onboarding: 'Onboarding',
  inactive: 'Inactive',
  archived: 'Archived',
};

export const CLIENT_PRIORITY_TONES: Record<ClientPriority, StatusTone> = {
  low: 'neutral',
  medium: 'info',
  high: 'warning',
  strategic: 'accent',
};

export const CLIENT_PRIORITY_LABELS: Record<ClientPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  strategic: 'Strategic',
};
