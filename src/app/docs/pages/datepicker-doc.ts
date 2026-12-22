import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElDatePicker } from '@ng-elemental/ui/datepicker/date-picker';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-datepicker-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElDatePicker,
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
  templateUrl: './datepicker-doc.html',
  styleUrl: './page.scss',
})
export class DatepickerDocPage {
  protected readonly installTab = signal('cli');

  protected readonly invoiceDate = signal<Date | null>(new Date(2026, 11, 14));
  protected readonly callAt = signal<Date | null>(new Date(2026, 11, 14, 14, 30));
  protected readonly backupAt = signal<Date | null>(new Date(2026, 11, 14, 23, 0));
  protected readonly publishAt = signal<Date | null>(new Date(2027, 0, 5, 9, 15));
  protected readonly delivery = signal<Date | null>(null);
  protected readonly firstDay = new Date(2027, 0, 4);
  protected readonly lastDay = new Date(2027, 0, 22);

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

  protected readonly importSnippet = `import { ElDatePicker } from './ui/datepicker/date-picker';`;

  protected readonly usageSnippet = `<el-date-picker [(value)]="invoiceDate" ariaLabel="Invoice date" />

// component
invoiceDate = signal<Date | null>(null);`;

  protected readonly heroCode = `<el-date-picker [(value)]="invoiceDate" ariaLabel="Invoice date" />`;

  protected readonly timeCode = `<el-date-picker [(value)]="callAt" mode="time" ariaLabel="Call at" />
<el-date-picker [(value)]="backupAt" mode="time" hourCycle="h23" ariaLabel="Backup at" />`;

  protected readonly dateTimeCode = `<el-date-picker [(value)]="publishAt" mode="datetime" hourCycle="h23" ariaLabel="Publish on" />`;

  protected readonly limitCode = `<el-date-picker
  [(value)]="delivery"
  [min]="firstDay"
  [max]="lastDay"
  [error]="!delivery()"
  placeholder="Choose a day"
  ariaLabel="Delivery day"
/>
@if (!delivery()) {
  <el-form-error>We deliver from 4 to 22 January.</el-form-error>
}

// component
delivery = signal<Date | null>(null);
firstDay = new Date(2027, 0, 4); // months count from 0
lastDay = new Date(2027, 0, 22);`;

  protected readonly scopedTokensCode = `// Picked days follow the brand colour of this area only.
.booking {
  --el-color-primary: var(--el-color-info);
  --el-color-on-primary: var(--el-color-on-info);
}`;

  protected readonly pickerProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'Date | null',
      default: 'null',
      description:
        'The picked day and time. Bind [(value)].',
    },
    {
      name: 'mode',
      type: "'date' | 'time' | 'datetime'",
      default: "'date'",
      description: 'Calendar, clock, or both.',
    },
    {
      name: 'hourCycle',
      type: "'h12' | 'h23'",
      default: "'h12'",
      description: '12 hours with AM and PM, or 24 hours.',
    },
    {
      name: 'minuteStep',
      type: 'number',
      default: '5',
      description: 'Minutes between two marks on the clock.',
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
      default: "'Select date'",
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
