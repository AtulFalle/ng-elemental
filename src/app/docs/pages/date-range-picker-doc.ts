import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElDateRangePicker, type ElDateRange } from '@ng-elemental/ui/datepicker/date-range-picker';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-date-range-picker-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElDateRangePicker,
    ElFormError,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './date-range-picker-doc.html',
  styleUrl: './page.scss',
})
export class DateRangePickerDocPage {
  protected readonly installTab = signal('cli');

  protected readonly period = signal<ElDateRange>({
    start: new Date(2026, 11, 1),
    end: new Date(2026, 11, 31),
  });
  protected readonly leave = signal<ElDateRange>({ start: null, end: null });
  protected readonly report = signal<ElDateRange>({ start: null, end: null });
  protected readonly firstDay = new Date(2027, 0, 4);
  protected readonly lastDay = new Date(2027, 2, 31);
  protected readonly leaveText = computed(() => {
    const { start, end } = this.leave();
    if (!start || !end) {
      return start ? 'Now pick the last day' : 'Nothing picked yet';
    }
    const days = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
    return days === 1 ? '1 day off' : `${days} days off`;
  });

  protected readonly addCode = `npx @ng-elemental/cli add datepicker`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon input segmented-button`;

  protected readonly manualFilesCode = `ui/datepicker/date.ts
ui/datepicker/calendar.ts
ui/datepicker/calendar.html
ui/datepicker/calendar.scss
ui/datepicker/clock.ts
ui/datepicker/clock.html
ui/datepicker/clock.scss
ui/datepicker/date-fields.ts
ui/datepicker/date-fields.html
ui/datepicker/date-fields.scss
ui/datepicker/date-picker.ts
ui/datepicker/date-picker.html
ui/datepicker/date-picker.scss
ui/datepicker/date-range-picker.ts
ui/datepicker/date-range-picker.html
ui/datepicker/date-range-picker.scss`;

  protected readonly importSnippet = `import { ElDateRangePicker, type ElDateRange } from './ui/datepicker/date-range-picker';`;

  protected readonly usageSnippet = `<el-date-range-picker [(value)]="period" ariaLabel="Billing period" />

// component
period = signal<ElDateRange>({ start: null, end: null });`;

  protected readonly heroCode = `<el-date-range-picker [(value)]="period" ariaLabel="Billing period" />`;

  protected readonly limitCode = `<el-date-range-picker
  [(value)]="leave"
  [min]="firstDay"
  [max]="lastDay"
  placeholder="First and last day off"
  ariaLabel="Leave request"
/>

// component
leave = signal<ElDateRange>({ start: null, end: null });
firstDay = new Date(2027, 0, 4); // months count from 0
lastDay = new Date(2027, 2, 31);`;

  protected readonly statesCode = `<el-date-range-picker
  [(value)]="report"
  [error]="!report().end"
  placeholder="Choose two days"
  ariaLabel="Report period"
/>
@if (!report().end) {
  <el-form-error>Choose the first and the last day.</el-form-error>
}

<el-date-range-picker [value]="period()" disabled ariaLabel="Closed period" />`;

  protected readonly scopedTokensCode = `// Picked days follow the brand colour of this area only.
.booking {
  --el-color-primary: var(--el-color-info);
  --el-color-on-primary: var(--el-color-on-info);
}`;

  protected readonly rangeProps: PropDefinition[] = [
    {
      name: 'value',
      type: '{ start: Date | null; end: Date | null }',
      default: '{ start: null, end: null }',
      description:
        'The two days. Bind [(value)].',
    },
    {
      name: 'min',
      type: 'Date | null',
      default: 'null',
      description: 'First day that can be picked.',
    },
    {
      name: 'max',
      type: 'Date | null',
      default: 'null',
      description: 'Last day that can be picked.',
    },
    {
      name: 'locale',
      type: 'string',
      default: 'undefined',
      description: 'Language of the weekday and month names, for example de-DE. Also decides the first day of the week, Sunday without it.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Height and text size of the trigger.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "'Select date range'",
      description: 'Text while nothing is picked.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Locks the field.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description:
        'Error border and aria-invalid.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: 'undefined',
      description: 'Name of the trigger and of the panel.',
    },
  ];
}
