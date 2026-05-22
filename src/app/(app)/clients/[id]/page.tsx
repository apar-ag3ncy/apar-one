import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ClientDetailTabs } from '@/components/clients/client-detail-tabs';
import { findSampleClient } from '@/components/clients/sample-data';
import { CLIENT_STATUS_LABELS, CLIENT_STATUS_TONES } from '@/components/clients/types';
import { DetailHeader } from '@/components/shared/detail-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { StubAction } from '@/components/shared/stub-action';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  // TODO(backend): swap for getClient(id) once Backend ships the query helper.
  const client = findSampleClient(id);
  return {
    title: client ? `${client.name} · Apār Dashboard` : 'Client · Apār Dashboard',
  };
}

export default async function ClientDetailPage({ params }: Props) {
  const { id } = await params;
  // TODO(backend): swap for getClient(id) once Backend ships the query helper.
  const client = findSampleClient(id);
  if (!client) notFound();

  return (
    <>
      <DetailHeader
        backHref="/clients"
        backLabel="All clients"
        title={client.name}
        status={
          <StatusBadge
            tone={CLIENT_STATUS_TONES[client.status]}
            label={CLIENT_STATUS_LABELS[client.status]}
          />
        }
        subtitle={`${client.industry} · ${client.city} · AM ${client.accountManager}`}
        actions={
          <>
            <StubAction variant="outline">Edit</StubAction>
            <StubAction>Log activity</StubAction>
          </>
        }
      />
      <ClientDetailTabs client={client} />
    </>
  );
}
