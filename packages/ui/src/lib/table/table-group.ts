import type { ElTableTreeInfo } from './table-tree-data';
import { tableCellText, tableRowId } from './table-virtual';

/** Totals a group's rows for one column: the rows of the group and the column name. */
export type ElTableAggregateFn = (
  rows: readonly object[],
  name: string,
) => string | number | null;

/** What a group row shows under a column: a built-in total or your own function. */
export type ElTableAggregate =
  'sum' | 'avg' | 'min' | 'max' | 'count' | ElTableAggregateFn;

/** A data row as the body renders it: its position in the grouped order and its id. */
export interface ElTableLeaf {
  row: object;
  index: number;
  id: string;
}

export interface ElTableGroup {
  /** `tableGroupKey` of the values from the top group down to this one. */
  key: string;
  /** Field the group is made by. */
  field: string;
  /** Text of the grouped value, or `''` for an empty one. */
  value: string;
  /** 1 for the top groups, 2 for the groups inside them, and so on. */
  level: number;
  /** Position among its sibling groups, from 1, and how many siblings there are. */
  posinset: number;
  setsize: number;
  /** Ids of every row in the group, nested groups included. */
  ids: readonly string[];
  /** Totals by column name, as text. */
  totals: Readonly<Record<string, string>>;
  /** Groups inside this one, or none at the last level. */
  groups: readonly ElTableGroup[];
  /** Rows of the group, at the last level. */
  leaves: readonly ElTableLeaf[];
}

export type ElTableBodyItem =
  | { kind: 'group'; id: string; group: ElTableGroup }
  | (ElTableLeaf & { kind: 'row'; level: number; tree?: ElTableTreeInfo });

export interface ElTableGrouping {
  groups: readonly ElTableGroup[];
  /** Every row in grouped order. Its `index` is the position in this list. */
  leaves: readonly ElTableLeaf[];
}

/** Key of a group from the values of its path, such as `tableGroupKey(['Europe', 'Germany'])`. */
export function tableGroupKey(path: readonly string[]): string {
  return JSON.stringify(path);
}

const totalFormat = { maximumFractionDigits: 2 } as const;

/** The total `aggregate` gives for `rows` in column `name`, as shown in a group row. */
export function tableAggregate(
  rows: readonly object[],
  name: string,
  aggregate: ElTableAggregate,
): string {
  if (typeof aggregate === 'function') {
    const value = aggregate(rows, name);
    return typeof value === 'number'
      ? value.toLocaleString(undefined, totalFormat)
      : (value ?? '');
  }
  if (aggregate === 'count') {
    return rows.length.toLocaleString();
  }
  const values: number[] = [];
  for (const row of rows) {
    const raw = (row as Record<string, unknown>)[name];
    const value =
      raw === null || raw === '' || raw === undefined ? NaN : Number(raw);
    if (Number.isFinite(value)) {
      values.push(value);
    }
  }
  if (values.length === 0) {
    return '';
  }
  const sum = values.reduce((total, value) => total + value, 0);
  const result =
    aggregate === 'sum'
      ? sum
      : aggregate === 'avg'
        ? sum / values.length
        : aggregate === 'min'
          ? values.reduce((low, value) => Math.min(low, value))
          : values.reduce((high, value) => Math.max(high, value));
  return result.toLocaleString(undefined, totalFormat);
}

/**
 * Groups `data` by `fields`, one level per field. Groups come in the order their first row
 * comes in `data`, and rows keep their order inside a group.
 */
export function tableGroupRows(options: {
  data: readonly object[];
  fields: readonly string[];
  track: string;
  aggregates: readonly (readonly [string, ElTableAggregate])[];
}): ElTableGrouping {
  const { fields, track, aggregates } = options;
  const items = options.data.map((row, index) => ({
    row,
    id: tableRowId(row, index, track),
  }));
  const leaves: ElTableLeaf[] = [];

  const build = (
    rows: readonly { row: object; id: string }[],
    depth: number,
    path: readonly string[],
  ): ElTableGroup[] => {
    const field = fields[depth];
    const buckets = new Map<string, { row: object; id: string }[]>();
    for (const item of rows) {
      const value = tableCellText(item.row, field);
      const bucket = buckets.get(value);
      if (bucket) {
        bucket.push(item);
      } else {
        buckets.set(value, [item]);
      }
    }
    const last = depth === fields.length - 1;
    let posinset = 0;
    return Array.from(buckets, ([value, bucket]) => {
      const groupPath = [...path, value];
      const groups = last ? [] : build(bucket, depth + 1, groupPath);
      const own = last
        ? bucket.map((item) => {
            const leaf = { row: item.row, id: item.id, index: leaves.length };
            leaves.push(leaf);
            return leaf;
          })
        : [];
      const groupRows = bucket.map((item) => item.row);
      const totals: Record<string, string> = {};
      for (const [name, aggregate] of aggregates) {
        totals[name] = tableAggregate(groupRows, name, aggregate);
      }
      posinset += 1;
      return {
        key: tableGroupKey(groupPath),
        field,
        value,
        level: depth + 1,
        posinset,
        setsize: buckets.size,
        ids: bucket.map((item) => item.id),
        totals,
        groups,
        leaves: own,
      };
    });
  };

  return { groups: fields.length ? build(items, 0, []) : [], leaves };
}

/** Group rows and the rows under the open ones, in the order the body shows them. */
export function tableGroupItems(
  groups: readonly ElTableGroup[],
  collapsed: ReadonlySet<string>,
): ElTableBodyItem[] {
  const items: ElTableBodyItem[] = [];
  const walk = (list: readonly ElTableGroup[]) => {
    for (const group of list) {
      items.push({ kind: 'group', id: `group:${group.key}`, group });
      if (collapsed.has(group.key)) {
        continue;
      }
      walk(group.groups);
      for (const leaf of group.leaves) {
        items.push({ ...leaf, kind: 'row', level: group.level + 1 });
      }
    }
  };
  walk(groups);
  return items;
}

/** Every group key in the tree, top groups first. */
export function tableGroupKeys(groups: readonly ElTableGroup[]): string[] {
  return groups.flatMap((group) => [
    group.key,
    ...tableGroupKeys(group.groups),
  ]);
}

/** Whether all, some or none of a group's rows are selected. */
export function tableGroupChecked(
  ids: readonly string[],
  selected: ReadonlySet<string>,
): 'all' | 'some' | 'none' {
  let count = 0;
  for (const id of ids) {
    if (selected.has(id)) {
      count += 1;
    }
  }
  return count === 0 ? 'none' : count === ids.length ? 'all' : 'some';
}

/** `selection` with `ids` added (`checked`) or removed. */
export function tableToggleIds(
  selection: readonly string[],
  ids: readonly string[],
  checked: boolean,
): string[] {
  if (checked) {
    const have = new Set(selection);
    return [...selection, ...ids.filter((id) => !have.has(id))];
  }
  const remove = new Set(ids);
  return selection.filter((id) => !remove.has(id));
}
