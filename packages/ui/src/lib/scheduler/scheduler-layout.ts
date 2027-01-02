import { addDays, isSameDay, startOfDay } from '../calendar/date';

/** Which grid the scheduler shows: one day or a week. */
export type ElSchedulerView = 'day' | 'week';

/** Colour role of an event; it uses the role's container and on-container colours. */
export type ElSchedulerColor =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** One event. Recurring events are passed as their expanded occurrences, each with its own `id`. */
export interface ElSchedulerEvent {
  readonly id: string;
  readonly title: string;
  readonly start: Date;
  readonly end: Date;
  /** Defaults to `primary`. */
  readonly color?: ElSchedulerColor;
  /** `false` keeps this event in place while the others can be moved. */
  readonly editable?: boolean;
}

/** An event moved or resized by pointer or keyboard. The scheduler does not change `events`: the app does. */
export interface ElSchedulerEventChange {
  readonly event: ElSchedulerEvent;
  readonly start: Date;
  readonly end: Date;
  readonly kind: 'move' | 'resize';
}

/** A time range drawn on empty space: the app decides what to create there. */
export interface ElSchedulerEventCreate {
  readonly start: Date;
  readonly end: Date;
}

/** Where an event is drawn in one day column. Positions are percentages of the column. */
export interface ElSchedulerSegment {
  readonly event: ElSchedulerEvent;
  /** The event's times, which can differ from the segment's when it crosses midnight or the visible hours. */
  readonly start: Date;
  readonly end: Date;
  readonly top: number;
  readonly height: number;
  readonly left: number;
  readonly width: number;
  /** The segment holds the event's end, so it gets the resize handle. */
  readonly last: boolean;
}

/** Start and end of a drag or key move that has not been dropped yet. `id` is `null` for a new event. */
export interface ElSchedulerPreview {
  readonly id: string | null;
  readonly start: Date;
  readonly end: Date;
}

const MINUTES_PER_DAY = 24 * 60;

/** The date at `minutes` after midnight of `day`; 1440 is the next midnight. */
export function atMinute(day: Date, minutes: number): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes);
}

/** Minutes after midnight of `day`: 0 before the day, 1440 after it. */
export function minuteInDay(date: Date, day: Date): number {
  if (isSameDay(date, day)) {
    return date.getHours() * 60 + date.getMinutes();
  }
  return date < day ? 0 : MINUTES_PER_DAY;
}

/** The event ends on `day`, or exactly at its end (midnight). */
function endsOn(event: ElSchedulerEvent, day: Date): boolean {
  return isSameDay(event.end, day)
    ? event.end > day
    : event.end.getTime() === addDays(day, 1).getTime();
}

/** Rounds to the nearest multiple of `step` minutes. */
export function snapMinutes(minutes: number, step: number): number {
  const size = step > 0 ? step : 1;
  return Math.round(minutes / size) * size;
}

/** Whole minutes from `start` to `end`. */
export function minutesBetween(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / 60000);
}

/** The days a view shows: one, or seven from the week's first day. */
export function visibleDays(
  date: Date,
  view: ElSchedulerView,
  weekStartsOn: number,
): Date[] {
  const day = startOfDay(date);
  if (view === 'day') {
    return [day];
  }
  const diff = (day.getDay() - weekStartsOn + 7) % 7;
  const first = addDays(day, -diff);
  return Array.from({ length: 7 }, (_, index) => addDays(first, index));
}

/** The event with a pending move, resize or key move applied. */
export function withPreview(
  events: readonly ElSchedulerEvent[],
  preview: ElSchedulerPreview | null,
): readonly ElSchedulerEvent[] {
  if (!preview || preview.id === null) {
    return events;
  }
  return events.map((event) =>
    event.id === preview.id
      ? { ...event, start: preview.start, end: preview.end }
      : event,
  );
}

interface Placed {
  readonly event: ElSchedulerEvent;
  readonly from: number;
  readonly to: number;
  column: number;
  columns: number;
}

/**
 * Lays out one day: each event is clipped to the day and to the visible hours, and events that
 * overlap share the width in columns, so none covers another.
 */
export function layoutDay(
  events: readonly ElSchedulerEvent[],
  day: Date,
  startHour: number,
  endHour: number,
): ElSchedulerSegment[] {
  const first = startHour * 60;
  const last = endHour * 60;
  const range = Math.max(1, last - first);
  const placed: Placed[] = events
    .map((event) => ({
      event,
      from: Math.max(first, minuteInDay(event.start, day)),
      to: Math.min(last, minuteInDay(event.end, day)),
      column: 0,
      columns: 1,
    }))
    .filter(
      (item) =>
        item.to > item.from ||
        (item.to === item.from &&
          isSameDay(item.event.start, day) &&
          item.from < last),
    )
    .sort((a, b) => a.from - b.from || b.to - a.to);

  let cluster: Placed[] = [];
  let columnEnds: number[] = [];
  let clusterEnd = -1;
  const close = () => {
    for (const item of cluster) {
      item.columns = columnEnds.length;
    }
    cluster = [];
    columnEnds = [];
  };
  for (const item of placed) {
    const to = Math.max(item.to, item.from + 1);
    if (item.from >= clusterEnd) {
      close();
    }
    let column = columnEnds.findIndex((end) => end <= item.from);
    if (column === -1) {
      column = columnEnds.length;
      columnEnds.push(to);
    } else {
      columnEnds[column] = to;
    }
    item.column = column;
    cluster.push(item);
    clusterEnd = Math.max(clusterEnd, to);
  }
  close();

  return placed.map((item) => ({
    event: item.event,
    start: item.event.start,
    end: item.event.end,
    top: ((item.from - first) / range) * 100,
    height: ((item.to - item.from) / range) * 100,
    left: (item.column / item.columns) * 100,
    width: 100 / item.columns,
    last: endsOn(item.event, day),
  }));
}
