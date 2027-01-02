import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElScheduler,
  ElSchedulerEventDef,
  type ElSchedulerEvent,
  type ElSchedulerEventChange,
  type ElSchedulerEventCreate,
} from '@ng-elemental/ui/scheduler/scheduler';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';
import {
  SCHEDULER_EVENT_FIELDS,
  SCHEDULER_INPUTS,
  SCHEDULER_OUTPUTS,
} from './scheduler-doc-api';

/** A made-up design studio's week, placed in the current week so Today shows it. */
function studioWeek(): ElSchedulerEvent[] {
  const today = new Date();
  const monday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - ((today.getDay() + 6) % 7),
  );
  const at = (day: number, hour: number, minute = 0) =>
    new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + day,
      hour,
      minute,
    );
  return [
    {
      id: 'kickoff',
      title: 'Kickoff: Halden Bikes',
      start: at(0, 9, 30),
      end: at(0, 10, 30),
    },
    {
      id: 'crit',
      title: 'Design crit',
      start: at(0, 10),
      end: at(0, 11),
      color: 'tertiary',
    },
    {
      id: 'lunch',
      title: 'Lunch with Ines',
      start: at(1, 12, 30),
      end: at(1, 13, 30),
      color: 'success',
    },
    {
      id: 'shoot',
      title: 'Photo shoot',
      start: at(2, 13),
      end: at(2, 16, 30),
      color: 'secondary',
    },
    {
      id: 'review',
      title: 'Client review',
      start: at(2, 14),
      end: at(2, 15),
      color: 'warning',
    },
    {
      id: 'print',
      title: 'Print run',
      start: at(3, 8),
      end: at(3, 9, 30),
      color: 'info',
    },
    {
      id: 'invoices',
      title: 'Invoices',
      start: at(4, 16),
      end: at(4, 17),
      color: 'error',
      editable: false,
    },
  ];
}

const clock = (date: Date) =>
  date.toLocaleString('en-GB', {
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });

@Component({
  selector: 'app-scheduler-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElScheduler,
    ElSchedulerEventDef,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './scheduler-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class SchedulerDocPage {
  protected readonly installTab = signal('cli');
  /** Wednesday of this week, the demo's busiest day, for the day views. */
  protected readonly busyDay = (() => {
    const today = new Date();
    return new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - ((today.getDay() + 6) % 7) + 2,
    );
  })();
  protected readonly events = signal<readonly ElSchedulerEvent[]>(studioWeek());
  protected readonly status = signal(
    'Drag an event, its bottom edge, or empty space.',
  );

  protected move(change: ElSchedulerEventChange): void {
    this.events.update((list) =>
      list.map((event) =>
        event.id === change.event.id
          ? { ...event, start: change.start, end: change.end }
          : event,
      ),
    );
    this.status.set(
      `${change.kind === 'move' ? 'Moved' : 'Resized'} ${change.event.title}: ${clock(change.start)} to ${clock(change.end)}`,
    );
  }

  protected create(range: ElSchedulerEventCreate): void {
    this.events.update((list) => [
      ...list,
      {
        id: `new-${list.length}`,
        title: 'New booking',
        start: range.start,
        end: range.end,
      },
    ]);
    this.status.set(
      `Created a booking: ${clock(range.start)} to ${clock(range.end)}`,
    );
  }

  protected open(event: ElSchedulerEvent): void {
    this.status.set(`Opened ${event.title}`);
  }

  protected readonly heroCode = `<el-scheduler
  locale="en-GB"
  [events]="events()"
  (eventChange)="move($event)"
  (eventCreate)="create($event)"
  (eventClick)="open($event)"
/>`;

  protected readonly addCode = `npx @ng-elemental/cli add scheduler`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add calendar icon`;

  protected readonly manualFilesCode = `ui/scheduler/scheduler-layout.ts
ui/scheduler/scheduler-drag.ts
ui/scheduler/scheduler-keys.ts
ui/scheduler/scheduler.ts
ui/scheduler/scheduler.html
ui/scheduler/scheduler.scss`;

  protected readonly importSnippet = `import { ElScheduler, type ElSchedulerEvent, type ElSchedulerEventChange } from './ui/scheduler/scheduler';`;

  protected readonly usageSnippet = `events = signal<ElSchedulerEvent[]>([
  { id: 'crit', title: 'Design crit', start: new Date(2027, 0, 11, 10), end: new Date(2027, 0, 11, 11) },
]);

// The scheduler reports the change; the app saves it and updates the list.
move({ event, start, end }: ElSchedulerEventChange) {
  this.events.update((list) => list.map((e) => (e.id === event.id ? { ...e, start, end } : e)));
}`;

  protected readonly dayCode = `<el-scheduler
  view="day"
  [startHour]="8"
  [scrollToHour]="12"
  [endHour]="18"
  [step]="30"
  [events]="events()"
  (eventChange)="move($event)"
/>`;

  protected readonly templateCode = `<el-scheduler view="day" [scrollToHour]="12" [events]="events()" [creatable]="false">
  <ng-template elSchedulerEvent let-event let-time="time">
    <strong>{{ event.title }}</strong>
    <span>{{ time }} · Studio {{ event.color === 'secondary' ? 'B' : 'A' }}</span>
  </ng-template>
</el-scheduler>`;

  protected readonly localeCode = `<el-scheduler locale="en-US" [events]="events()" [editable]="false" />`;

  protected readonly inputs: PropDefinition[] = SCHEDULER_INPUTS;
  protected readonly outputs: PropDefinition[] = SCHEDULER_OUTPUTS;
  protected readonly eventFields: PropDefinition[] = SCHEDULER_EVENT_FIELDS;
}
