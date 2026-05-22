import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { VendorsList } from '@/components/vendors/vendors-list';
import { SAMPLE_VENDORS } from '@/components/vendors/sample-data';
import { PageHeader } from '@/components/shared/page-header';

export const metadata: Metadata = {
  title: 'Vendors · Apār Dashboard',
};

export default function VendorsPage() {
  // TODO(backend): replace with a query helper from src/lib/db/queries/vendors.ts.
  const data = SAMPLE_VENDORS;
  return (
    <>
      <PageHeader
        title="Vendors"
        description={`${data.length} vendor${data.length === 1 ? '' : 's'} tracked. GST/TDS captured per vendor — never calculated.`}
        actions={
          <Button size="sm" disabled title="Server action pending (Backend agent).">
            New vendor
          </Button>
        }
      />
      <VendorsList data={data} />
    </>
  );
}
