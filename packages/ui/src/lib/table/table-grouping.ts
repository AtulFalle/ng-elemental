import { computed, type ModelSignal, type Signal } from '@angular/core';
import type { ElTableColumn } from './table-column';
import {
  tableGroupItems,
  tableGroupKeys,
  tableGroupRows,
  type ElTableAggregate,
  type ElTableBodyItem,
} from './table-group';
import { tableSameList } from './table-layout';
import { tableRowId } from './table-virtual';

/** The inputs of `ElTable` that grouping reads. */
export interface ElTableGroupingHost {
  data: Signal<readonly object[]>;
  track: Signal<string>;
  groupBy: Signal<string | readonly string[]>;
  collapsedGroups: ModelSignal<readonly string[]>;
}

/**
 * Grouping state of a table: the group tree, the rows the body shows, and folding. The tree is
 * rebuilt only when the rows, the fields or a column's `aggregate` change; folding only
 * re-flattens it.
 */
export function tableGrouping(
  host: ElTableGroupingHost,
  columns: Signal<readonly ElTableColumn[]>,
) {
  const fields = computed(
    () => {
      const groupBy = host.groupBy();
      return typeof groupBy === 'string'
        ? groupBy
          ? [groupBy]
          : []
        : [...groupBy];
    },
    { equal: tableSameList },
  );

  const aggregates = computed(
    () =>
      columns()
        .map((column) => [column.name(), column.aggregate()] as const)
        .filter(
          (entry): entry is readonly [string, ElTableAggregate] => !!entry[1],
        ),
    {
      equal: (a, b) =>
        a.length === b.length &&
        a.every((entry, i) => entry[0] === b[i][0] && entry[1] === b[i][1]),
    },
  );

  /** Null without `groupBy`. */
  const grouping = computed(() =>
    fields().length === 0
      ? null
      : tableGroupRows({
          data: host.data(),
          fields: fields(),
          track: host.track(),
          aggregates: aggregates(),
        }),
  );

  const collapsed = computed(() => new Set(host.collapsedGroups()));

  /** Every row the body can show, in order: group rows and the rows of open groups, or just `data`. */
  const bodyItems = computed<readonly ElTableBodyItem[]>(() => {
    const tree = grouping();
    if (tree) {
      return tableGroupItems(tree.groups, collapsed());
    }
    const track = host.track();
    return host.data().map((row, index) => ({
      kind: 'row' as const,
      row,
      index,
      level: 0,
      id: tableRowId(row, index, track),
    }));
  });

  const isCollapsed = (key: string) => collapsed().has(key);

  return {
    grouping,
    bodyItems,
    isCollapsed,
    /** Folds or unfolds one group; `open` forces a side. */
    toggle(key: string, open = isCollapsed(key)): void {
      if (open === !isCollapsed(key)) {
        return;
      }
      const current = host.collapsedGroups();
      host.collapsedGroups.set(
        open ? current.filter((item) => item !== key) : [...current, key],
      );
    },
    collapseAll(): void {
      host.collapsedGroups.set(tableGroupKeys(grouping()?.groups ?? []));
    },
  };
}
