import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElFormError,
  ElLabel,
  ElTab,
  ElTabContent,
  ElTabs,
  ElTextarea,
} from '@ng-elemental/ui';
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
  styleUrl: './page.scss',
})
export class TextareaDocPage {
  protected readonly installTab = signal('cli');

  protected readonly notes = signal('');
  protected readonly summary = signal('');
  protected readonly message = signal('');
  protected readonly sm = signal('');
  protected readonly md = signal('');
  protected readonly lg = signal('');
  protected readonly reason = signal('');
  protected readonly reasonInvalid = computed(
    () => this.reason().trim().length === 0,
  );

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add textarea`;

  protected readonly manualFilesCode = `ui/textarea/textarea.ts
ui/textarea/textarea.html
ui/textarea/textarea.scss`;

  protected readonly importSnippet = `import { ElTextarea } from './ui/textarea/textarea';`;

  protected readonly usageSnippet = `<el-textarea [(value)]="notes" inputId="notes" rows="4" />`;

  protected readonly heroCode = `<el-label htmlFor="notes">Delivery notes</el-label>
<el-textarea
  [(value)]="notes"
  inputId="notes"
  placeholder="Gate code, floor, or where to leave the parcel"
/>`;

  protected readonly countCode = `<el-textarea
  [(value)]="summary"
  inputId="summary"
  maxLength="72"
  showCount
/>`;

  protected readonly autosizeCode = `<el-textarea
  [(value)]="message"
  inputId="message"
  autosize
  rows="2"
  maxRows="8"
/>`;

  protected readonly sizesCode = `<el-textarea size="sm" rows="2" ariaLabel="Small" />
<el-textarea size="md" rows="2" ariaLabel="Medium" />
<el-textarea size="lg" rows="2" ariaLabel="Large" />`;

  protected readonly statesCode = `<el-textarea value="Shipped on 12 Dec." readOnly ariaLabel="Read only" />
<el-textarea value="Locked after submission" disabled ariaLabel="Disabled" />`;

  protected readonly validationCode = `<el-label htmlFor="reason" required>Reason for refund</el-label>
<el-textarea
  inputId="reason"
  [(value)]="reason"
  required
  [error]="invalid()"
  ariaDescribedby="reason-err"
/>
@if (invalid()) {
  <el-form-error id="reason-err">Tell us what went wrong</el-form-error>
}`;

  protected readonly scopedTokensCode = `.support-form {
  --el-color-primary: #0f766e;
  --el-color-error: #b91c1c;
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
        'Error border and aria-invalid. Pair with el-form-error for the message.',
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
