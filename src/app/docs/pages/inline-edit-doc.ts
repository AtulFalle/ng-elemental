import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElInlineEdit,
  ElInlineEditDisplay,
  ElInlineEditEditor,
} from '@ng-elemental/ui/inline-edit/inline-edit';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const required = (value: string) =>
  value.trim() === ''
    ? 'Enter a project name.'
    : value.length > 40
      ? `Keep it to 40 characters (${value.length} now).`
      : null;

@Component({
  selector: 'app-inline-edit-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElInlineEdit,
    ElInlineEditDisplay,
    ElInlineEditEditor,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './inline-edit-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class InlineEditDocPage {
  protected readonly installTab = signal('cli');
  /** Sample data: a fictional release checklist. */
  protected readonly title = signal('Release checklist for 2.4');
  protected readonly lastSaved = signal<string | null>(null);
  protected readonly project = signal('Harbour Street Café rebrand');
  protected readonly owner = signal('Ana Costa');
  protected readonly status = signal('In review');
  protected readonly required = required;
  protected readonly statuses = ['Draft', 'In review', 'Approved'];

  protected readonly heroCode = `<el-inline-edit
  [(value)]="title"
  label="title"
  (saved)="lastSaved.set($event)"
/>`;

  protected readonly addCode = `npx @ng-elemental/cli add inline-edit`;

  protected readonly manualFilesCode = `ui/inline-edit/inline-edit.ts
ui/inline-edit/inline-edit.html
ui/inline-edit/inline-edit.scss`;

  protected readonly importSnippet = `import { ElInlineEdit } from './ui/inline-edit/inline-edit';`;

  protected readonly usageSnippet = `<el-inline-edit [(value)]="title" label="title" />`;

  protected readonly validateCode = `required = (value: string) =>
  value.trim() === '' ? 'Enter a project name.' : null;

<el-inline-edit
  [(value)]="project"
  label="project name"
  [validate]="required"
  buttons
/>`;

  protected readonly blurCode = `<el-inline-edit [(value)]="owner" label="owner" blur="cancel" />`;

  protected readonly templatesCode = `<el-inline-edit [(value)]="status" label="status">
  <ng-template elInlineEditDisplay let-value>
    <strong>Status:</strong> {{ value }}
  </ng-template>
  <ng-template elInlineEditEditor let-draft let-setValue="setValue">
    <select aria-label="Status" [value]="draft" (change)="setValue($any($event.target).value)">
      @for (option of statuses; track option) {
        <option>{{ option }}</option>
      }
    </select>
  </ng-template>
</el-inline-edit>`;

  protected readonly keys: readonly [string, string][] = [
    ['Enter or Space', 'On the text: opens the editor with the text selected.'],
    [
      'Enter',
      'In the editor: saves, unless the validator returns a message. In a textarea, Ctrl or Cmd + Enter.',
    ],
    ['Escape', 'Drops the draft and closes the editor.'],
    [
      'Tab',
      'Moves to the Save and Cancel buttons when shown. Leaving the component applies blur.',
    ],
  ];

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description:
        'The saved value. Two-way with [(value)]; it changes only when a draft is saved.',
    },
    {
      name: 'editing',
      type: 'boolean',
      default: 'false',
      description: 'True while the editor is open. Two-way with [(editing)].',
    },
    {
      name: 'label',
      type: 'string',
      default: "'value'",
      description:
        'What is edited, in lower case. The text is a button named "Edit " followed by it, and the input is named by it.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "'Empty'",
      description: 'Shown in a muted colour when the value is empty.',
    },
    {
      name: 'validate',
      type: '(value: string) => string | null | undefined',
      default: 'undefined',
      description:
        'Called on save. A message keeps the editor open, marks the input invalid and is announced. Once shown, it is checked again on every change.',
    },
    {
      name: 'buttons',
      type: 'boolean',
      default: 'false',
      description: 'Shows Save and Cancel buttons after the input.',
    },
    {
      name: 'blur',
      type: "'save' | 'cancel' | 'none'",
      default: "'save'",
      description:
        'What focus leaving the component does. Focus moving to the buttons does not count.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables the button, so the editor cannot open.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Height of the text and of the input: 2, 2.5 or 3rem.',
    },
    {
      name: 'saveLabel',
      type: 'string',
      default: "'Save'",
      description: 'Text of the Save button.',
    },
    {
      name: 'cancelLabel',
      type: 'string',
      default: "'Cancel'",
      description: 'Text of the Cancel button.',
    },
  ];

  protected readonly outputs: PropDefinition[] = [
    {
      name: 'saved',
      type: 'string',
      default: '',
      description:
        'The new value, after it passed validation and value was set.',
    },
    {
      name: 'canceled',
      type: 'void',
      default: '',
      description: 'A draft was dropped with Escape, Cancel or blur="cancel".',
    },
  ];
}
