import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
  type ElSegmentedButtonSize,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const INVOICE_COUNTS: Record<string, string> = {
  all: '42 invoices',
  unpaid: '9 unpaid invoices, €12,480 open',
  overdue: '3 overdue invoices, the oldest 34 days late',
  paid: '30 paid invoices this quarter',
};

@Component({
  selector: 'app-segmented-button-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElFormError,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './segmented-button-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-segmented-stack {
      align-items: flex-start;
    }
  `,
})
export class SegmentedButtonDocPage {
  protected readonly installTab = signal('cli');
  protected readonly filter = signal('unpaid');
  protected readonly period = signal('yearly');

  private readonly reportModel = signal({ period: '' });
  protected readonly report = form(this.reportModel, (path) => {
    required(path.period, { message: 'Pick a period to run the report.' });
  });
  protected readonly reportRun = signal(false);
  protected readonly periodError = computed(() => {
    const field = this.report.period();
    return field.touched() && field.invalid()
      ? (field.errors()[0]?.message ?? '')
      : '';
  });

  protected runReport(event: Event): void {
    event.preventDefault();
    this.report().markAsTouched();
    const first = this.report().errorSummary()[0];
    if (first) {
      this.reportRun.set(false);
      first.fieldTree().focusBoundControl();
      return;
    }
    this.reportRun.set(true);
  }

  protected readonly formCode = `<form novalidate (submit)="run($event)">
  <el-segmented-button [formField]="report.period" ariaLabel="Report period">
    <el-segmented-button-item value="week">Last 7 days</el-segmented-button-item>
    <el-segmented-button-item value="month">Last 30 days</el-segmented-button-item>
    <el-segmented-button-item value="quarter">This quarter</el-segmented-button-item>
  </el-segmented-button>
  @if (error(); as message) {
    <el-form-error>{{ message }}</el-form-error>
  }
  <el-button type="submit" size="sm">Run report</el-button>
</form>

// component
import { form, FormField, required } from '@angular/forms/signals';

model = signal({ period: '' });
report = form(this.model, (path) => {
  required(path.period, { message: 'Pick a period to run the report.' });
});
error = computed(() => {
  const field = this.report.period();
  return field.touched() && field.invalid() ? field.errors()[0]?.message ?? '' : '';
});

run(event: Event) {
  event.preventDefault();
  this.report().markAsTouched();
  // Focus the first invalid field
  this.report().errorSummary()[0]?.fieldTree().focusBoundControl();
}`;

  protected readonly otherFormsCode = `<!-- Reactive forms -->
<form [formGroup]="report">
  <el-segmented-button formControlName="period" ariaLabel="Report period">
    <el-segmented-button-item value="week">Last 7 days</el-segmented-button-item>
    <el-segmented-button-item value="month">Last 30 days</el-segmented-button-item>
  </el-segmented-button>
</form>

<!-- Template-driven forms -->
<form>
  <el-segmented-button name="period" [(ngModel)]="period" required ariaLabel="Report period">
    <el-segmented-button-item value="week">Last 7 days</el-segmented-button-item>
    <el-segmented-button-item value="month">Last 30 days</el-segmented-button-item>
  </el-segmented-button>
</form>`;
  protected readonly range = signal('30d');
  protected readonly export = signal('csv');
  protected readonly sizes: ElSegmentedButtonSize[] = ['sm', 'md', 'lg'];

  protected readonly filteredCount = computed(() => INVOICE_COUNTS[this.filter()] ?? '');

  protected readonly heroCode = `<el-segmented-button [(value)]="filter" ariaLabel="Show invoices">
  <el-segmented-button-item value="all">All</el-segmented-button-item>
  <el-segmented-button-item value="unpaid">Unpaid</el-segmented-button-item>
  <el-segmented-button-item value="overdue">Overdue</el-segmented-button-item>
  <el-segmented-button-item value="paid">Paid</el-segmented-button-item>
</el-segmented-button>

// component
filter = signal('unpaid');`;

  protected readonly addCode = `npx @ng-elemental/cli add segmented-button`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, for the sliding indicator)
ui/segmented-button/segmented-button.ts
ui/segmented-button/segmented-button.html
ui/segmented-button/segmented-button.scss
ui/segmented-button/segmented-button-item.ts
ui/segmented-button/segmented-button-item.html
ui/segmented-button/segmented-button-item.scss
ui/segmented-button/segmented-button.token.ts`;

  protected readonly importSnippet = `import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from './ui/segmented-button/segmented-button';`;

  protected readonly usageSnippet = `<el-segmented-button [(value)]="view" ariaLabel="Layout">
  <el-segmented-button-item value="list">List</el-segmented-button-item>
  <el-segmented-button-item value="board">Board</el-segmented-button-item>
</el-segmented-button>`;

  protected readonly variantsCode = `<el-segmented-button variant="primary" [(value)]="period" ariaLabel="Billing period">
  <el-segmented-button-item value="monthly">Monthly</el-segmented-button-item>
  <el-segmented-button-item value="yearly">Yearly</el-segmented-button-item>
</el-segmented-button>

<!-- variant="secondary" (default) and variant="ghost" take the same items -->`;

  protected readonly sizesCode = `<el-segmented-button size="sm" [(value)]="range" ariaLabel="Date range">
  <el-segmented-button-item value="7d">7 days</el-segmented-button-item>
  <el-segmented-button-item value="30d">30 days</el-segmented-button-item>
  <el-segmented-button-item value="90d">90 days</el-segmented-button-item>
</el-segmented-button>`;

  protected readonly disabledCode = `<el-segmented-button [(value)]="format" ariaLabel="Export format">
  <el-segmented-button-item value="csv">CSV</el-segmented-button-item>
  <el-segmented-button-item value="xlsx">Excel</el-segmented-button-item>
  <el-segmented-button-item value="pdf" disabled>PDF (Business plan)</el-segmented-button-item>
</el-segmented-button>

<el-segmented-button value="eur" disabled ariaLabel="Invoice currency">
  <el-segmented-button-item value="eur">EUR</el-segmented-button-item>
  <el-segmented-button-item value="usd">USD</el-segmented-button-item>
</el-segmented-button>`;

  protected readonly scopedTokensCode = `// Theme tokens inherit, so a wrapper works for them:
.report-toolbar {
  --el-color-secondary-container: var(--el-color-surface-container-high);
  --el-radius-sm: 0.25rem;
}

// The --el-segmented-* tokens are set on the component host per variant and
// size, so override them on the element itself:
.report-toolbar el-segmented-button.el-segmented-button {
  --el-segmented-item-padding: 0.375rem 0.75rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description: 'Value of the picked item. Bind [(value)]. Start with a value that matches an item.',
    },
    {
      name: 'variant',
      type: "'primary' | 'secondary' | 'ghost'",
      default: "'secondary'",
      description: 'Emphasis, with the same names as el-button.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Item padding and text size.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Locks every item and sets aria-disabled on the group.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'One item has to be picked. Sets aria-required on the group.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      default: 'false',
      description: 'Can be focused but not changed. Sets aria-readonly.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description:
        'Error border and aria-invalid="true" now, whatever the form says. Add the message with el-form-error.',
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
      type: 'readonly ElSegmentedButtonError[]',
      default: '[]',
      description:
        'Validation errors from signal forms, each with a kind and an optional message.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Accessible name of the radiogroup. Set it: there is no visible label.',
    },
    {
      name: 'indicator',
      type: "'slide' | 'instant'",
      default: "'slide'",
      description:
        'slide moves the highlight to the new option. instant jumps, as it does under reduced motion.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: 'required',
      description: 'Written to the group value when this item is picked.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Cannot be picked; skipped by the arrow keys.',
    },
  ];
}
