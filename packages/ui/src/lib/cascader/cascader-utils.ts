/** One option of a cascader. Options with `children` (or `hasChildren`) open a column. */
export interface ElCascaderOption {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly ElCascaderOption[];
  /** Has children that the `loader` fetches the first time the option opens. */
  readonly hasChildren?: boolean;
  readonly disabled?: boolean;
}

/** A leaf option with the options that lead to it, as search lists it. */
export interface ElCascaderPath {
  /** Id of the leaf: the value a pick writes. */
  readonly id: string;
  /** Every option from the first column to the leaf. */
  readonly options: readonly ElCascaderOption[];
  /** True when the leaf or any option on the way is disabled. */
  readonly disabled: boolean;
}

/** True when the option opens another column. */
export function isCascaderParent(option: ElCascaderOption): boolean {
  return (
    !!option.children?.length || (!!option.hasChildren && !option.children)
  );
}

/** `options` with the children a loader returned put under their parents. */
export function withLoadedOptions(
  options: readonly ElCascaderOption[],
  loaded: ReadonlyMap<string, readonly ElCascaderOption[]>,
): readonly ElCascaderOption[] {
  if (loaded.size === 0) {
    return options;
  }
  return options.map((option) => {
    const children = option.children ?? loaded.get(option.id);
    if (!children) {
      return option;
    }
    return { ...option, children: withLoadedOptions(children, loaded) };
  });
}

/** The options from the first column down to the option with `id`, or `[]` when it is not loaded. */
export function findCascaderPath(
  options: readonly ElCascaderOption[],
  id: string,
): ElCascaderOption[] {
  for (const option of options) {
    if (option.id === id) {
      return [option];
    }
    if (option.children?.length) {
      const rest = findCascaderPath(option.children, id);
      if (rest.length) {
        return [option, ...rest];
      }
    }
  }
  return [];
}

/**
 * Every loaded leaf whose path contains `query` in any label, in any case, in the order
 * the columns show them. An empty query returns no paths.
 */
export function searchCascaderPaths(
  options: readonly ElCascaderOption[],
  query: string,
): ElCascaderPath[] {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) {
    return [];
  }
  const found: ElCascaderPath[] = [];
  const walk = (
    list: readonly ElCascaderOption[],
    trail: readonly ElCascaderOption[],
    matched: boolean,
    disabled: boolean,
  ): void => {
    for (const option of list) {
      const path = [...trail, option];
      const hit = matched || option.label.toLocaleLowerCase().includes(needle);
      const off = disabled || !!option.disabled;
      if (option.children?.length) {
        walk(option.children, path, hit, off);
      } else if (hit && !option.hasChildren) {
        found.push({ id: option.id, options: path, disabled: off });
      }
    }
  };
  walk(options, [], false, false);
  return found;
}

/** The labels of `options` joined with `separator`, such as "Sweden / Skåne / Malmö". */
export function cascaderPathLabel(
  options: readonly ElCascaderOption[],
  separator = ' / ',
): string {
  return options.map((option) => option.label).join(separator);
}

export type ElCascaderSize = 'sm' | 'md' | 'lg';
export type ElCascaderValue = string | string[];

/** Loads the children of an option the first time it opens. */
export type ElCascaderLoader = (
  option: ElCascaderOption,
) => Promise<readonly ElCascaderOption[]>;

/** A validation error as Angular signal forms pass it to a control. */
export interface ElCascaderError {
  readonly kind: string;
  readonly message?: string;
}

/** The index the arrow, Home and End keys move to in a list of `length` items, or -1 for other keys. */
export function cascaderListStep(
  key: string,
  index: number,
  length: number,
): number {
  switch (key) {
    case 'ArrowDown':
      return Math.min(index + 1, length - 1);
    case 'ArrowUp':
      return Math.max(index - 1, 0);
    case 'Home':
      return 0;
    case 'End':
      return length - 1;
    default:
      return -1;
  }
}
