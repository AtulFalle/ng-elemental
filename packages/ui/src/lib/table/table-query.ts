import type { ElTableSort } from './table.token';

/** The kind of filter a column shows in its header. */
export type ElTableFilterType = 'text' | 'choice' | 'range' | 'date-range';

/** A number range; either end can be left open. */
export interface ElTableRangeFilter {
  readonly min?: number | null;
  readonly max?: number | null;
}

/** A date range as ISO dates (`2026-12-24`); either end can be left open. */
export interface ElTableDateRangeFilter {
  readonly from?: string | null;
  readonly to?: string | null;
}

export type ElTableFilterValue =
  string | ElTableRangeFilter | ElTableDateRangeFilter;

/** Active filters by column name. A column with no filter has no key. */
export type ElTableFilters = Readonly<Record<string, ElTableFilterValue>>;

/** Sort and filters together, ready to send to a server or to `tableApplyQuery`. */
export interface ElTableQuery {
  readonly sort: ElTableSort;
  readonly filters: ElTableFilters;
}

export interface ElTableFilterOption {
  readonly value: string;
  readonly label: string;
}

/** A filter value that filters nothing: an empty string or a range with no ends. */
export function tableFilterIsEmpty(
  value: ElTableFilterValue | undefined,
): boolean {
  if (value == null) {
    return true;
  }
  if (typeof value === 'string') {
    return value.trim() === '';
  }
  return Object.values(value).every((end) => end == null || end === '');
}

/** Sets or removes one column's filter and returns a new object. */
export function tableSetFilter(
  filters: ElTableFilters,
  name: string,
  value: ElTableFilterValue | undefined,
): ElTableFilters {
  const next: Record<string, ElTableFilterValue> = { ...filters };
  if (tableFilterIsEmpty(value)) {
    delete next[name];
  } else {
    next[name] = value as ElTableFilterValue;
  }
  return next;
}

function isEmptyCell(cell: unknown): boolean {
  return (
    cell == null ||
    cell === '' ||
    (typeof cell === 'number' && Number.isNaN(cell)) ||
    (cell instanceof Date && Number.isNaN(cell.getTime()))
  );
}

function localIsoDay(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function matches(
  cell: unknown,
  filter: ElTableFilterValue,
  type: ElTableFilterType,
): boolean {
  if (type === 'text') {
    return String(cell ?? '')
      .toLocaleLowerCase()
      .includes(String(filter).trim().toLocaleLowerCase());
  }
  if (type === 'choice') {
    return String(cell ?? '') === filter;
  }
  if (isEmptyCell(cell)) {
    return false;
  }
  if (type === 'range') {
    const range = filter as ElTableRangeFilter;
    const value = typeof cell === 'number' ? cell : Number(cell);
    if (Number.isNaN(value)) {
      return false;
    }
    return (
      (range.min == null || value >= range.min) &&
      (range.max == null || value <= range.max)
    );
  }
  const range = filter as ElTableDateRangeFilter;
  const day =
    cell instanceof Date ? localIsoDay(cell) : String(cell).slice(0, 10);
  return (!range.from || day >= range.from) && (!range.to || day <= range.to);
}

/**
 * Filters and sorts rows in the browser. `types` gives each filtered column's filter type,
 * as set on `el-table-column`. Use it for small data sets; send the query to a server for
 * large ones.
 */
export function tableApplyQuery<T extends object>(
  rows: readonly T[],
  query: ElTableQuery,
  types: Readonly<Record<string, ElTableFilterType>>,
): T[] {
  const active = Object.entries(query.filters).filter(
    ([name, value]) => types[name] && !tableFilterIsEmpty(value),
  );
  const filtered = rows.filter((row) =>
    active.every(([name, value]) =>
      matches((row as Record<string, unknown>)[name], value, types[name]),
    ),
  );
  const sort = query.sort;
  if (!sort) {
    return filtered;
  }
  const dir = sort.direction === 'asc' ? 1 : -1;
  return filtered.sort((a, b) => {
    const left = (a as Record<string, unknown>)[sort.name];
    const right = (b as Record<string, unknown>)[sort.name];
    const leftEmpty = isEmptyCell(left);
    const rightEmpty = isEmptyCell(right);
    if (leftEmpty || rightEmpty) {
      // Empty cells always sort last, independently of the sort direction.
      return Number(leftEmpty) - Number(rightEmpty);
    }
    if (left instanceof Date && right instanceof Date) {
      return (left.getTime() - right.getTime()) * dir;
    }
    const cmp =
      typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right));
    return cmp * dir;
  });
}

/** "Status: Overdue", "Amount: 100 to 500", "Due: from 2026-12-01". */
export function tableDescribeFilter(
  label: string,
  value: ElTableFilterValue,
): string {
  if (typeof value === 'string') {
    return `${label}: ${value}`;
  }
  const [low, high] =
    'min' in value || 'max' in value
      ? [(value as ElTableRangeFilter).min, (value as ElTableRangeFilter).max]
      : [
          (value as ElTableDateRangeFilter).from,
          (value as ElTableDateRangeFilter).to,
        ];
  if (low != null && low !== '' && high != null && high !== '') {
    return `${label}: ${low} to ${high}`;
  }
  if (low != null && low !== '') {
    return `${label}: from ${low}`;
  }
  return `${label}: up to ${high}`;
}
