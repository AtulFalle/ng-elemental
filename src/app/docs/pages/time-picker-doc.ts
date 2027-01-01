import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElTabContent, ElTab, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElDateTimePicker } from '@ng-elemental/ui/time-picker/date-time-picker';
import { ElTimePicker } from '@ng-elemental/ui/time-picker/time-picker';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-time-picker-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElField,
    ElTimePicker,
    ElDateTimePicker,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './time-picker-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
  // Room under the field, so the open list or panel stays inside the preview.
  styles: `
    .docs-time-picker-demo {
      width: 100%;
      min-height: 19rem;
      align-self: flex-start;
    }

    .docs-time-picker-demo--tall {
      min-height: 27rem;
    }
  `,
})
export class TimePickerDocPage {
  protected readonly installTab = signal('cli');

  protected readonly pickup = signal<string | null>('14:30');
  protected readonly start = signal<string | null>('14:30');
  protected readonly end = signal<string | null>('17:00');
  protected readonly lap = signal<string | null>('00:04:35');
  // Sample delivery slot.
  protected readonly delivery = signal<Date | null>(new Date(2027, 0, 12, 14, 30));
  protected readonly deliveryMin = new Date(2027, 0, 11, 9, 0);
  protected readonly deliveryMax = new Date(2027, 1, 26, 17, 0);

  private readonly shiftModel = signal<{ opens: string | null }>({ opens: null });
  protected readonly shift = form(this.shiftModel, (path) => {
    required(path.opens, { message: 'Enter an opening time.' });
  });
  protected readonly saved = signal('');

  protected save(event: Event): void {
    event.preventDefault();
    this.shift().markAsTouched();
    if (this.shift().valid()) {
      this.saved.set(`Opens at ${this.shiftModel().opens}.`);
    } else {
      this.shift().errorSummary()[0]?.fieldTree().focusBoundControl();
    }
  }

  protected readonly heroCode = `<el-field label="Pickup time" description="Every 30 minutes, 08:00 to 18:00.">
  <el-time-picker hourCycle="24" min="08:00" max="18:00" [(value)]="pickup" />
</el-field>
<p>Value: {{ pickup() }}</p>

// pickup = signal<string | null>('14:30');`;

  protected readonly addCode = `npx @ng-elemental/cli add time-picker`;

  protected readonly manualFilesCode = `ui/time-picker/time.ts
ui/time-picker/time-list.ts
ui/time-picker/time-list.html
ui/time-picker/time-list.scss
ui/time-picker/time-picker.ts
ui/time-picker/time-picker.html
ui/time-picker/time-picker.scss
ui/time-picker/date-time-picker.ts
ui/time-picker/date-time-picker.html
ui/time-picker/date-time-picker.scss`;

  protected readonly importSnippet = `import { ElTimePicker } from './ui/time-picker/time-picker';
import { ElDateTimePicker } from './ui/time-picker/date-time-picker';`;

  protected readonly usageSnippet = `<el-time-picker ariaLabel="Reminder" [(value)]="reminder" />`;

  protected readonly cycleCode = `<el-field label="Start">
  <el-time-picker hourCycle="12" [(value)]="start" />
</el-field>
<el-field label="Beginn">
  <el-time-picker locale="de-DE" [(value)]="start" />
</el-field>`;

  protected readonly rangeCode = `<el-field label="End" description="Shop hours are 08:00 to 18:00.">
  <el-time-picker hourCycle="24" [step]="15" min="08:00" max="18:00" [(value)]="end" />
</el-field>`;

  protected readonly secondsCode = `<el-field label="Lap time">
  <el-time-picker hourCycle="24" seconds [step]="1" [(value)]="lap" />
</el-field>`;

  protected readonly dateTimeCode = `<el-field label="Delivery">
  <el-date-time-picker
    hourCycle="24"
    locale="en-GB"
    [min]="earliest"
    [max]="latest"
    [(value)]="delivery"
  />
</el-field>

// delivery = signal<Date | null>(new Date(2027, 0, 12, 14, 30));
// earliest = new Date(2027, 0, 11, 9, 0);
// latest = new Date(2027, 1, 26, 17, 0);`;

