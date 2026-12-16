import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElPagination } from '@ng-elemental/ui/pagination/pagination';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-pagination-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElPagination,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './pagination-doc.html',
  styleUrl: './page.scss',
})
export class PaginationDocPage {
  protected readonly installTab = signal('cli');
  protected readonly page = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly manyPage = signal(12);

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon
npx @ng-elemental/cli add button
npx @ng-elemental/cli add select
npx @ng-elemental/cli add pagination`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/pagination/pagination.ts
ui/pagination/pagination.html
ui/pagination/pagination.scss
ui/pagination/pagination-utils.ts`;

  protected readonly importSnippet = `import { ElPagination } from './ui/pagination/pagination'`;

  protected readonly usageSnippet = `<el-pagination [(page)]="page" [total]="100" [pageSize]="10" />`;

  protected readonly heroCode = `<div class="docs-pagination-demo">
  <el-pagination
    [page]="page()"
    (pageChange)="page.set($event)"
    [pageSize]="pageSize()"
    (pageSizeChange)="pageSize.set($event)"
    [total]="240"
  />
</div>`;

  protected readonly usageCode = `<el-pagination
  [(page)]="page"
  [(pageSize)]="pageSize"
  [total]="240"
/>`;

  protected readonly manyPagesCode = `<el-pagination
  [(page)]="page"
  [total]="1000"
  [pageSize]="20"
/>`;

  protected readonly pageSizeCode = `<el-pagination
  [(page)]="page"
  [(pageSize)]="pageSize"
  [total]="480"
  showPageSize
/>`;

  protected readonly compactCode = `<el-pagination
  [(page)]="page"
  [total]="40"
  [pageSize]="10"
  size="sm"
  [showFirstLast]="false"
/>`;

  protected readonly prevNextCode = `<el-pagination
  [(page)]="page"
  [total]="40"
  [pageSize]="10"
  size="sm"
  [showFirstLast]="false"
  [showPages]="false"
/>`;

  protected readonly scopedTokensCode = `.settings-panel {
  --el-color-primary: #059669;
  --el-color-on-primary: #ffffff;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'page',
      type: 'number',
      default: '1',
      description: 'Current 1-based page. Two-way bindable.',
    },
    {
      name: 'pageSize',
      type: 'number',
      default: '20',
      description: 'Rows per page. Two-way bindable.',
    },
    {
      name: 'total',
      type: 'number',
      default: '0',
      description: 'Total item count. Used to compute page count.',
    },
    {
      name: 'pageSizeOptions',
      type: 'number[]',
      default: '[10, 20, 50]',
      description: 'Options for the page-size select when showPageSize is set.',
    },
    {
      name: 'siblingCount',
      type: 'number',
      default: '1',
      description: 'Pages shown on each side of the current page.',
    },
    {
      name: 'showFirstLast',
      type: 'boolean',
      default: 'true',
      description: 'First and last page buttons.',
    },
    {
      name: 'showPages',
      type: 'boolean',
      default: 'true',
      description: 'Numbered page buttons. Set false for previous/next only.',
    },
    {
      name: 'showPageSize',
      type: 'boolean',
      default: 'false',
      description: 'Rows-per-page select (requires select).',
    },
    {
      name: 'size',
      type: `'sm' | 'md' | 'lg'`,
      default: `'md'`,
      description: 'Control size, matching Button.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables every control.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: `'Pagination'`,
      description: 'Accessible name for the navigation landmark.',
    },
  ];
}
