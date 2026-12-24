import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface ExportColumn {
  readonly id: string;
  readonly label: string;
  readonly checked: boolean;
}

@Component({
  selector: 'app-checkbox-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElCheckbox,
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
  templateUrl: './checkbox-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class CheckboxDocPage {
  protected readonly installTab = signal('cli');

  protected readonly overdueReminder = signal(true);
  protected readonly termsAccepted = signal(false);
  protected readonly attachPdf = signal(true);
  protected readonly ccOwner = signal(false);

  private readonly workspaceModel = signal({ terms: false });
  protected readonly workspace = form(this.workspaceModel, (path) => {
    required(path.terms, { message: 'Accept the terms to create the workspace.' });
  });
  protected readonly created = signal(false);
  protected readonly termsError = computed(() => {
    const field = this.workspace.terms();
    return field.touched() && field.invalid()
      ? (field.errors()[0]?.message ?? '')
      : '';
  });

  protected createWorkspace(event: Event): void {
    event.preventDefault();
    this.workspace().markAsTouched();
    const first = this.workspace().errorSummary()[0];
    if (first) {
      this.created.set(false);
      first.fieldTree().focusBoundControl();
      return;
    }
    this.created.set(true);
  }

  protected readonly exportColumns = signal<ExportColumn[]>([
    { id: 'customer', label: 'Customer', checked: true },
    { id: 'amount', label: 'Amount', checked: true },
    { id: 'due-date', label: 'Due date', checked: false },
    { id: 'status', label: 'Status', checked: false },
  ]);

  protected readonly allColumns = computed(() =>
    this.exportColumns().every((column) => column.checked),
  );

  protected readonly someColumns = computed(
    () =>
      !this.allColumns() &&
      this.exportColumns().some((column) => column.checked),
  );

  protected setAllColumns(checked: boolean): void {
    this.exportColumns.update((columns) =>
      columns.map((column) => ({ ...column, checked })),
    );
  }

  protected setColumn(id: string, checked: boolean): void {
    this.exportColumns.update((columns) =>
      columns.map((column) =>
        column.id === id ? { ...column, checked } : column,
      ),
    );
  }

  protected readonly heroCode = `<el-checkbox [(checked)]="overdueReminder" inputId="overdue-reminder">
  Email me when an invoice is 7 days overdue
</el-checkbox>`;

  protected readonly addCode = `npx @ng-elemental/cli add checkbox`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/checkbox/checkbox.ts
ui/checkbox/checkbox.html
ui/checkbox/checkbox.scss`;

  protected readonly importSnippet = `import { ElCheckbox } from './ui/checkbox/checkbox';`;

  protected readonly usageSnippet = `<el-checkbox [(checked)]="attachPdf" inputId="attach-pdf">
  Attach PDF to invoice emails
</el-checkbox>`;

  protected readonly selectAllCode = `<el-checkbox
  [checked]="allColumns()"
  [indeterminate]="someColumns()"
  (checkedChange)="setAllColumns($event)"
  inputId="export-all"
>
  All columns
</el-checkbox>
@for (column of columns(); track column.id) {
  <el-checkbox
    [checked]="column.checked"
    (checkedChange)="setColumn(column.id, $event)"
    [inputId]="'export-' + column.id"
  >
    {{ column.label }}
  </el-checkbox>
}

// component
allColumns = computed(() => this.columns().every((c) => c.checked));
someColumns = computed(
  () => !this.allColumns() && this.columns().some((c) => c.checked),
);

setAllColumns(checked: boolean) {
  this.columns.update((cols) => cols.map((c) => ({ ...c, checked })));
}`;

  protected readonly disabledCode = `<el-checkbox [checked]="true" [disabled]="true" inputId="export-number">
  Invoice number (always exported)
</el-checkbox>
<el-checkbox [disabled]="true" inputId="export-tax">
  Tax breakdown (needs a VAT number in Settings)
</el-checkbox>`;

  protected readonly errorCode = `<el-checkbox
  [(checked)]="termsAccepted"
  [error]="!termsAccepted()"
  inputId="dpa-terms"
>
  I agree to the data processing terms
</el-checkbox>
@if (!termsAccepted()) {
  <el-form-error>Accept the terms to create the workspace.</el-form-error>
}`;

  protected readonly formCode = `<form novalidate (submit)="create($event)">
  <el-checkbox [formField]="workspace.terms" inputId="dpa-terms">
    I agree to the data processing terms
  </el-checkbox>
  @if (error(); as message) {
    <el-form-error>{{ message }}</el-form-error>
  }
  <el-button type="submit" size="sm">Create workspace</el-button>
</form>

// component
import { form, FormField, required } from '@angular/forms/signals';

model = signal({ terms: false });
workspace = form(this.model, (path) => {
  required(path.terms, { message: 'Accept the terms to create the workspace.' });
});
error = computed(() => {
  const field = this.workspace.terms();
  return field.touched() && field.invalid() ? field.errors()[0]?.message ?? '' : '';
});

create(event: Event) {
  event.preventDefault();
  this.workspace().markAsTouched();
  // Focus the first invalid field
  this.workspace().errorSummary()[0]?.fieldTree().focusBoundControl();
}`;

  protected readonly otherFormsCode = `<!-- Reactive forms: terms = new FormControl(false, Validators.requiredTrue) -->
<form [formGroup]="workspace">
  <el-checkbox formControlName="terms">I agree to the data processing terms</el-checkbox>
</form>

<!-- Template-driven forms -->
<form>
  <el-checkbox name="terms" [(ngModel)]="terms">I agree to the data processing terms</el-checkbox>
</form>`;

  protected readonly labelLeftCode = `<el-checkbox labelPosition="left" [(checked)]="attachPdf" inputId="attach-pdf">
  Attach PDF to invoice emails
</el-checkbox>
<el-checkbox labelPosition="left" [(checked)]="ccOwner" inputId="cc-owner">
  Copy the account owner
</el-checkbox>`;

  protected readonly scopedTokensCode = `.billing-settings {
  --el-color-primary: #059669;
  --el-color-on-primary: #ffffff;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'checked',
      type: 'boolean',
      default: 'false',
      description: 'Whether the box is ticked. Bind with [(checked)].',
    },
    {
      name: 'indeterminate',
      type: 'boolean',
      default: 'false',
      description:
        'Draws a dash and sets aria-checked="mixed". Takes precedence over checked for display.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Sets native disabled. The box keeps its checked state.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Error colour on the box and aria-invalid="true" now, whatever the form says.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Native required: the box has to be ticked. Forms set it from their required rule.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      default: 'false',
      description: 'Can be focused but not changed. Sets aria-readonly.',
    },
    {
      name: 'invalid, touched, dirty',
      type: 'boolean',
      default: 'false',
      description:
        'Set by Angular forms. The error state shows when the box is invalid and touched.',
    },
    {
      name: 'errors',
      type: 'readonly ElCheckboxError[]',
      default: '[]',
      description:
        'Validation errors from signal forms, each with a kind and an optional message.',
    },
    {
      name: 'labelPosition',
      type: "'left' | 'right'",
      default: "'right'",
      description: 'Which side of the box the label sits on.',
    },
    {
      name: 'inputId',
      type: 'string',
      default: "''",
      description: 'id of the native input, for an external <label for> or tests.',
    },
    {
      name: 'tabIndex',
      type: 'number | null',
      default: 'null',
      description:
        'tabindex of the native input. Use -1 when a parent widget (a tree row, a list option) manages focus.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: 'undefined',
      description:
        'Names a box with no visible label, such as a row checkbox in a table ("Select INV-2001").',
    },
    {
      name: 'name',
      type: 'string',
      default: "''",
      description: 'name submitted with a native <form>.',
    },
    {
      name: 'value',
      type: 'string',
      default: "''",
      description: 'value submitted with a native <form> when checked.',
    },
  ];
}
