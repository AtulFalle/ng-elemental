/**
 * Writing table rows as CSV (RFC 4180) and saving them as a file. `ElTable.exportCsv()` and
 * `el-table-csv-button` call these; `tableCsv` also works on its own, for a server or a test.
 */

/** One column of the file: its header and how to read a row's value. */
export interface ElTableCsvColumn {
  readonly name: string;
  readonly header: string;
  /** The value to write for a row. Defaults to `row[name]`. */
  readonly value?: ((row: object) => unknown) | null;
}

export interface ElTableCsvOptions {
  /** Which rows: every row in `data` (default) or only the selected ones. */
  readonly rows?: 'all' | 'selected';
  /** File name without `.csv`. Defaults to the table's caption or label, in lower case with dashes. */
  readonly filename?: string;
  /** Cell separator. Defaults to `,`; some spreadsheet apps in Europe expect `;`. */
  readonly separator?: string;
  /** Starts the file with a byte order mark, so Excel reads non-Latin text as UTF-8. Defaults to false. */
  readonly bom?: boolean;
  /** Set to false to get the text without saving a file. Defaults to true. */
  readonly download?: boolean;
}

/** Text a spreadsheet would run as a formula: `=`, `+`, `@`, a tab or a return, or `-` not starting a number. */
const FORMULA_START = /^(?:[=+@\t\r]|-(?![\d.]))/;

/** Text of one value: dates as ISO 8601, empty for null, undefined and NaN. */
function csvText(value: unknown): string {
  if (value == null || (typeof value === 'number' && Number.isNaN(value))) {
    return '';
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? '' : value.toISOString();
  }
  const text = String(value);
  // Text that would start a formula is written with a leading apostrophe (OWASP CSV injection).
  return typeof value === 'string' && FORMULA_START.test(text)
    ? `'${text}`
    : text;
}

/** One cell, quoted when it holds the separator, a quote or a line break. */
export function tableCsvCell(value: unknown, separator = ','): string {
  const text = csvText(value);
  return text.includes(separator) || /["\r\n]/.test(text)
    ? `"${text.replace(/"/g, '""')}"`
    : text;
}

/** A header line and one line per row, separated by CRLF as RFC 4180 asks. */
export function tableCsv(
  rows: readonly object[],
  columns: readonly ElTableCsvColumn[],
  separator = ',',
): string {
  const line = (cells: readonly unknown[]) =>
    cells.map((cell) => tableCsvCell(cell, separator)).join(separator);
  const read = (row: object, column: ElTableCsvColumn) =>
    column.value
      ? column.value(row)
      : (row as Record<string, unknown>)[column.name];
  return [
    line(columns.map((column) => column.header)),
    ...rows.map((row) => line(columns.map((column) => read(row, column)))),
  ].join('\r\n');
}

/** "Orders this week" → "orders-this-week"; empty text gives "table". */
export function tableCsvFileName(label: string): string {
  const name = label
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return name || 'table';
}

/** Saves `text` as `<filename>.csv` through a temporary link. Does nothing on the server. */
export function tableSaveCsv(
  text: string,
  filename: string,
  bom = false,
): void {
  if (
    typeof document === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return;
  }
  const blob = new Blob([bom ? '\uFEFF' : '', text], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.csv`;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
