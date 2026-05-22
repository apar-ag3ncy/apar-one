'use client';

import Link from 'next/link';
import { FlagIcon, ListChecksIcon, ReceiptIcon, UsersRoundIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DetailItem } from '@/components/shared/detail-item';
import { EmptyState } from '@/components/shared/empty-state';
import { formatDateIST } from '@/components/shared/format-date';
import { formatINR } from '@/components/shared/format-inr';
import {
  ActivityTabPlaceholder,
  DocumentsTabPlaceholder,
} from '@/components/shared/tab-placeholders';
import { UrlTabs, type UrlTab } from '@/components/shared/url-tabs';
import { BILLING_MODEL_LABELS, type Project } from './types';

export function ProjectDetailTabs({ project }: { project: Project }) {
  const tabs: UrlTab[] = [
    { value: 'overview', label: 'Overview' },
    { value: 'team', label: 'Team' },
    {
      value: 'deliverables',
      label: 'Deliverables',
      count: `${project.deliverablesDone}/${project.deliverablesTotal}`,
    },
    {
      value: 'milestones',
      label: 'Milestones',
      count: `${project.milestonesDone}/${project.milestonesTotal}`,
    },
    { value: 'invoices', label: 'Invoices' },
    { value: 'documents', label: 'Documents', count: project.documentsCount },
    { value: 'activity', label: 'Activity' },
  ];
  return (
    <UrlTabs tabs={tabs} defaultTab="overview">
      {{
        overview: <OverviewTab project={project} />,
        team: <TeamTab project={project} />,
        deliverables: <DeliverablesTab project={project} />,
        milestones: <MilestonesTab project={project} />,
        invoices: <InvoicesTab project={project} />,
        documents: <DocumentsTabPlaceholder count={project.documentsCount} />,
        activity: <ActivityTabPlaceholder subject={project.code} />,
      }}
    </UrlTabs>
  );
}

function OverviewTab({ project }: { project: Project }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Project details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
            <DetailItem label="Code" value={<span className="font-mono">{project.code}</span>} />
            <DetailItem
              label="Client"
              value={
                <Link
                  href={`/clients/${project.clientId}`}
                  className="text-foreground hover:underline"
                >
                  {project.clientName}
                </Link>
              }
            />
            <DetailItem label="Lead" value={project.leadName} />
            <DetailItem label="Billing" value={BILLING_MODEL_LABELS[project.billingModel]} />
            <DetailItem label="Started" value={formatDateIST(project.startedAt)} />
            <DetailItem
              label="Ends"
              value={formatDateIST(project.endsAt)}
              emptyFallback={<span className="text-muted-foreground">Ongoing</span>}
            />
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Fee</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-semibold tabular-nums">{formatINR(project.feePaise)}</div>
          <p className="text-muted-foreground mt-1 text-xs">
            Captured from the signed SOW — not computed.
          </p>
          {project.notes ? (
            <p className="text-muted-foreground mt-4 text-sm whitespace-pre-wrap">
              {project.notes}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function TeamTab({ project }: { project: Project }) {
  return (
    <EmptyState
      icon={UsersRoundIcon}
      title="Team list not wired yet"
      description={`Project team (lead: ${project.leadName}) renders here once Backend ships the project_team join table.`}
    />
  );
}

function DeliverablesTab({ project }: { project: Project }) {
  return (
    <EmptyState
      icon={ListChecksIcon}
      title={`${project.deliverablesDone} of ${project.deliverablesTotal} deliverables done`}
      description="Kanban + list toggle lands in Phase 2 (P2.03). Drag-between-status updates the row."
    />
  );
}

function MilestonesTab({ project }: { project: Project }) {
  return (
    <EmptyState
      icon={FlagIcon}
      title={`${project.milestonesDone} of ${project.milestonesTotal} milestones complete`}
      description="Milestone timeline lands in Phase 2 (P2.03)."
    />
  );
}

function InvoicesTab({ project }: { project: Project }) {
  return (
    <EmptyState
      icon={ReceiptIcon}
      title="Invoices not wired yet"
      description={`Invoices linked to ${project.code} appear here in Phase 3 once the ledger is live.`}
    />
  );
}
