'use client';

import { FolderKanbanIcon, UserPlusIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DetailItem } from '@/components/shared/detail-item';
import { EmptyState } from '@/components/shared/empty-state';
import { formatDateIST } from '@/components/shared/format-date';
import { StatusBadge } from '@/components/shared/status-badge';
import { StubAction } from '@/components/shared/stub-action';
import {
  ActivityTabPlaceholder,
  DocumentsTabPlaceholder,
} from '@/components/shared/tab-placeholders';
import { UrlTabs, type UrlTab } from '@/components/shared/url-tabs';
import type { Client } from './types';

export function ClientDetailTabs({ client }: { client: Client }) {
  const tabs: UrlTab[] = [
    { value: 'overview', label: 'Overview' },
    { value: 'contacts', label: 'Contacts', count: client.pocs.length },
    { value: 'projects', label: 'Projects', count: client.projectsCount },
    { value: 'documents', label: 'Documents', count: client.documentsCount },
    { value: 'activity', label: 'Activity' },
  ];

  return (
    <UrlTabs tabs={tabs} defaultTab="overview">
      {{
        overview: <OverviewTab client={client} />,
        contacts: <ContactsTab client={client} />,
        projects: <ProjectsTab client={client} />,
        documents: <DocumentsTabPlaceholder count={client.documentsCount} />,
        activity: (
          <ActivityTabPlaceholder
            description={`Activities (meetings, calls, notes, emails) for ${client.name} land here in Phase 2 (P2.01) once Backend ships the client_activities table and server actions.`}
          />
        ),
      }}
    </UrlTabs>
  );
}

function OverviewTab({ client }: { client: Client }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
            <DetailItem label="Industry" value={client.industry} />
            <DetailItem label="Account manager" value={client.accountManager} />
            <DetailItem label="City" value={client.city} />
            <DetailItem label="GSTIN" value={client.gstin} mono />
            <DetailItem label="PAN" value={client.pan} mono />
            <DetailItem label="Onboarded" value={formatDateIST(client.onboardedAt)} />
            <DetailItem
              label="Tags"
              value={
                client.tags.length === 0 ? (
                  <span className="text-muted-foreground">No tags</span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {client.tags.map((tag) => (
                      <StatusBadge key={tag} tone="neutral" label={tag} dot={false} />
                    ))}
                  </div>
                )
              }
            />
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notes</CardTitle>
        </CardHeader>
        <CardContent>
          {client.notes ? (
            <p className="text-muted-foreground text-sm whitespace-pre-wrap">{client.notes}</p>
          ) : (
            <p className="text-muted-foreground text-sm italic">No notes yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ContactsTab({ client }: { client: Client }) {
  if (client.pocs.length === 0) {
    return (
      <EmptyState
        icon={UserPlusIcon}
        title="No contacts yet"
        description="Add a point of contact so the team knows who to call about this client."
        action={<StubAction>Add contact</StubAction>}
      />
    );
  }
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Points of contact</CardTitle>
        <StubAction variant="outline">Add contact</StubAction>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4">Name</TableHead>
              <TableHead className="px-4">Title</TableHead>
              <TableHead className="px-4">Email</TableHead>
              <TableHead className="px-4">Phone</TableHead>
              <TableHead className="px-4">Primary</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {client.pocs.map((poc) => (
              <TableRow key={poc.id}>
                <TableCell className="px-4 font-medium">{poc.name}</TableCell>
                <TableCell className="text-muted-foreground px-4">{poc.title}</TableCell>
                <TableCell className="px-4">
                  <a className="hover:underline" href={`mailto:${poc.email}`}>
                    {poc.email}
                  </a>
                </TableCell>
                <TableCell className="px-4 tabular-nums">{poc.phone}</TableCell>
                <TableCell className="px-4">
                  {poc.isPrimary ? (
                    <StatusBadge tone="success" label="Primary" dot={false} />
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function ProjectsTab({ client }: { client: Client }) {
  return (
    <EmptyState
      icon={FolderKanbanIcon}
      title={
        client.projectsCount === 0
          ? 'No projects yet'
          : `${client.projectsCount} project${client.projectsCount === 1 ? '' : 's'} under this client`
      }
      description="Project rows land here once Backend ships the projects query (P1.15). Each row will deep-link to the project detail page."
    />
  );
}
