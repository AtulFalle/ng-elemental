import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { form, FormField, minDate, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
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
    FormField,
    ElButton,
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
  styleUrls: ['./page.scss', './page-demos.scss'],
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

  private readonly leaseModel = signal<{ start: Date | null }>({ start: null });
  protected readonly lease = form(this.leaseModel, (path) => {
    required(path.start, { message: 'Choose the first day of the lease.' });
    minDate(path.start, new Date(2027, 0, 1), {
      message: 'Leases in this building start in 2027.',
    });
  });
  protected readonly leaseSent = signal('');
  protected readonly leaseError = computed(() => {
    const field = this.lease.start();
    return field.touched() && field.invalid()
      ? (field.errors()[0]?.message ?? '')
      : '';
  });

  protected sendLease(event: Event): void {
    event.preventDefault();
    this.lease().markAsTouched();
    const first = this.lease().errorSummary()[0];
    if (first) {
      first.fieldTree().focusBoundControl();
      return;
    }
    const start = this.leaseModel().start as Date;
    this.leaseSent.set(
      `Lease sent, starting ${start.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.`,
    );
  }

  protected readonly formCode = `<form novalidate (submit)="send($event)">
  <el-date-picker
    [formField]="lease.start"
    placeholder="Choose a day"
    ariaLabel="Lease starts, required"
  />
  @if (startError(); as message) {
    <el-form-error>{{ message }}</el-form-error>
  }
  <el-button type="submit" size="sm">Send lease</el-button>
</form>

// component
import { form, FormField, minDate, required } from '@angular/forms/signals';

model = signal<{ start: Date | null }>({ start: null });
lease = form(this.model, (path) => {
  required(path.start, { message: 'Choose the first day of the lease.' });
  minDate(path.start, new Date(2027, 0, 1), { message: 'Leases in this building start in 2027.' });
});
startError = computed(() => {
  const field = this.lease.start();
  // Text that is not a date arrives here as { kind: 'parse', message: '31-02-2027 is not a date. …' }
  return field.touched() && field.invalid() ? field.errors()[0]?.message ?? '' : '';
});

send(event: Event) {
  event.preventDefault();
  this.lease().markAsTouched();
  this.lease().errorSummary()[0]?.fieldTree().focusBoundControl();
}`;

  protected readonly otherFormsCode = `<!-- Reactive forms: new FormControl<Date | null>(null, Validators.required) -->
<form [formGroup]="lease">
  <el-date-picker formControlName="start" ariaLabel="Lease starts, required" />
</form>
<!-- lease.controls.start.errors?.['parse'] is set while the typed text is not a date -->

<!-- Template-driven forms -->
<form>
  <el-date-picker name="start" [(ngModel)]="start" required ariaLabel="Lease starts, required" />
</form>`;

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
        'The picked day and time, in local time. Bind [(value)], or bind it to a form.',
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
      description: 'First day that can be picked. Signal forms set it from minDate().',
    },
    {
      name: 'max',
      type: 'Date | null',
      default: 'null',
      description: 'Last day that can be picked. Signal forms set it from maxDate().',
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
        'Error border and aria-invalid now, whatever the form says.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      default: 'false',
      description: 'The trigger can be focused and read, but the panel does not open.',
    },
    {
      name: 'invalid, touched, dirty',
      type: 'boolean',
      default: 'false',
      description:
        'Set by Angular forms. The error state shows when the control is invalid and touched, or while typed text is not a date.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Set by Angular forms. Say "required" in ariaLabel too.',
    },
    {
      name: 'errors',
      type: 'readonly ElDatePickerError[]',
      default: '[]',
      description:
        'Validation errors from signal forms, each with a kind (required, minDate, parse …) and an optional message.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: 'undefined',
      description: 'Name of the trigger and of the panel.',
    },
  ];
}
