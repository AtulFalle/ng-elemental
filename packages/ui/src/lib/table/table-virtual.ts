export interface ElTableVirtualWindow {
  start: number;
  end: number;
  padStart: number;
  padEnd: number;
}

export function tableVirtualWindow(options: {
  scrollTop: number;
  viewportHeight: number;
  itemCount: number;
  itemHeight: number;
  overscan?: number;
}): ElTableVirtualWindow {
  const itemHeight = Math.max(1, options.itemHeight);
  const itemCount = Math.max(0, Math.floor(options.itemCount));
  const overscan = Math.max(0, Math.floor(options.overscan ?? 5));
  const viewportHeight = Math.max(0, options.viewportHeight);
  const scrollTop = Math.max(0, options.scrollTop);

  if (itemCount === 0) {
    return { start: 0, end: 0, padStart: 0, padEnd: 0 };
  }

  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visible = Math.max(1, Math.ceil(viewportHeight / itemHeight));
  const end = Math.min(itemCount, start + visible + overscan * 2);

  return {
    start,
    end,
    padStart: start * itemHeight,
    padEnd: Math.max(0, (itemCount - end) * itemHeight),
  };
}

export function tableCellText(row: object, name: string): string {
  const value = (row as Record<string, unknown>)[name];
  if (value == null) {
    return '';
  }
  return String(value);
}

export function tableRowId(
  row: object,
  index: number,
  track: string,
): string {
  const value = (row as Record<string, unknown>)[track];
  if (value == null) {
    return String(index);
  }
  return String(value);
}

/**
 * Shift + click: every row id from `anchor` to `index` (in data order) is added to or
 * removed from `selection`, depending on `checked`.
 */
export function tableSelectRange(options: {
  ids: readonly string[];
  selection: readonly string[];
  anchor: number;
  index: number;
  checked: boolean;
}): string[] {
  const from = Math.max(0, Math.min(options.anchor, options.index));
  const to = Math.min(options.ids.length - 1, Math.max(options.anchor, options.index));
  const range = options.ids.slice(from, to + 1);
  if (options.checked) {
    const next = [...options.selection];
    for (const id of range) {
      if (!next.includes(id)) {
        next.push(id);
      }
    }
    return next;
  }
  const remove = new Set(range);
  return options.selection.filter((id) => !remove.has(id));
}
