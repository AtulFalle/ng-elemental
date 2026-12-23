import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElTextarea } from '@ng-elemental/ui/textarea/textarea';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-textarea-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElFormError,
    ElLabel,
    ElTabs,
    ElTab,
    ElTabContent,
    ElTextarea,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './textarea-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class TextareaDocPage {
  protected readonly installTab = signal('cli');

  protected readonly refundNote = signal(
    'We refunded the duplicate charge of €49.00 on 12 December. It reaches your card in 5 to 10 working days.',
  );
  protected readonly sms = signal(
    'Northfield: invoice INV-0418 for €1,240.00 is due on 20 Dec. Pay at northfield.co/pay',
  );
  protected readonly reply = signal(
    'Hi Priya,\n\nThe export now includes the tax column. Could you run it again and check the March totals?',
  );
  protected readonly cancelReason = signal('');
  protected readonly cancelInvalid = computed(
    () => this.cancelReason().trim().length === 0,
  );
  protected readonly auditNote =
    'Credit limit raised from €5,000 to €8,000 by M. Okafor on 3 Dec 2026.';
  protected readonly footerText =
    'Payment due within 30 days. Late payments incur 1% interest per month.';

  protected readonly heroCode = `<el-label htmlFor="refund-note">Note to the customer</el-label>
<el-textarea [(value)]="refundNote" [maxLength]="280" showCount inputId="refund-note" />`;

  protected readonly addCode = `npx @ng-elemental/cli add textarea`;

  protected readonly manualFilesCode = `ui/textarea/textarea.ts
ui/textarea/textarea.html
ui/textarea/textarea.scss`;

  protected readonly importSnippet = `import { ElTextarea } from './ui/textarea/textarea';`;

  protected readonly usageSnippet = `<el-textarea [(value)]="notes" ariaLabel="Internal notes" />`;

  protected readonly countCode = `<el-label htmlFor="sms">SMS reminder text</el-label>
<el-textarea [(value)]="sms" [maxLength]="160" showCount [rows]="2" inputId="sms" />`;

  protected readonly autosizeCode = `<el-label htmlFor="reply">Reply to ticket #4182</el-label>
<el-textarea [(value)]="reply" autosize [rows]="2" [maxRows]="6" inputId="reply" />`;

  protected readonly formsCode = `<!-- Signal forms: form(model, (path) => required(path.reason)) -->
<el-textarea [formField]="cancel.reason" ariaLabel="Why are you cancelling?" />

<!-- Reactive forms -->
<el-textarea formControlName="reason" ariaLabel="Why are you cancelling?" />

<!-- Template-driven forms -->
<el-textarea name="reason" [(ngModel)]="reason" required ariaLabel="Why are you cancelling?" />`;

  protected readonly validationCode = `<el-label htmlFor="cancel" required>Why are you cancelling?</el-label>
<el-textarea
  [(value)]="reason"
  required
  [error]="invalid()"
  [ariaDescribedby]="invalid() ? 'cancel-error' : ''"
  inputId="cancel"
/>
@if (invalid()) {
  <el-form-error id="cancel-error">
    Tell us in a sentence. It goes to the account manager, not a survey.
  </el-form-error>
}

// component
invalid = computed(() => this.reason().trim().length === 0);`;

  protected readonly statesCode = `<el-label htmlFor="audit">Audit note</el-label>
<el-textarea [value]="auditNote" readOnly [rows]="2" inputId="audit" />

<el-label htmlFor="footer">Footer text (set by finance)</el-label>
<el-textarea [value]="footerText" disabled [rows]="2" inputId="footer" />`;

  protected readonly sizesCode = `<el-textarea size="sm" [rows]="2" placeholder="Small" ariaLabel="Small" />
<el-textarea size="md" [rows]="2" placeholder="Medium" ariaLabel="Medium" />
<el-textarea size="lg" [rows]="2" placeholder="Large" ariaLabel="Large" />`;

  protected readonly scopedTokensCode = `.ticket-reply {
  --el-textarea-font-size: 0.9375rem;
  --el-radius-xs: 0.5rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description: 'Text content via [(value)].',
    },
    {
      name: 'rows',
      type: 'number',
      default: '3',
      description: 'Visible rows. With autosize, this is the minimum height.',
    },
    {
      name: 'autosize',
      type: 'boolean',
      default: 'false',
      description:
        'Grow and shrink with content between rows and maxRows. Disables the resize handle.',
    },
    {
      name: 'maxRows',
      type: 'number',
      default: '0',
      description:
        'Upper bound for autosize; content scrolls past it. 0 means no limit.',
    },
    {
      name: 'maxLength',
      type: 'number',
      default: '0',
      description: 'Native maxlength. 0 means no limit.',
    },
    {
      name: 'showCount',
      type: 'boolean',
      default: 'false',
      description:
        'Counter under the field ("12 / 72"), linked to the textarea with aria-describedby.',
    },
    {
      name: 'resize',
      type: "'none' | 'vertical' | 'horizontal' | 'both'",
      default: "'vertical'",
      description: 'Manual resize handle. Forced to none while autosize is on.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Padding and font size.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "''",
      description: 'Native placeholder. Not a replacement for a label.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Native disabled state.',
    },
    {
      name: 'readOnly',
      type: 'boolean',
      default: 'false',
      description: 'Native read-only state. Still focusable and selectable.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Native required attribute.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description:
        'Error border and aria-invalid now, whatever the form says. Pair with el-form-error for the message.',
    },
    {
      name: 'invalid, touched, dirty',
      type: 'boolean',
      default: 'false',
      description:
        'Set by Angular forms. The error state shows when the control is invalid and touched.',
    },
    {
      name: 'errors',
      type: 'readonly ElTextareaError[]',
      default: '[]',
      description:
        'Validation errors from signal forms, each with a kind and an optional message.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      default: 'false',
      description: 'Same as readOnly; the name signal forms bind.',
    },
    {
      name: 'inputId',
      type: 'string',
      default: 'auto',
      description:
        'Id of the native textarea, for el-label htmlFor. Generated when empty.',
    },
    {
      name: 'name',
      type: 'string',
      default: "''",
      description: 'Name attribute for form submission.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Accessible name when there is no visible label.',
    },
    {
      name: 'ariaDescribedby',
      type: 'string',
      default: "''",
      description:
        'Ids of helper or error text. The counter id is appended automatically.',
    },
  ];
}
