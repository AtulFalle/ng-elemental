import { signal } from '@angular/core';
import type {
  ElSchedulerEvent,
  ElSchedulerEventChange,
  ElSchedulerEventCreate,
} from './scheduler';

/** Monday 11 January 2027: every story shows this week, so the play tests do not depend on today. */
export const WEEK = new Date(2027, 0, 11);

const at = (day: number, hour: number, minute = 0) =>
  new Date(2027, 0, day, hour, minute);

/** A made-up product team's week. */
export const TEAM_WEEK: readonly ElSchedulerEvent[] = [
  ...[11, 12, 13, 14, 15].map((day) => ({
    id: `standup-${day}`,
    title: 'Stand-up',
    start: at(day, 9),
    end: at(day, 9, 30),
    color: 'secondary' as const,
  })),
  {
    id: 'design',
    title: 'Design review',
    start: at(11, 10),
    end: at(11, 11, 30),
  },
  {
    id: 'interview',
    title: 'Interview: backend role',
    start: at(11, 11),
    end: at(11, 12),
    color: 'tertiary',
  },
  {
    id: 'lunch',
    title: 'Lunch with Priya',
    start: at(12, 12, 30),
    end: at(12, 13, 30),
    color: 'success',
  },
  {
    id: 'planning',
    title: 'Sprint planning',
    start: at(13, 14),
    end: at(13, 16),
  },
  {
    id: 'vendor',
    title: 'Vendor call',
    start: at(13, 15),
    end: at(13, 15, 30),
    color: 'warning',
  },
  {
    id: 'one-to-one',
    title: '1:1 with Sam',
    start: at(14, 10),
    end: at(14, 11),
    color: 'info',
  },
  {
    id: 'freeze',
    title: 'Release freeze',
    start: at(15, 16),
    end: at(15, 17),
    color: 'error',
    editable: false,
  },
];

const clock = (date: Date) =>
  `${date.toDateString().slice(0, 3)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

/** Story state: the events, a handler that applies each change as an app would, and a log line. */
export function schedulerStoryState(
  events: readonly ElSchedulerEvent[] = TEAM_WEEK,
) {
  const list = signal(events);
  const log = signal('none');
  return {
    events: list,
    log,
    week: WEEK,
    onChange: (change: ElSchedulerEventChange) => {
      list.update((all) =>
        all.map((event) =>
          event.id === change.event.id
            ? { ...event, start: change.start, end: change.end }
            : event,
        ),
      );
      log.set(
        `${change.kind} ${change.event.id}: ${clock(change.start)} to ${clock(change.end)}`,
      );
    },
    onCreate: (create: ElSchedulerEventCreate) => {
      list.update((all) => [
        ...all,
        {
          id: `new-${all.length}`,
          title: 'New event',
          start: create.start,
          end: create.end,
        },
      ]);
      log.set(`create: ${clock(create.start)} to ${clock(create.end)}`);
    },
    onClick: (event: ElSchedulerEvent) => log.set(`open ${event.id}`),
  };
}

/** The scheduler with the story state wired in; `extra` adds attributes such as `view="day"`. */
export const schedulerTemplate = (extra = '', content = '') => `
  <el-scheduler
    locale="en-GB"
    [weekStartsOn]="1"
    [startHour]="7"
    [endHour]="19"
    [scrollToHour]="7"
    [events]="events()"
    [date]="week"
    ${extra}
    (eventChange)="onChange($event)"
    (eventCreate)="onCreate($event)"
    (eventClick)="onClick($event)"
  >${content}</el-scheduler>
  <p data-testid="log">{{ log() }}</p>`;

/** Fires a pointer event at a point, as a mouse would. */
export function pointer(
  target: Element,
  type: string,
  x: number,
  y: number,
  pointerType = 'mouse',
) {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType,
      button: 0,
      isPrimary: true,
      clientX: x,
      clientY: y,
    }),
  );
}

/** The y coordinate of a time in a day column of the 07:00 to 19:00 grid. */
export function timeY(column: Element, hour: number, minute = 0): number {
  const rect = column.getBoundingClientRect();
  return rect.top + ((hour - 7 + minute / 60) / 12) * rect.height;
}

export const dayColumn = (root: HTMLElement, label: string) =>
  root.querySelector<HTMLElement>(`.el-scheduler__day[aria-label="${label}"]`)!;

export const eventButton = (root: HTMLElement, id: string) =>
  root.querySelector<HTMLElement>(`[data-el-scheduler-event="${id}"]`)!;
