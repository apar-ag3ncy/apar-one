'use client';

import { TruckIcon } from 'lucide-react';
import { DataTable } from '@/components/data-table';
import { vendorColumns } from './columns';
import type { Vendor } from './types';

export function VendorsList({ data }: { data: readonly Vendor[] }) {
  return (
    <DataTable
      columns={vendorColumns}
      data={data as Vendor[]}
      exportFilename="vendors"
      initialSorting={[{ id: 'outstandingPaise', desc: true }]}
      searchPlaceholder="Search vendors, category, GSTIN…"
      emptyState={{
        icon: TruckIcon,
        title: 'No vendors yet',
        description: 'Add the first vendor to track invoices, contracts, and payments.',
      }}
    />
  );
}
