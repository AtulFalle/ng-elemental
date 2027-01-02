import { computed, signal, type Signal } from '@angular/core';
import type { ElCascader } from './cascader';
import {
  isCascaderParent,
  searchCascaderPaths,
  withLoadedOptions,
  type ElCascaderOption,
} from './cascader-utils';

/** One column of the open list: the root options, or the children of an opened option. */
export interface ElCascaderColumn {
  readonly parent: ElCascaderOption | null;
  readonly options: readonly ElCascaderOption[];
  readonly label: string;
  readonly loading: boolean;
}

/** The inputs the columns read. */
export type CascaderColumnsInputs = Pick<
  ElCascader,
  'options' | 'ariaLabel' | 'loader' | 'emptyText'
>;

/** How a call to `load` ended. */
export type CascaderLoadResult = 'loaded' | 'failed' | 'skipped';

/**
 * What the list of `el-cascader` shows: the options with the children the loader returned,
 * one column per opened option, the columns on screen, the Back label of the compact list,
 * and the full paths the search finds.
 */
export function cascaderColumns(
  cascader: CascaderColumnsInputs,
  activePath: Signal<readonly string[]>,
  compact: Signal<boolean>,
  query: Signal<string>,
) {
  const loaded = signal<ReadonlyMap<string, readonly ElCascaderOption[]>>(
    new Map(),
  );
  const loadingIds = signal<readonly string[]>([]);

  /** `options` with the children the loader returned. */
  const all = computed(() => withLoadedOptions(cascader.options(), loaded()));

  const columns = computed((): ElCascaderColumn[] => {
    const list: ElCascaderColumn[] = [
      {
        parent: null,
        options: all(),
        label: cascader.ariaLabel() || 'Options',
        loading: false,
      },
    ];
    for (const id of activePath()) {
      const parent = list[list.length - 1].options.find(
        (option) => option.id === id,
      );
      if (!parent || !isCascaderParent(parent)) {
        break;
      }
      list.push({
        parent,
        options: parent.children ?? [],
        label: parent.label,
        loading: loadingIds().includes(parent.id),
      });
    }
    return list;
  });

  /** In compact mode only the deepest column shows. */
  const visible = computed(() => {
    const list = columns().map((column, index) => ({ column, index }));
    return compact() ? list.slice(-1) : list;
  });

  const backLabel = computed(() => {
    const list = columns();
    const previous = list[list.length - 2];
    return previous ? `Back to ${previous.label}` : '';
  });

  const searching = computed(() => query().trim().length > 0);

  const results = computed(() => searchCascaderPaths(all(), query()));

  /** What the live region says about the search: the number of matches, or `emptyText`. */
  const searchStatus = computed(() => {
    if (!searching()) {
      return '';
    }
    const count = results().length;
    if (count === 0) {
      return cascader.emptyText();
    }
    return count === 1 ? '1 match' : `${count} matches`;
  });

  /**
   * Fetches the children of `option` with the `loader`. Skipped when there is no loader or
   * the same option is loading already; a failed load keeps nothing, so the next try reruns it.
   */
  async function load(option: ElCascaderOption): Promise<CascaderLoadResult> {
    const loader = cascader.loader();
    if (!loader || loadingIds().includes(option.id)) {
      return 'skipped';
    }
    loadingIds.update((ids) => [...ids, option.id]);
    try {
      const children = await loader(option);
      loaded.update((map) => new Map(map).set(option.id, children));
      return 'loaded';
    } catch {
      return 'failed';
    } finally {
      loadingIds.update((ids) => ids.filter((id) => id !== option.id));
    }
  }

  return {
    all,
    columns,
    visible,
    backLabel,
    searching,
    results,
    searchStatus,
    load,
  };
}

export type CascaderColumns = ReturnType<typeof cascaderColumns>;
