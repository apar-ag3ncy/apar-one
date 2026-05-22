import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { ClientsList } from '@/components/clients/clients-list';
import { SAMPLE_CLIENTS } from '@/components/clients/sample-data';
import { PageHeader } from '@/components/shared/page-header';

export const metadata: Metadata = {
  title: 'Clients · Apār Dashboard',
};

export default function ClientsPage() {
  // TODO(backend): replace with a query helper from src/lib/db/queries/clients.ts.
  const data = SAMPLE_CLIENTS;
  return (
    <>
      <PageHeader
        title="Clients"
        description={`${data.length} client${data.length === 1 ? '' : 's'} on the books. Filter, sort, save a view, or export to CSV / Excel.`}
        actions={
          <Button size="sm" disabled title="Server action pending (Backend agent).">
            New client
          </Button>
        }
      />
      <ClientsList data={data} />
    </>
  );
}
