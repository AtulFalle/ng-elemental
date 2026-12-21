import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElEmptyState } from '@ng-elemental/ui/empty-state/empty-state';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-empty-state-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElEmptyState,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './empty-state-doc.html',
  styleUrl: './page.scss',
})
export class EmptyStateDocPage {
  protected readonly installTab = signal('cli');
  protected readonly query = signal('acme');

  protected readonly addCode = `npx @ng-elemental/cli add empty-state`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/empty-state/empty-state.ts
ui/empty-state/empty-state.html
ui/empty-state/empty-state.scss`;

  protected readonly importSnippet = `import { ElEmptyState } from './ui/empty-state/empty-state';`;

  protected readonly usageSnippet = `<el-empty-state
  icon="file-invoice"
  title="No invoices yet"
  description="Invoices you create or import show up here."
/>`;

  protected readonly heroCode = `<el-empty-state
  icon="file-invoice"
  title="No invoices yet"
  description="Invoices you create or import show up here, newest first."
>
  <div elEmptyStateActions>
    <el-button>Create invoice</el-button>
    <el-button variant="ghost">Import CSV</el-button>
  </div>
</el-empty-state>`;

  protected readonly searchCode = `<el-empty-state
  icon="magnifying-glass"
  [title]="'No invoices match “' + query() + '”'"
  description="Search looks at invoice numbers, customer names and line items."
>
  Filters still on: Status is Overdue, Issued in 2026.
  <div elEmptyStateActions>
    <el-button variant="secondary" (click)="clearFilters()">Clear filters</el-button>
  </div>
</el-empty-state>`;

  protected readonly smallCode = `<div class="payments-panel">
  <h3>Payments</h3>
  <el-empty-state
    size="sm"
    icon="money-bill-transfer"
    title="No payments recorded"
    description="Payments appear here once the customer pays or you mark the invoice paid."
  />
</div>`;

  protected readonly doneCode = `<el-empty-state
  icon="circle-check"
  title="Nothing to review"
  description="All 14 expense claims from this week are approved. New claims arrive on Monday."
/>`;

  protected readonly scopedTokensCode = `.reports-page {
  --el-color-on-surface-variant: #57534e;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'icon',
      type: 'string | ElIconData',
      default: "''",
      description:
        'Icon object or name, above the title. Left out when empty.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'What is empty, in one line. Left out when empty.',
    },
    {
      name: 'description',
      type: 'string',
      default: "''",
      description: 'Why it is empty or what fills it. Left out when empty.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description:
        'Padding, icon and type size. sm fits inside a card or table body.',
    },
  ];
}
