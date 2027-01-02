import { computed, type Signal } from '@angular/core';
import type { ElCascader } from './cascader';
import {
  cascaderPathLabel,
  findCascaderPath,
  type ElCascaderOption,
  type ElCascaderValue,
} from './cascader-utils';

/** The inputs the selection reads. */
export type CascaderSelectionInputs = Pick<
  ElCascader,
  'value' | 'multiple' | 'placeholder' | 'separator'
>;

/**
 * What `el-cascader` has picked: the ids in `value`, their paths and labels, the text of
 * the field, and the count of picks under a parent with `multiple`.
 */
export function cascaderSelection(
  cascader: CascaderSelectionInputs,
  all: Signal<readonly ElCascaderOption[]>,
) {
  const ids = computed((): string[] => {
    const value = cascader.value() as ElCascaderValue | null | undefined;
    if (Array.isArray(value)) {
      return value;
    }
    return value === '' || value == null ? [] : [value];
  });

  const set = computed(() => new Set(ids()));

  const has = (id: string): boolean => set().has(id);

  const pathLabel = (options: readonly ElCascaderOption[]): string =>
    cascaderPathLabel(options, cascader.separator());

  /** The picked ids without `id`, as a multiple pick writes them after removing it. */
  const without = (id: string): string[] =>
    ids().filter((value) => value !== id);

  const items = computed(() =>
    ids().map((id) => {
      const path = findCascaderPath(all(), id);
      return {
        id,
        label: path[path.length - 1]?.label ?? id,
        path: path.length ? pathLabel(path) : id,
      };
    }),
  );

  const triggerText = computed(() => {
    if (cascader.multiple()) {
      const count = ids().length;
      return count === 0 ? cascader.placeholder() : `${count} selected`;
    }
    return items()[0]?.path ?? cascader.placeholder();
  });

  const isPlaceholder = computed(() => ids().length === 0);

  /** Number of picks under a parent, shown beside it with `multiple`. */
  function pickedUnder(option: ElCascaderOption): number {
    if (!cascader.multiple()) {
      return 0;
    }
    let count = 0;
    for (const id of ids()) {
      const path = findCascaderPath(all(), id);
      if (path.slice(0, -1).some((step) => step.id === option.id)) {
        count++;
      }
    }
    return count;
  }

  return {
    ids,
    has,
    pathLabel,
    without,
    items,
    triggerText,
    isPlaceholder,
    pickedUnder,
  };
}

export type CascaderSelection = ReturnType<typeof cascaderSelection>;
