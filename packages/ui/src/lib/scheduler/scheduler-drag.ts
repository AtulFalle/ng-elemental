import type { WritableSignal } from '@angular/core';
import {
  atMinute,
  minutesBetween,
  snapMinutes,
  type ElSchedulerEvent,
  type ElSchedulerEventChange,
  type ElSchedulerEventCreate,
  type ElSchedulerPreview,
} from './scheduler-layout';

/** What the pointer and keyboard moves read from the scheduler and hand back to it. */
export interface SchedulerMoveHost {
  readonly days: () => readonly Date[];
  readonly events: () => readonly ElSchedulerEvent[];
  readonly startHour: () => number;
  readonly endHour: () => number;
  readonly step: () => number;
  readonly canEdit: (event: ElSchedulerEvent) => boolean;
  readonly creatable: () => boolean;
  readonly preview: WritableSignal<ElSchedulerPreview | null>;
  readonly selected: WritableSignal<string | null>;
  readonly change: (change: ElSchedulerEventChange) => void;
  readonly create: (create: ElSchedulerEventCreate) => void;
}

interface Drag {
  readonly kind: 'move' | 'resize' | 'create';
  readonly pointerId: number;
  readonly x: number;
  readonly y: number;
  readonly event: ElSchedulerEvent | null;
  /** Move: minutes from the event's start to the grab point. Create: minute of the first point. */
  readonly offset: number;
  readonly day: Date;
  started: boolean;
}

/** Pixels the pointer travels before a press becomes a drag, so a click stays a click. */
const THRESHOLD = 4;

/**
 * Dragging on the time grid: an event's body moves it, its bottom edge resizes it, and empty
 * space draws a new one. Every position snaps to `step` and is shown through `preview` until
 * the pointer is let go.
 */
export function schedulerDrag(
  host: SchedulerMoveHost,
  container: () => HTMLElement | undefined,
) {
  let drag: Drag | null = null;

  /** The day column nearest to the pointer and the minute the pointer is at in it. */
  function locate(x: number, y: number): { day: Date; minute: number } | null {
    const columns = Array.from(
      container()?.querySelectorAll<HTMLElement>('[data-el-scheduler-day]') ??
        [],
    );
    let best: HTMLElement | null = null;
    let distance = Infinity;
    for (const column of columns) {
      const rect = column.getBoundingClientRect();
      const away =
        x < rect.left ? rect.left - x : x > rect.right ? x - rect.right : 0;
      if (away < distance) {
        best = column;
        distance = away;
      }
    }
    const day = best
      ? host.days()[Number(best.dataset['elSchedulerDay'])]
      : undefined;
    if (!best || !day) {
      return null;
    }
    const rect = best.getBoundingClientRect();
    const first = host.startHour() * 60;
    const range = (host.endHour() - host.startHour()) * 60;
    const share =
      rect.height > 0
        ? Math.min(1, Math.max(0, (y - rect.top) / rect.height))
        : 0;
    return { day, minute: first + share * range };
  }

  function previewAt(
    current: Drag,
    day: Date,
    minute: number,
  ): ElSchedulerPreview {
    const step = host.step();
    const event = current.event;
    if (current.kind === 'create' || !event) {
      const point = snapMinutes(minute, step);
      const from = Math.min(current.offset, point);
      const to = Math.max(current.offset + step, point);
      return {
        id: null,
        start: atMinute(current.day, from),
        end: atMinute(current.day, to),
      };
    }
    if (current.kind === 'resize') {
      const end = atMinute(day, snapMinutes(minute, step));
      const shortest = new Date(event.start.getTime() + step * 60000);
      return {
        id: event.id,
        start: event.start,
        end: end < shortest ? shortest : end,
      };
    }
    const length = minutesBetween(event.start, event.end);
    const first = host.startHour() * 60;
    const last = host.endHour() * 60;
    let at = snapMinutes(minute - current.offset, step);
    if (length <= last - first) {
      at = Math.min(last - length, Math.max(first, at));
    }
    const start = atMinute(day, at);
    return {
      id: event.id,
      start,
      end: new Date(start.getTime() + length * 60000),
    };
  }

  function onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 || drag) {
      return;
    }
    const target = event.target as Element;
    const here = locate(event.clientX, event.clientY);
    if (!here) {
      return;
    }
    const button = target.closest<HTMLElement>('[data-el-scheduler-event]');
    const base = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      started: false,
    };
    if (button) {
      const found = host
        .events()
        .find((item) => item.id === button.dataset['elSchedulerEvent']);
      // On touch a swipe over an event scrolls the grid; a tapped (selected) event can be dragged.
      if (
        !found ||
        !host.canEdit(found) ||
        (event.pointerType === 'touch' && host.selected() !== found.id)
      ) {
        return;
      }
      const resize = target.closest('[data-el-scheduler-resize]') !== null;
      drag = {
        ...base,
        kind: resize ? 'resize' : 'move',
        event: found,
        offset: minutesBetween(found.start, atMinute(here.day, here.minute)),
        day: here.day,
      };
      return;
    }
    if (
      !host.creatable() ||
      event.pointerType === 'touch' ||
      !target.closest('[data-el-scheduler-day]')
    ) {
      return;
    }
    const step = host.step();
    drag = {
      ...base,
      kind: 'create',
      event: null,
      offset: Math.floor(here.minute / step) * step,
      day: here.day,
    };
  }

  function onPointerMove(event: PointerEvent): void {
    if (!drag || event.pointerId !== drag.pointerId) {
      return;
    }
    if (!drag.started) {
      if (
        Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < THRESHOLD
      ) {
        return;
      }
      drag.started = true;
      try {
        container()?.setPointerCapture(event.pointerId);
      } catch {
        // A synthetic or released pointer cannot be captured; the drag still follows it over the grid.
      }
    }
    event.preventDefault();
    const here = locate(event.clientX, event.clientY);
    if (here) {
      host.preview.set(previewAt(drag, here.day, here.minute));
    }
  }

  function onPointerUp(event: PointerEvent): void {
    if (!drag || event.pointerId !== drag.pointerId) {
      return;
    }
    const done = drag;
    const preview = host.preview();
    drag = null;
    host.preview.set(null);
    if (!done.started || !preview) {
      return;
    }
    if (!done.event) {
      host.create({ start: preview.start, end: preview.end });
      return;
    }
    const same =
      preview.start.getTime() === done.event.start.getTime() &&
      preview.end.getTime() === done.event.end.getTime();
    if (!same) {
      host.change({
        event: done.event,
        start: preview.start,
        end: preview.end,
        kind: done.kind === 'resize' ? 'resize' : 'move',
      });
    }
  }

  function onPointerCancel(): void {
    if (drag) {
      drag = null;
      host.preview.set(null);
    }
  }

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}

export type SchedulerDrag = ReturnType<typeof schedulerDrag>;
