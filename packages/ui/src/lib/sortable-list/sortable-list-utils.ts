/** Vertical extent of one row, measured when a pointer drag starts. */
export interface ElSortableRect {
  top: number;
  height: number;
}

/** Returns a copy of `items` with the entry at `from` moved to `to`. */
export function moveSortableItem<T>(
  items: readonly T[],
  from: number,
  to: number,
): T[] {
  const next = [...items];
  if (
    from === to ||
    from < 0 ||
    from >= next.length ||
    to < 0 ||
    to >= next.length
  ) {
    return next;
  }
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/**
 * Index the dragged row would land on when its centre has moved `dy` pixels
 * from where it started. A row is passed once the dragged centre crosses that
 * row's midpoint.
 */
export function sortableTargetIndex(
  rects: readonly ElSortableRect[],
  from: number,
  dy: number,
): number {
  const dragged = rects[from];
  if (!dragged) {
    return from;
  }
  const centre = dragged.top + dragged.height / 2 + dy;
  let target = from;
  for (let i = from + 1; i < rects.length; i++) {
    if (centre > rects[i].top + rects[i].height / 2) {
      target = i;
    }
  }
  for (let i = from - 1; i >= 0; i--) {
    if (centre < rects[i].top + rects[i].height / 2) {
      target = i;
    }
  }
  return target;
}

/**
 * Vertical offset for row `index` while the row at `from` is dragged over
 * `target`. Rows between the two make room by `step` pixels.
 */
export function sortableShift(
  index: number,
  from: number,
  target: number,
  step: number,
): number {
  if (index > from && index <= target) {
    return -step;
  }
  if (index < from && index >= target) {
    return step;
  }
  return 0;
}

/**
 * Index a row from another list would be inserted at when its centre sits at
 * `centre` (a clientY value) over a list whose rows measure `rects`.
 */
export function sortableInsertIndex(
  rects: readonly ElSortableRect[],
  centre: number,
): number {
  let index = 0;
  for (const rect of rects) {
    if (centre > rect.top + rect.height / 2) {
      index++;
    }
  }
  return index;
}

/**
 * Moves the entry at `from` in `source` to `to` in `target`. Returns new
 * copies of both arrays; the inputs are left untouched. `to` is clamped to
 * the end of the target.
 */
export function transferSortableItem<T>(
  source: readonly T[],
  target: readonly T[],
  from: number,
  to: number,
): { source: T[]; target: T[] } {
  const nextSource = [...source];
  const nextTarget = [...target];
  if (from < 0 || from >= nextSource.length) {
    return { source: nextSource, target: nextTarget };
  }
  const [moved] = nextSource.splice(from, 1);
  nextTarget.splice(Math.max(0, Math.min(to, nextTarget.length)), 0, moved);
  return { source: nextSource, target: nextTarget };
}

/**
 * Pixels per frame to scroll a container while a row is dragged at `position`
 * along one axis of a container spanning `start`–`end`. Negative scrolls
 * towards `start`. Zero unless the pointer is within `edge` of either side;
 * the speed grows to `max` at the side and stays there beyond it.
 */
export function sortableEdgeSpeed(
  position: number,
  start: number,
  end: number,
  edge: number,
  max: number,
): number {
  const zone = Math.min(edge, (end - start) / 4);
  if (zone <= 0) {
    return 0;
  }
  if (position < start + zone) {
    return -Math.ceil(max * Math.min(1, (start + zone - position) / zone));
  }
  if (position > end - zone) {
    return Math.ceil(max * Math.min(1, (position - (end - zone)) / zone));
  }
  return 0;
}
