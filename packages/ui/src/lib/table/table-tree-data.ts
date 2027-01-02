import { tableApplyQuery, type ElTableFilterType, type ElTableQuery } from './table-query';

/** Loads the children of a row that `hasChildren` says can open. */
export type ElTableChildrenLoader = (row: object) => Promise<readonly object[]>;

/** Where a row sits in a tree table, on its body item. */
export interface ElTableTreeInfo {
  parentId: string | null;
  /** Position among its siblings, from 1, and how many siblings there are. */
  posinset: number;
  setsize: number;
  /** The row has children, loaded or not. */
  expandable: boolean;
  expanded: boolean;
  /** Children are being loaded, or loading them failed. */
  state: 'idle' | 'loading' | 'error';
}

/** A visible row of a tree, in display order. */
export interface ElTableTreeRow {
  row: object;
  id: string;
  level: number;
  tree: ElTableTreeInfo;
}

export interface ElTableTreeOptions {
  data: readonly object[];
  track: string;
  /** Children of a row: those in the data or loaded ones, or null when none are known. */
  children: (row: object, id: string) => readonly object[] | null;
  /** Whether a row can open; by default, whether it has children. */
  hasChildren: ((row: object) => boolean) | null;
  expanded: ReadonlySet<string>;
  states: ReadonlyMap<string, 'loading' | 'error'>;
}

/** Id of a tree row: its `track` value, or its parent's id and its position. */
export function tableTreeRowId(row: object, index: number, track: string, parentId: string | null): string {
  const value = (row as Record<string, unknown>)[track];
  if (value != null) {
    return String(value);
  }
  return parentId === null ? String(index) : `${parentId}.${index}`;
}

/** The rows a tree shows: every top row and the children of open rows, depth first. */
export function tableTreeRows(options: ElTableTreeOptions): ElTableTreeRow[] {
  const rows: ElTableTreeRow[] = [];
  const walk = (list: readonly object[], level: number, parentId: string | null) => {
    list.forEach((row, index) => {
      const id = tableTreeRowId(row, index, options.track, parentId);
      const children = options.children(row, id);
      const expandable = options.hasChildren ? options.hasChildren(row) : !!children?.length;
      const expanded = expandable && options.expanded.has(id);
      rows.push({
        row,
        id,
        level,
        tree: {
          parentId,
          posinset: index + 1,
          setsize: list.length,
          expandable,
          expanded,
          state: options.states.get(id) ?? 'idle',
        },
      });
      if (expanded && children) {
        walk(children, level + 1, id);
      }
    });
  };
  walk(options.data, 1, null);
  return rows;
}

/** Ids of every row that has children in the data or already loaded, for `expandAllRows()`. */
export function tableTreeParentIds(options: Omit<ElTableTreeOptions, 'expanded' | 'states'>): string[] {
  const ids: string[] = [];
  const walk = (list: readonly object[], parentId: string | null) => {
    list.forEach((row, index) => {
      const id = tableTreeRowId(row, index, options.track, parentId);
      const children = options.children(row, id);
      if (children?.length) {
        ids.push(id);
        walk(children, id);
      }
    });
  };
  walk(options.data, null);
  return ids;
}

/**
 * `tableApplyQuery` for nested rows: filters each level and keeps a parent when it matches or any
 * of its children do, then sorts each level by itself. Parents with filtered children are copies.
 */
export function tableApplyTreeQuery<T extends object>(
  rows: readonly T[],
  query: ElTableQuery,
  types: Readonly<Record<string, ElTableFilterType>>,
  childrenKey = 'children',
): T[] {
  const filterOnly: ElTableQuery = { sort: null, filters: query.filters };
  const sortOnly: ElTableQuery = { sort: query.sort, filters: {} };
  const visit = (list: readonly T[]): T[] => {
    const kept: T[] = [];
    for (const row of list) {
      const children = (row as Record<string, unknown>)[childrenKey];
      const keptChildren = Array.isArray(children) ? visit(children as T[]) : null;
      const matches = tableApplyQuery([row], filterOnly, types).length === 1;
      if (matches || keptChildren?.length) {
        kept.push(keptChildren ? ({ ...row, [childrenKey]: keptChildren } as T) : row);
      }
    }
    return tableApplyQuery(kept, sortOnly, types);
  };
  return visit(rows);
}