  protected readonly formCode = `<el-field label="Opening time">
  <el-time-picker hourCycle="24" [formField]="shift.opens" />
</el-field>

// shiftModel = signal<{ opens: string | null }>({ opens: null });
// shift = form(this.shiftModel, (path) => {
//   required(path.opens, { message: 'Enter an opening time.' });
// });`;

  protected readonly otherFormsCode = `<!-- Reactive forms: pickup = new FormControl<string | null>('10:00') -->
<el-time-picker ariaLabel="Pickup" [formControl]="pickup" />

<!-- Template-driven forms -->
<el-time-picker ariaLabel="Alarm" [(ngModel)]="alarm" name="alarm" />

<!-- The date and time picker binds the same way, with a Date -->
<el-date-time-picker ariaLabel="Delivery" formControlName="delivery" />`;

  protected readonly sizesCode = `<el-time-picker size="sm" ariaLabel="Small" hourCycle="24" value="09:00" />
<el-time-picker ariaLabel="Medium" hourCycle="24" value="12:30" />
<el-time-picker size="lg" ariaLabel="Large" hourCycle="24" value="17:45" />`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string | null (model)',
      default: 'null',
      description:
        'The time as HH:mm on a 24-hour clock (HH:mm:ss with seconds), the format of <input type="time">. Null when the field is empty.',
    },
    {
      name: 'hourCycle',
      type: '12 | 24 | undefined',
      default: 'undefined',
      description:
        '12 shows 02:30 PM, 24 shows 14:30. Unset follows locale. The value is 24-hour either way.',
    },
    {
      name: 'step',
      type: 'number',
      default: '30',
      description: 'Minutes between the times in the list. Typed times need not be on a step.',
    },
    {
      name: 'min, max',
      type: 'string | null',
      default: 'null',
      description:
        'Earliest and latest time, as HH:mm. Times outside are disabled in the list; a typed one shows an error and leaves the value as it was.',
    },
    {
      name: 'seconds',
      type: 'boolean',
      default: 'false',
      description: 'Shows and keeps seconds.',
    },
    {
      name: 'locale',
      type: 'string',
      default: "''",
      description: "Locale for the default hour cycle. Empty uses the app's LOCALE_ID.",
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Height 32, 40 or 48 px.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "''",
      description: 'Shown while the field is empty. Empty shows the format, such as HH:mm.',
    },
    {
      name: 'disabled, readonly, required',
      type: 'boolean',
      default: 'false',
      description:
        'Set by forms, or by you. Read-only text can be selected but not changed, and the list does not open.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Shows the error state now, whatever the form says.',
    },
    {
      name: 'invalid, touched, dirty, errors',
      type: '',
      default: '',
      description:
        'Set by Angular forms. The error state shows once the field is invalid and was left.',
    },
    {
      name: 'inputId, name, ariaLabel, ariaLabelledby, ariaDescribedby',
      type: 'string',
      default: "''",
      description:
        'Passed to the native input. Inside el-field the id and descriptions come from the field.',
    },
    {
      name: 'listButtonLabel',
      type: 'string',
      default: "'Show times'",
      description: 'Name of the clock button that opens the list.',
    },
  ];

  protected readonly dateTimeProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'Date | null (model)',
      default: 'null',
      description: 'The date and time in local time.',
    },
    {
      name: 'min, max',
      type: 'Date | null',
      default: 'null',
      description:
        'Earliest and latest date and time. Days outside are disabled, and on the first and last day so are the times outside.',
    },
    {
      name: 'step',
      type: 'number',
      default: '30',
      description: 'Minutes between the times in the list.',
    },
    {
      name: 'hourCycle',
      type: '12 | 24 | undefined',
      default: 'undefined',
      description: 'Unset follows locale.',
    },
    {
      name: 'locale',
      type: 'string',
      default: "''",
      description:
        "Locale for the date in the button, the calendar's month and weekday names, and the hour cycle.",
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "'Select date and time'",
      description: 'Shown in the button while there is no value.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Height 32, 40 or 48 px.',
    },
    {
      name: 'disabled, readonly, required, error, invalid, touched, dirty, errors, ariaLabel',
      type: '',
      default: '',
      description: 'As for el-time-picker. Read-only shows the value but does not open.',
    },
  ];
}
