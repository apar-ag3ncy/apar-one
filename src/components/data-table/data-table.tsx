'use client';

import * as React from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type OnChangeFn,
  type PaginationState,
  type Row,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import { DataTableToolbar } from './data-table-toolbar';
import { DataTablePagination } from './data-table-pagination';
import { decodeSort, encodeSort, useDataTableUrlState } from './url-state';

export type DataTableEmptyState = {
  icon?: React.ComponentProps<typeof EmptyState>['icon'];
  title: string;
  description?: string;
  action?: React.ReactNode;
};

type ServerPaginationProps = {
  /** Total row count from the backend (across all pages). */
  totalRows: number;
  /** Total page count. Required so TanStack can render the pagination footer. */
  pageCount: number;
};

type DataTableProps<TData, TValue> = {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  /** Filename root used for CSV/Excel export. */
  exportFilename?: string;
  /** Initial sort applied when the URL has no `sort` param. */
  initialSorting?: SortingState;
  /** Default page size if `pageSize=` is not in the URL. Default 25. */
  defaultPageSize?: number;
  /** Hide the toolbar entirely (use sparingly — every list page needs filter+export). */
  hideToolbar?: boolean;
  /** Hide just the search input inside the toolbar. */
  hideSearch?: boolean;
  /** Placeholder for the global search input. */
  searchPlaceholder?: string;
  /** Extra controls rendered on the toolbar's left side. */
  leadingToolbarActions?: React.ReactNode;
  /** Shown when data.length === 0. */
  emptyState?: DataTableEmptyState;
  /** Render a Skeleton in place of rows. */
  loading?: boolean;
  /** Row-click handler. Cells with stopPropagation override. */
  onRowClick?: (row: Row<TData>) => void;
  className?: string;

  /**
   * Server-mode pagination & sorting. Pass these together; data should already be paged/sorted.
   * If omitted, client-side pagination + sorting + filtering is used.
   */
  serverPagination?: ServerPaginationProps;
  manualSorting?: boolean;
};

const DEFAULT_PAGE_SIZE = 25;
const EMPTY_SORT: SortingState = [];

export function DataTable<TData, TValue>({
  columns,
  data,
  exportFilename = 'export',
  initialSorting,
  defaultPageSize = DEFAULT_PAGE_SIZE,
  hideToolbar,
  hideSearch,
  searchPlaceholder,
  leadingToolbarActions,
  emptyState,
  loading,
  onRowClick,
  className,
  serverPagination,
  manualSorting,
}: DataTableProps<TData, TValue>) {
  const url = useDataTableUrlState({ pageSize: defaultPageSize });

  // URL is the source of truth for sort. When empty, fall back to the caller's initialSorting
  // (used only on first paint — clearing the sort then yields no sort, as expected).
  const sorting: SortingState = url.sortString
    ? decodeSort(url.sortString)
    : (initialSorting ?? EMPTY_SORT);

  const onSortingChange = React.useCallback<OnChangeFn<SortingState>>(
    (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      url.setSortString(encodeSort(next));
    },
    [sorting, url],
  );

  const pagination = React.useMemo<PaginationState>(
    () => ({ pageIndex: Math.max(0, url.page - 1), pageSize: url.pageSize }),
    [url.page, url.pageSize],
  );

  const onPaginationChange = React.useCallback<OnChangeFn<PaginationState>>(
    (updater) => {
      const next = typeof updater === 'function' ? updater(pagination) : updater;
      if (next.pageSize !== pagination.pageSize) url.setPageSize(next.pageSize);
      if (next.pageIndex !== pagination.pageIndex) url.setPage(next.pageIndex + 1);
    },
    [pagination, url],
  );

  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);

  const onGlobalFilterChange = React.useCallback<OnChangeFn<string>>(
    (updater) => {
      const next = typeof updater === 'function' ? updater(url.q) : (updater as string);
      url.setQ(next ?? '');
    },
    [url],
  );

  const table = useReactTable<TData>({
    data,
    columns,
    state: {
      sorting,
      pagination,
      columnVisibility,
      columnFilters,
      globalFilter: url.q,
    },
    onSortingChange,
    onPaginationChange,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: serverPagination ? undefined : getPaginationRowModel(),
    manualPagination: !!serverPagination,
    manualSorting: !!manualSorting,
    pageCount: serverPagination?.pageCount,
    rowCount: serverPagination?.totalRows,
    enableMultiSort: true,
    enableSortingRemoval: true,
    enableColumnFilters: true,
    autoResetPageIndex: false,
  });

  const rows = table.getRowModel().rows;
  const visibleColumns = table.getVisibleLeafColumns();
  const hasData = rows.length > 0;
  const noData = !loading && data.length === 0;

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {hideToolbar ? null : (
        <DataTableToolbar
          table={table}
          exportFilename={exportFilename}
          hideSearch={hideSearch}
          searchPlaceholder={searchPlaceholder}
          leadingActions={leadingToolbarActions}
        />
      )}

      {noData && emptyState ? (
        <EmptyState
          icon={emptyState.icon}
          title={emptyState.title}
          description={emptyState.description}
          action={emptyState.action}
        />
      ) : (
        <div className="bg-card border-border overflow-hidden rounded-xl border shadow-[0_1px_2px_rgba(20,8,4,0.04),0_4px_12px_-6px_rgba(20,8,4,0.08)]">
          <div className="max-h-[70vh] overflow-auto">
            <Table>
              <TableHeader className="bg-secondary supports-[backdrop-filter]:bg-secondary/85 sticky top-0 z-10 backdrop-blur">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-border hover:bg-secondary border-b"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        colSpan={header.colSpan}
                        className="text-muted-foreground h-10 px-3.5 text-[11px] font-semibold tracking-[0.06em] uppercase"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: Math.min(url.pageSize, 6) }).map((_, idx) => (
                    <TableRow key={`skeleton-${idx}`} className="hover:bg-transparent">
                      {visibleColumns.map((col) => (
                        <TableCell key={col.id} className="px-3.5 py-3">
                          <Skeleton className="h-4 w-full max-w-[160px]" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : hasData ? (
                  rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() ? 'selected' : undefined}
                      className={cn(
                        'hover:bg-muted/70 border-border/70 transition-colors duration-100',
                        onRowClick && 'cursor-pointer',
                      )}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="px-3.5 py-3 text-[13px]">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={visibleColumns.length}
                      className="text-muted-foreground h-32 text-center text-sm"
                    >
                      No matching rows.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {noData && emptyState ? null : (
        <DataTablePagination table={table} totalRows={serverPagination?.totalRows} />
      )}
    </div>
  );
}
