import type { SchedulerMoveHost } from './scheduler-drag';
import {
  minuteInDay,
  type ElSchedulerEvent,
  type ElSchedulerPreview,
} from './scheduler-layout';

/** What the keyboard move needs beyond the shared move host. */
export interface SchedulerKeysOptions {
  /** The grid runs right to left, so Left goes to the next day. */
  readonly rtl: () => boolean;
  readonly announce: (text: string) => void;
  /** "Design review, 10:00 to 11:00, Tuesday 12 January". */
  readonly describe: (title: string, start: Date, end: Date) => string;
  /** Shows the day of `date` when a key move leaves the visible days, and focuses the event again. */
  readonly follow: (id: string, date: Date) => void;
}

/** The same time of day `days` days later. */
function shiftDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function shiftMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60000);
}

/**
 * Moving an event with the keyboard: Enter picks it up, Up and Down move it by `step`, Left and
 * Right by a day, Shift with Up or Down changes its length, Enter drops it and Escape puts it back.
 */
export function schedulerKeys(
  host: SchedulerMoveHost,
  options: SchedulerKeysOptions,
) {
  let held: ElSchedulerEvent | null = null;

  /** The preview one key further on, or `null` when it would leave the visible hours. */
  function next(
    current: ElSchedulerPreview,
    key: string,
    shift: boolean,
  ): ElSchedulerPreview | null {
    const step = host.step();
    const first = host.startHour() * 60;
    const last = host.endHour() * 60;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const days = (key === 'ArrowRight' ? 1 : -1) * (options.rtl() ? -1 : 1);
      return {
        ...current,
        start: shiftDays(current.start, days),
        end: shiftDays(current.end, days),
      };
    }
    const delta = key === 'ArrowDown' ? step : -step;
    if (shift) {
      const end = shiftMinutes(current.end, delta);
      const endMinute = minuteInDay(end, current.start);
      return end.getTime() - current.start.getTime() < step * 60000 ||
        endMinute > last
        ? null
        : { ...current, end };
    }
    const start = shiftMinutes(current.start, delta);
    const end = shiftMinutes(current.end, delta);
    const startMinute = minuteInDay(start, current.start);
    const sameDay = start.getDate() === current.start.getDate();
    if (!sameDay || startMinute < first || minuteInDay(end, start) > last) {
      return null;
    }
    return { ...current, start, end };
  }

  function drop(): void {
    const event = held;
    const preview = host.preview();
    held = null;
    host.preview.set(null);
    if (!event || !preview) {
      return;
    }
    const moved = preview.start.getTime() !== event.start.getTime();
    const resized = preview.end.getTime() !== event.end.getTime();
    options.announce(
      `${event.title} dropped. ${options.describe(event.title, preview.start, preview.end)}.`,
    );
    if (moved || resized) {
      host.change({
        event,
        start: preview.start,
        end: preview.end,
        kind: moved ? 'move' : 'resize',
      });
    }
  }

  function cancel(refocus: boolean): void {
    if (!held) {
      return;
    }
    const event = held;
    held = null;
    host.preview.set(null);
    options.announce(
      `Move cancelled. ${options.describe(event.title, event.start, event.end)}.`,
    );
    if (refocus) {
      options.follow(event.id, event.start);
    }
  }

  function onKeydown(keyboard: KeyboardEvent, event: ElSchedulerEvent): void {
    if (keyboard.key === 'Enter') {
      keyboard.preventDefault();
      if (held) {
        drop();
      } else if (host.canEdit(event)) {
        held = event;
        host.preview.set({ id: event.id, start: event.start, end: event.end });
        options.announce(
          `${event.title} picked up. Arrow keys move it, Shift with up or down changes its length, Enter drops it, Escape cancels.`,
        );
      }
      return;
    }
    if (!held || held.id !== event.id) {
      return;
    }
    if (keyboard.key === 'Escape') {
      keyboard.preventDefault();
      cancel(true);
      return;
    }
    const current = host.preview();
    if (
      !current ||
      !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
        keyboard.key,
      )
    ) {
      return;
    }
    keyboard.preventDefault();
    const moved = next(current, keyboard.key, keyboard.shiftKey);
    if (!moved) {
      return;
    }
    host.preview.set(moved);
    options.follow(event.id, moved.start);
    options.announce(options.describe(event.title, moved.start, moved.end));
  }

  /** Focus went to another control: the held event goes back to where it was. */
  function onFocusOut(focus: FocusEvent, event: ElSchedulerEvent): void {
    const to = focus.relatedTarget as HTMLElement | null;
    if (
      held?.id === event.id &&
      to &&
      to.dataset['elSchedulerEvent'] !== event.id
    ) {
      cancel(false);
    }
  }

  return { onKeydown, onFocusOut, held: () => held };
}

export type SchedulerKeys = ReturnType<typeof schedulerKeys>;
