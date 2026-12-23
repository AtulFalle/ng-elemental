import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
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
    ElButton,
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
  styleUrls: ['./page.scss', './page-demos.scss', './pagination-doc.scss'],
})
export class PaginationDocPage {
  protected readonly installTab = signal('cli');
  protected readonly page = signal(2);
  protected readonly pageSize = signal(20);
  protected readonly manyPage = signal(12);
  protected readonly widePage = signal(12);
  protected readonly sizedPage = signal(1);
  protected readonly sizedPageSize = signal(25);
  protected readonly compactPage = signal(3);
  protected readonly loading = signal(true);

  protected readonly firstRow = computed(
    () => (this.page() - 1) * this.pageSize() + 1,
  );
  protected readonly lastRow = computed(() =>
    Math.min(this.page() * this.pageSize(), 240),
  );

  protected readonly addCode = `npx @ng-elemental/cli add pagination`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon button select`;

  protected readonly manualFilesCode = `ui/pagination/pagination.ts
ui/pagination/pagination.html
ui/pagination/pagination.scss
ui/pagination/pagination-utils.ts`;

  protected readonly importSnippet = `import { ElPagination } from './ui/pagination/pagination';`;

  protected readonly usageSnippet = `<el-pagination [(page)]="page" [total]="240" [pageSize]="20" />`;

  protected readonly heroCode = `<p>Showing {{ firstRow() }}–{{ lastRow() }} of 240 invoices</p>
<el-pagination ariaLabel="Invoice pages" [(page)]="page" [pageSize]="20" [total]="240" />`;

  protected readonly siblingsCode = `<!-- one page either side of the current one -->
<el-pagination [(page)]="page" [total]="1000" [pageSize]="20" />

<!-- two either side -->
<el-pagination [(page)]="page" [total]="1000" [pageSize]="20" [siblingCount]="2" />`;

  protected readonly pageSizeCode = `<el-pagination
  ariaLabel="Customer pages"
  [(page)]="page"
  [(pageSize)]="pageSize"
  [total]="1284"
  [pageSizeOptions]="[25, 50, 100]"
  showPageSize
/>`;

  protected readonly compactCode = `<span>Page {{ page() }} of 12</span>
<el-pagination
  size="sm"
  [(page)]="page"
  [total]="240"
  [pageSize]="20"
  [showPages]="false"
  [showFirstLast]="false"
/>`;

  protected readonly disabledCode = `<el-pagination [(page)]="page" [total]="240" [pageSize]="20" [disabled]="loading()" />`;

  protected readonly scopedTokensCode = `.invoice-table-footer {
  --el-color-on-surface-variant: #475569;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'page',
      type: 'number',
      default: '1',
      description:
        'Current page, starting at 1. Two-way with [(page)]. Values outside the range are shown as the first or last page.',
    },
    {
      name: 'pageSize',
      type: 'number',
      default: '20',
      description:
        'Rows per page. Two-way with [(pageSize)]; picking a new size also sets page to 1.',
    },
    {
      name: 'total',
      type: 'number',
      default: '0',
      description: 'Total number of rows. 0 still shows one page.',
    },
    {
      name: 'pageSizeOptions',
      type: 'readonly number[]',
      default: '[10, 20, 50]',
      description: 'Choices in the rows-per-page select.',
    },
    {
      name: 'siblingCount',
      type: 'number',
      default: '1',
      description:
        'Page buttons shown either side of the current page. First and last are always shown.',
    },
    {
      name: 'showFirstLast',
      type: 'boolean',
      default: 'true',
      description: 'Shows the first-page and last-page buttons.',
    },
    {
      name: 'showPages',
      type: 'boolean',
      default: 'true',
      description: 'Shows the numbered page buttons.',
    },
    {
      name: 'showPageSize',
      type: 'boolean',
      default: 'false',
      description: 'Shows the "Rows" select after the buttons.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Size of every button and the select.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables every button and the select.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Pagination'",
      description: 'Name of the navigation landmark.',
    },
  ];
}
