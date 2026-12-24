import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { form, FormField, minLength, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElOtpInput } from '@ng-elemental/ui/otp-input/otp-input';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-otp-input-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    ElButton,
    ElField,
    ElOtpInput,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './otp-input-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class OtpInputDocPage {
  protected readonly installTab = signal('cli');

  /** The demo accepts any code except 000000. */
  protected readonly code = signal('');
  protected readonly status = signal('');
  protected readonly wrong = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly recovery = signal('');

  private readonly phoneModel = signal({ code: '' });
  protected readonly phone = form(this.phoneModel, (path) => {
    required(path.code, { message: 'Enter the code we sent by SMS.' });
    minLength(path.code, 6, { message: 'Enter all 6 digits.' });
  });
  protected readonly confirmed = signal('');

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected verify(code: string): void {
    this.wrong.set(false);
    this.status.set('Checking the code…');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (code === '000000') {
        this.wrong.set(true);
        this.status.set('That code is not right. Check the app and try again.');
        this.code.set('');
      } else {
        this.status.set('Signed in.');
      }
    }, 600);
  }

  protected confirmPhone(event: Event): void {
    event.preventDefault();
    this.phone().markAsTouched();
    if (this.phone().valid()) {
      this.confirmed.set('Phone number confirmed.');
    } else {
      this.phone().errorSummary()[0]?.fieldTree().focusBoundControl();
    }
  }

  protected readonly heroCode = `<el-field label="Code from your authenticator app">
  <el-otp-input [error]="wrong()" [(value)]="code" (completed)="verify($event)" />
</el-field>
<p role="status">{{ status() }}</p>`;

  protected readonly addCode = `npx @ng-elemental/cli add otp-input`;

  protected readonly manualFilesCode = `ui/otp-input/otp-input.ts
ui/otp-input/otp-input.html
ui/otp-input/otp-input.scss`;

  protected readonly importSnippet = `import { ElOtpInput } from './ui/otp-input/otp-input';`;

  protected readonly usageSnippet = `<el-otp-input ariaLabel="Verification code" (completed)="verify($event)" />`;

  protected readonly lettersCode = `<el-field label="Recovery code" description="One of the codes you saved when you set up two-factor sign-in.">
  <el-otp-input characters="alphanumeric" [length]="8" [separatorAfter]="4" [(value)]="recovery" />
</el-field>`;

  protected readonly otherFormsCode = `<!-- Reactive forms: code = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }) -->
<el-otp-input ariaLabel="Code" [formControl]="code" />

<!-- Template-driven forms -->
<el-otp-input ariaLabel="Code" name="code" [(ngModel)]="code" required />`;

  protected readonly formCode = `<form novalidate (submit)="confirm($event)">
  <el-field label="Code sent to +46 70 123 45 67">
    <el-otp-input [separatorAfter]="3" [formField]="phone.code" />
  </el-field>
  <el-button type="submit">Confirm</el-button>
</form>

// phone = form(this.phoneModel, (path) => {
//   required(path.code, { message: 'Enter the code we sent by SMS.' });
//   minLength(path.code, 6, { message: 'Enter all 6 digits.' });
// });`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string (model)',
      default: "''",
      description:
        'The code typed so far. Two-way with [(value)], and what Angular forms read and write.',
    },
    {
      name: 'length',
      type: 'number',
      default: '6',
      description: 'Number of boxes, from 1 to 12.',
    },
    {
      name: 'characters',
      type: "'digits' | 'alphanumeric'",
      default: "'digits'",
      description:
        'Digits open the number keypad on phones. Letters are shown in capitals.',
    },
    {
      name: 'separatorAfter',
      type: 'number',
      default: '0',
      description:
        'Draws a dash after this many boxes, e.g. 3 for 123–456. 0 draws none.',
    },
    {
      name: 'name',
      type: 'string',
      default: "'one-time-code'",
      description: 'Name of the native input.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Verification code'",
      description: 'Name of the field when there is no el-field label.',
    },
    {
      name: 'disabled, readOnly, required, error',
      type: 'boolean',
      default: 'false',
      description: 'As on el-input. error marks every box.',
    },
    {
      name: 'invalid, touched, dirty, errors',
      type: '',
      default: '',
      description:
        'Set by Angular forms. The error state shows once the field is invalid and was left.',
    },
    {
      name: 'inputId, ariaLabelledby, ariaDescribedby',
      type: 'string',
      default: "''",
      description:
        'Passed to the native input. Inside el-field they come from the field.',
    },
  ];
}
