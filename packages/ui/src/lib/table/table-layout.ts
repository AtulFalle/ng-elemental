/**
 * How the user arranged the columns: order, widths and hidden columns. A plain object, so it can
 * be saved to `localStorage` or a user profile and passed back to `[(layout)]` on the next visit.
 */
export interface ElTableLayout {
  /** Column names in display order. Columns missing from the list follow, in their template order. */
  readonly order?: readonly string[];
  /** Widths in CSS pixels by column name, set by dragging or with the arrow keys. */
  readonly widths?: Readonly<Record<string, number>>;
  /** Hidden column names. The same list `el-column-selector` edits through `hidden`. */
  readonly hidden?: readonly string[];
}

/** Width given to a column shown after the others were sized, when it has no saved width. */
export const TABLE_DEFAULT_COLUMN_WIDTH = 160;

/**
 * Column names in display order: those listed in `order` first, in that order, then the rest as
 * they appear in the template. Names in `order` that no longer exist are dropped.
 */
export function tableLayoutOrder(
  names: readonly string[],
  order: readonly string[] | undefined,
): string[] {
  if (!order?.length) {
    return [...names];
  }
  const known = new Set(names);
  const listed = order.filter(
    (name, index) => known.has(name) && order.indexOf(name) === index,
  );
  const seen = new Set(listed);
  return [...listed, ...names.filter((name) => !seen.has(name))];
}

/**
 * Moves `name` next to `target`, before or after it. Returns the full order, or the same order
 * when either name is missing or they are the same column.
 */
export function tableMoveColumn(
  order: readonly string[],
  name: string,
  target: string,
  side: 'before' | 'after',
): string[] {
  if (name === target || !order.includes(name) || !order.includes(target)) {
    return [...order];
  }
  const next = order.filter((item) => item !== name);
  const at = next.indexOf(target) + (side === 'after' ? 1 : 0);
  next.splice(at, 0, name);
  return next;
}

/** Keeps a width between the column's minimum and a sane maximum, in whole pixels. */
export function tableClampWidth(
  width: number,
  min: number,
  max = 1200,
): number {
  return Math.round(Math.min(Math.max(width, min), Math.max(min, max)));
}

/** Two string lists with the same items in the same order. */
export function tableSameList(
  a: readonly string[] | undefined,
  b: readonly string[] | undefined,
): boolean {
  const left = a ?? [];
  const right = b ?? [];
  return (
    left.length === right.length &&
    left.every((item, index) => item === right[index])
  );
}
