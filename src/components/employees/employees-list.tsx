'use client';

import { UserCogIcon } from 'lucide-react';
import { DataTable } from '@/components/data-table';
import { employeeColumns } from './columns';
import type { Employee } from './types';

export function EmployeesList({ data }: { data: readonly Employee[] }) {
  return (
    <DataTable
      columns={employeeColumns}
      data={data as Employee[]}
      exportFilename="employees"
      initialSorting={[{ id: 'joinedAt', desc: false }]}
      searchPlaceholder="Search name, designation, department…"
      emptyState={{
        icon: UserCogIcon,
        title: 'No employees yet',
        description:
          'Add the first employee to start tracking KYC, contracts, leaves, and reviews.',
      }}
    />
  );
}
