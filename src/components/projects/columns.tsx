'use client';

import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DateCell, MoneyCell } from '@/components/data-table/data-table-cells';
import { bigintSortingFn, nullableDateSortingFn } from '@/components/data-table/sorting';
import { StatusBadge } from '@/components/shared/status-badge';
import {
  BILLING_MODEL_LABELS,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_TONES,
  type Project,
} from './types';

export const projectColumns: ColumnDef<Project>[] = [
  {
    accessorKey: 'code',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Code" />,
    meta: { exportLabel: 'Code' },
    cell: ({ row }) => (
      <Link href={`/projects/${row.original.id}`} className="font-mono text-xs hover:underline">
        {row.original.code}
      </Link>
    ),
  },
  {
    accessorKey: 'name',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Project" />,
    meta: { exportLabel: 'Project' },
    cell: ({ row }) => (
      <Link
        href={`/projects/${row.original.id}`}
        className="text-foreground font-medium hover:underline"
      >
        {row.original.name}
      </Link>
    ),
  },
  {
    accessorKey: 'clientName',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Client" />,
    meta: { exportLabel: 'Client' },
    cell: ({ row }) => (
      <Link href={`/clients/${row.original.clientId}`} className="hover:underline">
        {row.original.clientName}
      </Link>
    ),
  },
  {
    accessorKey: 'leadName',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Lead" />,
    meta: { exportLabel: 'Lead' },
  },
  {
    accessorKey: 'billingModel',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Billing" />,
    meta: { exportLabel: 'Billing model' },
    cell: ({ row }) => BILLING_MODEL_LABELS[row.original.billingModel],
  },
  {
    accessorKey: 'feePaise',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Fee" />,
    meta: { exportLabel: 'Fee (₹)' },
    cell: ({ row }) => <MoneyCell paise={row.original.feePaise} />,
    sortingFn: bigintSortingFn<Project>((row) => row.feePaise),
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    meta: { exportLabel: 'Status' },
    cell: ({ row }) => (
      <StatusBadge
        tone={PROJECT_STATUS_TONES[row.original.status]}
        label={PROJECT_STATUS_LABELS[row.original.status]}
      />
    ),
  },
  {
    accessorKey: 'startedAt',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Started" />,
    meta: { exportLabel: 'Started' },
    cell: ({ row }) => <DateCell value={row.original.startedAt} />,
    sortingFn: nullableDateSortingFn<Project>((row) => row.startedAt),
  },
];
