import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElCalendar, ElCalendarDay } from '@ng-elemental/ui/calendar/calendar';
import type { ElDateRange } from '@ng-elemental/ui/calendar/date';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const DAY_MS = 86_400_000;

@Component({
  selector: 'app-calendar-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElCalendar,
    ElCalendarDay,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './calendar-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class CalendarDocPage {
  protected readonly installTab = signal('cli');

  protected readonly firstMonth = new Date(2027, 1, 1);
  protected readonly delivery = signal<Date | null>(new Date(2027, 1, 16));
  protected readonly shifts = signal<readonly Date[]>([
    new Date(2027, 1, 3),
    new Date(2027, 1, 10),
    new Date(2027, 1, 24),
  ]);
  protected readonly stay = signal<ElDateRange>({
    start: new Date(2027, 1, 12),
    end: new Date(2027, 1, 15),
  });
  protected readonly room = signal<Date | null>(null);

  protected readonly deliveryText = computed(() => {
    const day = this.delivery();
    return day
      ? `Delivery on ${day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`
      : 'No delivery day picked';
  });

  protected readonly shiftText = computed(() => {
    const count = this.shifts().length;
    return count === 1 ? '1 shift' : `${count} shifts`;
  });

  protected readonly stayText = computed(() => {
    const { start, end } = this.stay();
    if (!start) {
      return 'Pick the arrival day';
    }
    if (!end) {
      return 'Now pick the departure day';
    }
    const nights = Math.round((end.getTime() - start.getTime()) / DAY_MS);
    return nights === 1 ? '1 night' : `${nights} nights`;
  });

  /** Nightly rates in euros by day of February 2027; days without one are booked. */
  protected readonly rates: Record<number, number> = {
    1: 92,
    2: 92,
    3: 92,
    4: 98,
    5: 120,
    8: 88,
    9: 88,
    10: 88,
    11: 96,
    12: 118,
    15: 90,
    16: 90,
    17: 90,
    18: 99,
    19: 124,
    22: 86,
    23: 86,
    24: 86,
    25: 94,
    26: 115,
  };

  /** No deliveries at weekends. */
  protected readonly noWeekends = (date: Date): boolean =>
    date.getDay() === 0 || date.getDay() === 6;

  /** Booked: weekends and any weekday without a rate. */
  protected readonly booked = (date: Date): boolean =>
    date.getMonth() !== 1 || !this.rates[date.getDate()];

  protected readonly heroCode = `<el-calendar
  [(value)]="delivery"
  [month]="firstMonth"
  [dateDisabled]="noWeekends"
/>

noWeekends = (date: Date) => date.getDay() === 0 || date.getDay() === 6;`;

  protected readonly addCode = `npx @ng-elemental/cli add calendar`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/calendar/date.ts
ui/calendar/calendar.ts
ui/calendar/calendar.html
ui/calendar/calendar.scss`;

  protected readonly importSnippet = `import { ElCalendar } from './ui/calendar/calendar';`;

  protected readonly usageSnippet = `<el-calendar [(value)]="day" />`;

  protected readonly multipleCode = `<el-calendar mode="multiple" [(values)]="shifts" [month]="firstMonth" />`;

  protected readonly rangeCode = `<el-calendar mode="range" [months]="2" [(range)]="stay" [month]="firstMonth" />`;

  protected readonly templateCode = `<el-calendar [(value)]="room" [month]="firstMonth" [navigation]="false" [dateDisabled]="booked">
  <ng-template elCalendarDay let-day let-disabled="disabled">
    @if (!disabled) { €{{ rates[day.getDate()] }} }
  </ng-template>
</el-calendar>`;

  protected readonly localeCode = `<el-calendar locale="de-DE" [month]="firstMonth" />
<el-calendar locale="en-US" [month]="firstMonth" />`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'mode',
      type: "'single' | 'multiple' | 'range'",
      default: "'single'",
      description:
        'One date in value, several in values, or a start and an end in range.',
    },
    {
      name: 'value',
      type: 'Date | null',
      default: 'null',
      description: 'Two-way. The picked date in single mode.',
    },
    {
      name: 'values',
      type: 'readonly Date[]',
      default: '[]',
      description:
        'Two-way. The picked dates in multiple mode; a click adds or removes a day.',
    },
    {
      name: 'range',
      type: '{ start: Date | null; end: Date | null }',
      default: '{ start: null, end: null }',
      description:
        'Two-way. The first click sets start, the second sets end; an earlier second day becomes the start.',
    },
    {
      name: 'month',
      type: 'Date',
      default: 'this month',
      description: 'Two-way. The first month shown.',
    },
    {
      name: 'months',
      type: 'number',
      default: '1',
      description:
        'Months side by side, 1 to 12. They wrap onto new rows when there is no room.',
    },
    {
      name: 'navigation',
      type: 'boolean',
      default: 'true',
      description: 'Shows the previous and next month buttons.',
    },
    {
      name: 'min / max',
      type: 'Date | null',
      default: 'null',
      description:
        'Days outside cannot be picked, and the arrows stop at those months.',
    },
    {
      name: 'dateDisabled',
      type: '(date: Date) => boolean',
      default: 'null',
      description: 'Days it returns true for cannot be picked.',
    },
    {
      name: 'locale',
      type: 'string',
      default: 'browser',
      description: 'Month names, weekday names and the first day of the week.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Nothing can be picked or focused.',
    },
  ];

  protected readonly outputs: PropDefinition[] = [
    {
      name: 'daySelected',
      type: 'Date',
      default: '',
      description:
        'Every day that is clicked or picked with Enter, also one that is removed in multiple mode.',
    },
    {
      name: 'dateHover',
      type: 'Date',
      default: '',
      description: 'The day under the pointer in range mode.',
    },
  ];
}
