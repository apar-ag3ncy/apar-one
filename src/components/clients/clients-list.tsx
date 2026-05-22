'use client';

import { UsersIcon } from 'lucide-react';
import { DataTable } from '@/components/data-table';
import { clientColumns } from './columns';
import type { Client } from './types';

type Props = {
  data: readonly Client[];
};

export function ClientsList({ data }: Props) {
  return (
    <DataTable
      columns={clientColumns}
      data={data as Client[]}
      exportFilename="clients"
      initialSorting={[{ id: 'lastActivityAt', desc: true }]}
      searchPlaceholder="Search clients, industry, AM…"
      emptyState={{
        icon: UsersIcon,
        title: 'No clients yet',
        description: 'Add the first client to start tracking projects, invoices, and documents.',
      }}
    />
  );
}
