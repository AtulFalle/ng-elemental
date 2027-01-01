/** The kind of a JSON value, as the viewer colours and describes it. */
export type ElJsonKind =
  'object' | 'array' | 'string' | 'number' | 'boolean' | 'null' | 'undefined';

/** One step of a path: an object key or an array index. */
export type ElJsonPathSegment = string | number;

/** A visible row of the viewer: a value, or a page of a long array or object. */
export interface ElJsonRow {
  /** Stable id built from the path, so expanded state survives re-renders. */
  readonly id: string;
  /** Id of the row this one sits under, or `null` for the root. */
  readonly parentId: string | null;
  /** `aria-level`: the root is 1. Pages count as a level of their own. */
  readonly level: number;
  /** Path from the root to this value. A page row has its container's path. */
  readonly path: readonly ElJsonPathSegment[];
  /** The key or index shown before the value, or `null` for the root. */
  readonly key: ElJsonPathSegment | null;
  /** `page` for a group of up to `pageSize` children of a long container. */
  readonly kind: ElJsonKind | 'page';
  readonly value: unknown;
  /** Number of children of an object or array, otherwise 0. */
  readonly size: number;
  readonly expandable: boolean;
  readonly expanded: boolean;
  readonly posInSet: number;
  readonly setSize: number;
  /** For a page row: the first and last index it holds, counted from 0. */
  readonly page: { readonly start: number; readonly end: number } | null;
}

export interface ElJsonFlattenOptions {
  /** Containers nested less deeply than this start open. The root is depth 0. */
  readonly expandDepth: number;
  /** Containers with more children than this are split into pages. */
  readonly pageSize: number;
  /** Rows opened or closed by the user, by id. Overrides `expandDepth`. */
  readonly toggled: ReadonlyMap<string, boolean>;
}

export function jsonKind(value: unknown): ElJsonKind {
  if (value === null) {
    return 'null';
  }
  if (Array.isArray(value)) {
    return 'array';
  }
  switch (typeof value) {
    case 'string':
      return 'string';
    case 'number':
    case 'bigint':
      return 'number';
    case 'boolean':
      return 'boolean';
    case 'undefined':
      return 'undefined';
    case 'object':
      return 'object';
    default:
      return 'string';
  }
}

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

/**
 * A path as JavaScript accessors from `$`, the root:
 * `$.user.roles[0]`, `$["first name"]`.
 */
export function formatJsonPath(path: readonly ElJsonPathSegment[]): string {
  let out = '$';
  for (const segment of path) {
    if (typeof segment === 'number') {
      out += `[${segment}]`;
    } else if (IDENTIFIER.test(segment)) {
      out += `.${segment}`;
    } else {
      out += `[${JSON.stringify(segment)}]`;
    }
  }
  return out;
}

/** The text that "copy value" puts on the clipboard. Strings are copied as they are. */
export function jsonCopyText(value: unknown): string {
  switch (jsonKind(value)) {
    case 'string':
      return value as string;
    case 'undefined':
      return 'undefined';
    case 'number':
    case 'boolean':
    case 'null':
      return String(value);
    default:
      return JSON.stringify(
        value,
        (_key, inner) => (typeof inner === 'bigint' ? inner.toString() : inner),
        2,
      );
  }
}

/** Number of children an object or array has. */
export function jsonSize(value: unknown): number {
  const kind = jsonKind(value);
  if (kind === 'array') {
    return (value as unknown[]).length;
  }
  if (kind === 'object') {
    return Object.keys(value as object).length;
  }
  return 0;
}

function childKeys(value: unknown): ElJsonPathSegment[] {
  if (Array.isArray(value)) {
    return value.map((_item, index) => index);
  }
  return Object.keys(value as object);
}

function childValue(value: unknown, key: ElJsonPathSegment): unknown {
  return (value as Record<string | number, unknown>)[key];
}

function nodeId(path: readonly ElJsonPathSegment[]): string {
  return JSON.stringify(path);
}

/**
 * The rows to show, in order: open containers list their children below
 * them, closed ones hide them. Children of a closed row are never visited,
 * so a large value costs only what is open.
 */
export function flattenJson(
  value: unknown,
  options: ElJsonFlattenOptions,
): ElJsonRow[] {
  const rows: ElJsonRow[] = [];
  const pageSize = Math.max(1, Math.floor(options.pageSize));
  const seen = new Set<unknown>();

  const isOpen = (id: string, fallback: boolean) =>
    options.toggled.get(id) ?? fallback;

  const visit = (
    current: unknown,
    path: readonly ElJsonPathSegment[],
    key: ElJsonPathSegment | null,
    depth: number,
    level: number,
    parentId: string | null,
    posInSet: number,
    setSize: number,
  ): void => {
    const kind = jsonKind(current);
    const container = kind === 'object' || kind === 'array';
    // A value that contains itself is shown once and not opened again.
    const circular = container && seen.has(current);
    const size = container ? jsonSize(current) : 0;
    const expandable = container && size > 0 && !circular;
    const id = nodeId(path);
    const expanded = expandable && isOpen(id, depth < options.expandDepth);
    rows.push({
      id,
      parentId,
      level,
      path,
      key,
      kind,
      value: current,
      size,
      expandable,
      expanded,
      posInSet,
      setSize,
      page: null,
    });
    if (!expanded) {
      return;
    }
    seen.add(current);
    const keys = childKeys(current);
    if (keys.length <= pageSize) {
      keys.forEach((childKey, index) =>
        visit(
          childValue(current, childKey),
          [...path, childKey],
          childKey,
          depth + 1,
          level + 1,
          id,
          index + 1,
          keys.length,
        ),
      );
    } else {
      const pages = Math.ceil(keys.length / pageSize);
      for (let p = 0; p < pages; p++) {
        const start = p * pageSize;
        const end = Math.min(keys.length, start + pageSize) - 1;
        const pageId = `${id}#${start}`;
        const pageOpen = isOpen(
          pageId,
          p === 0 && depth + 1 < options.expandDepth,
        );
        rows.push({
          id: pageId,
          parentId: id,
          level: level + 1,
          path,
          key: null,
          kind: 'page',
          value: current,
          size: end - start + 1,
          expandable: true,
          expanded: pageOpen,
          posInSet: p + 1,
          setSize: pages,
          page: { start, end },
        });
        if (pageOpen) {
          for (let index = start; index <= end; index++) {
            const childKey = keys[index];
            visit(
              childValue(current, childKey),
              [...path, childKey],
              childKey,
              depth + 1,
              level + 2,
              pageId,
              index - start + 1,
              end - start + 1,
            );
          }
        }
      }
    }
    seen.delete(current);
  };

  visit(value, [], null, 0, 1, null, 1, 1);
  return rows;
}
