import { computed, effect, signal, untracked, type ModelSignal, type Signal } from '@angular/core';
import {
  tableTreeParentIds,
  tableTreeRows,
  type ElTableChildrenLoader,
  type ElTableTreeRow,
} from './table-tree-data';

/** The inputs of `ElTable` that the tree reads. */
export interface ElTableTreeHost {
  data: Signal<readonly object[]>;
  track: Signal<string>;
  childrenKey: Signal<string>;
  hasChildren: Signal<((row: object) => boolean) | null>;
  loadChildren: Signal<ElTableChildrenLoader | null>;
  expandedRows: ModelSignal<readonly string[]>;
  /** Names a row in messages: "Marketing". */
  rowName: (row: object) => string;
}

/**
 * Tree state of a table with `childrenKey`: the visible rows, opening and closing, and children
 * loaded with `loadChildren`, kept by row id so a row that closes and opens again does not reload.
 */
export function tableTree(host: ElTableTreeHost) {
  const loaded = signal<ReadonlyMap<string, readonly object[]>>(new Map());
  const states = signal<ReadonlyMap<string, 'loading' | 'error'>>(new Map());
  const message = signal('');
  const expanded = computed(() => new Set(host.expandedRows()));

  const children = (row: object, id: string): readonly object[] | null => {
    const own = (row as Record<string, unknown>)[host.childrenKey()];
    return Array.isArray(own) ? own : (loaded().get(id) ?? null);
  };

  /** The visible rows, or null without `childrenKey`. */
  const rows = computed<ElTableTreeRow[] | null>(() =>
    host.childrenKey()
      ? tableTreeRows({
          data: host.data(),
          track: host.track(),
          children,
          hasChildren: host.hasChildren(),
          expanded: expanded(),
          states: states(),
        })
      : null,
  );

  const setState = (id: string, state: 'loading' | 'error' | null) =>
    states.update((current) => {
      const next = new Map(current);
      if (state) {
        next.set(id, state);
      } else {
        next.delete(id);
      }
      return next;
    });

  function load(entry: ElTableTreeRow): void {
    const loader = host.loadChildren();
    if (!loader || entry.tree.state === 'loading') {
      return;
    }
    const name = host.rowName(entry.row);
    setState(entry.id, 'loading');
    message.set(`Loading rows under ${name}`);
    loader(entry.row).then(
      (list) => {
        loaded.update((current) => new Map(current).set(entry.id, list));
        setState(entry.id, null);
        message.set(`${list.length} ${list.length === 1 ? 'row' : 'rows'} under ${name}`);
      },
      () => {
        setState(entry.id, 'error');
        message.set(`Could not load the rows under ${name}`);
      },
    );
  }

  // Open rows whose children are not known yet load them, also when opened from outside.
  effect(() => {
    const pending = (rows() ?? []).filter(
      (entry) =>
        entry.tree.expanded &&
        entry.tree.state === 'idle' &&
        children(entry.row, entry.id) === null,
    );
    untracked(() => pending.forEach(load));
  });

  const find = (id: string) => rows()?.find((entry) => entry.id === id);

  return {
    rows,
    message,
    /** Opens or closes a row; `open` forces a side. */
    toggle(id: string, open?: boolean): void {
      const entry = find(id);
      if (!entry?.tree.expandable) {
        return;
      }
      const next = open ?? !entry.tree.expanded;
      if (next === entry.tree.expanded) {
        return;
      }
      const current = host.expandedRows();
      host.expandedRows.set(next ? [...current, id] : current.filter((item) => item !== id));
    },
    /** Tries again after `loadChildren` failed. */
    retry(id: string): void {
      const entry = find(id);
      if (entry) {
        setState(id, null);
        load({ ...entry, tree: { ...entry.tree, state: 'idle' } });
      }
    },
    /** Opens every row whose children are in the data or already loaded. */
    expandAll(): void {
      host.expandedRows.set(
        tableTreeParentIds({
          data: host.data(),
          track: host.track(),
          children,
          hasChildren: host.hasChildren(),
        }),
      );
    },
  };
}
