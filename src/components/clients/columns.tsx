'use client';

import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DateCell } from '@/components/data-table/data-table-cells';
import { nullableDateSortingFn } from '@/components/data-table/sorting';
import { StatusBadge } from '@/components/shared/status-badge';
import {
  CLIENT_PRIORITY_LABELS,
  CLIENT_PRIORITY_TONES,
  CLIENT_STATUS_LABELS,
  CLIENT_STATUS_TONES,
  type Client,
} from './types';

export const clientColumns: ColumnDef<Client>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Client" />,
    meta: { exportLabel: 'Client' },
    cell: ({ row }) => (
      <div className="flex flex-col">
        <Link
          href={`/clients/${row.original.id}`}
          className="text-foreground font-medium hover:underline"
        >
          {row.original.name}
        </Link>
        <span className="text-muted-foreground text-xs">{row.original.city}</span>
      </div>
    ),
  },
  {
    accessorKey: 'industry',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Industry" />,
    meta: { exportLabel: 'Industry' },
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    meta: { exportLabel: 'Status' },
    cell: ({ row }) => (
      <StatusBadge
        tone={CLIENT_STATUS_TONES[row.original.status]}
        label={CLIENT_STATUS_LABELS[row.original.status]}
      />
    ),
  },
  {
    accessorKey: 'priority',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Priority" />,
    meta: { exportLabel: 'Priority' },
    cell: ({ row }) => (
      <StatusBadge
        tone={CLIENT_PRIORITY_TONES[row.original.priority]}
        label={CLIENT_PRIORITY_LABELS[row.original.priority]}
        dot={false}
      />
    ),
  },
  {
    accessorKey: 'accountManager',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Account manager" />,
    meta: { exportLabel: 'Account manager' },
  },
  {
    accessorKey: 'projectsCount',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Projects" />,
    meta: { exportLabel: 'Projects' },
    cell: ({ row }) => <span className="tabular-nums">{row.original.projectsCount}</span>,
  },
  {
    accessorKey: 'lastActivityAt',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Last activity" />,
    meta: { exportLabel: 'Last activity' },
    cell: ({ row }) => <DateCell value={row.original.lastActivityAt} />,
    sortingFn: nullableDateSortingFn<Client>((row) => row.lastActivityAt),
  },
  {
    accessorKey: 'onboardedAt',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Onboarded" />,
    meta: { exportLabel: 'Onboarded' },
    cell: ({ row }) => <DateCell value={row.original.onboardedAt} />,
    sortingFn: nullableDateSortingFn<Client>((row) => row.onboardedAt),
  },
];
