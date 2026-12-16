import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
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
  styleUrl: './page.scss',
})
export class CheckboxDocPage {
  protected readonly installTab = signal('cli');

  protected readonly overdueReminder = signal(true);
  protected readonly termsAccepted = signal(false);
  protected readonly attachPdf = signal(true);
  protected readonly ccOwner = signal(false);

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
      description: 'Error colour on the box and aria-invalid="true".',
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
