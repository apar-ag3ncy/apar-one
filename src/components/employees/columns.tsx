'use client';

import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DateCell } from '@/components/data-table/data-table-cells';
import { nullableDateSortingFn } from '@/components/data-table/sorting';
import { StatusBadge } from '@/components/shared/status-badge';
import {
  DEPARTMENT_LABELS,
  EMPLOYEE_STATUS_LABELS,
  EMPLOYEE_STATUS_TONES,
  EMPLOYMENT_TYPE_LABELS,
  type Employee,
} from './types';

export const employeeColumns: ColumnDef<Employee>[] = [
  {
    accessorKey: 'fullName',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Employee" />,
    meta: { exportLabel: 'Employee' },
    cell: ({ row }) => (
      <div className="flex flex-col">
        <Link
          href={`/employees/${row.original.id}`}
          className="text-foreground font-medium hover:underline"
        >
          {row.original.fullName}
        </Link>
        <span className="text-muted-foreground text-xs">{row.original.workEmail}</span>
      </div>
    ),
  },
  {
    accessorKey: 'designation',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Designation" />,
    meta: { exportLabel: 'Designation' },
  },
  {
    accessorKey: 'department',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Department" />,
    meta: { exportLabel: 'Department' },
    cell: ({ row }) => DEPARTMENT_LABELS[row.original.department],
  },
  {
    accessorKey: 'employmentType',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Type" />,
    meta: { exportLabel: 'Employment type' },
    cell: ({ row }) => EMPLOYMENT_TYPE_LABELS[row.original.employmentType],
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    meta: { exportLabel: 'Status' },
    cell: ({ row }) => (
      <StatusBadge
        tone={EMPLOYEE_STATUS_TONES[row.original.status]}
        label={EMPLOYEE_STATUS_LABELS[row.original.status]}
      />
    ),
  },
  {
    accessorKey: 'joinedAt',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Joined" />,
    meta: { exportLabel: 'Joined' },
    cell: ({ row }) => <DateCell value={row.original.joinedAt} />,
    sortingFn: nullableDateSortingFn<Employee>((row) => row.joinedAt),
  },
  {
    accessorKey: 'reportsTo',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Reports to" />,
    meta: { exportLabel: 'Reports to' },
    cell: ({ row }) => row.original.reportsTo ?? <span className="text-muted-foreground">—</span>,
  },
];
