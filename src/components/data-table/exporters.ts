import * as XLSX from 'xlsx';
import type { Table } from '@tanstack/react-table';

type CellValueOptions = {
  /** Treat bigint paise columns as rupees in export. Default true. */
  paiseAsRupees?: boolean;
};

function toExportable(
  raw: unknown,
  opts: CellValueOptions = {},
): string | number | boolean | Date | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'bigint') {
    if (opts.paiseAsRupees ?? true) {
      // bigint paise → number rupees. Loses precision above ~9e15 — fine for INR.
      return Number(raw) / 100;
    }
    return raw.toString();
  }
  if (raw instanceof Date) return raw;
  if (typeof raw === 'object') return JSON.stringify(raw);
  if (typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean') {
    return raw;
  }
  return String(raw);
}

function buildRows<TData>(table: Table<TData>) {
  const headers: string[] = [];
  const columnIds: string[] = [];
  for (const column of table.getVisibleLeafColumns()) {
    if (column.id === 'select' || column.id === 'actions') continue;
    columnIds.push(column.id);
    const def = column.columnDef;
    const meta = (def.meta ?? {}) as { exportLabel?: string };
    headers.push(meta.exportLabel ?? (typeof def.header === 'string' ? def.header : column.id));
  }
  // Server-pagination tables only know about the current page; warn so callers don't think
  // they exported "the whole dataset".
  if (process.env.NODE_ENV !== 'production' && table.options.manualPagination) {
    console.warn(
      '[DataTable] Exporting with manualPagination=true emits only the rows currently in memory (the current page). Pass full data, or wire a server-side export.',
    );
  }
  const rows = table.getSortedRowModel().rows.map((row) => {
    const obj: Record<string, unknown> = {};
    for (let i = 0; i < columnIds.length; i++) {
      const id = columnIds[i]!;
      const label = headers[i]!;
      obj[label] = toExportable(row.getValue(id));
    }
    return obj;
  });
  return { headers, rows };
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportTableToCsv<TData>(table: Table<TData>, filename: string) {
  const { headers, rows } = buildRows(table);
  const sheet = XLSX.utils.json_to_sheet(rows, { header: headers });
  const csv = XLSX.utils.sheet_to_csv(sheet);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

export function exportTableToXlsx<TData>(table: Table<TData>, filename: string) {
  const { headers, rows } = buildRows(table);
  const sheet = XLSX.utils.json_to_sheet(rows, { header: headers });
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'Data');
  const buffer = XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerDownload(blob, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}
