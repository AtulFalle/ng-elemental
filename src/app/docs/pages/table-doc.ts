import { CurrencyPipe, JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBadge, type ElBadgeColor } from '@ng-elemental/ui/badge/badge';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElColumnSelector,
  type ElColumnOption,
} from '@ng-elemental/ui/column-selector/column-selector';
import { ElPagination } from '@ng-elemental/ui/pagination/pagination';
import {
  ElTable,
  ElTableCell,
  ElTableColumn,
  ElTableExpand,
  type ElTableExpanded,
  tableApplyQuery,
  type ElTableFilters,
  type ElTableFilterType,
  type ElTableLayout,
  type ElTableSort,
  tableLayoutOrder,
} from '@ng-elemental/ui/table/table';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';
import { ScrollFocus } from '../ui/scroll-focus';
import { groupingCode, TableGroupingExample } from './table-grouping-example';
import { csvCode, TableCsvExample } from './table-csv-example';
import { editingCode, TableEditingExample } from './table-editing-example';
import { treeCode, TableTreeExample } from './table-tree-example';

const LAYOUT_KEY = 'ng-elemental-docs-payments-layout';

function readLayout(): ElTableLayout {
  try {
    const saved = localStorage.getItem(LAYOUT_KEY);
    return saved ? (JSON.parse(saved) as ElTableLayout) : {};
  } catch {
    return {};
  }
}

type InvoiceStatus = 'Paid' | 'Sent' | 'Overdue' | 'Draft';

interface Invoice {
  id: string;
  customer: string;
  issued: string;
  due: string;
  amount: number;
  status: InvoiceStatus;
  lines: { item: string; amount: number }[];
}

const INVOICES: Invoice[] = [
  {
    id: 'INV-2038',
    customer: 'Northfield Dental',
    issued: '2026-11-02',
    due: '2026-12-02',
    amount: 1840,
    status: 'Paid',
    lines: [
      { item: 'Clinic plan, 8 seats, November', amount: 1600 },
      { item: 'SMS reminders, 1,200 messages', amount: 240 },
    ],
  },
  {
    id: 'INV-2039',
    customer: 'Harbour & Pike Legal',
    issued: '2026-11-05',
    due: '2026-12-05',
    amount: 4250,
    status: 'Overdue',
    lines: [
      { item: 'Team plan, 25 seats, November', amount: 3750 },
      { item: 'Data export, one-off', amount: 500 },
    ],
  },
  {
    id: 'INV-2040',
    customer: 'Oak Street Bakery',
    issued: '2026-11-20',
    due: '2026-12-20',
    amount: 290,
    status: 'Sent',
    lines: [{ item: 'Starter plan, 2 seats, November', amount: 290 }],
  },
  {
    id: 'INV-2041',
    customer: 'Lumen Physio',
    issued: '2026-12-01',
    due: '2026-12-31',
    amount: 960,
    status: 'Sent',
    lines: [
      { item: 'Clinic plan, 4 seats, December', amount: 800 },
      { item: 'SMS reminders, 800 messages', amount: 160 },
    ],
  },
  {
    id: 'INV-2042',
    customer: 'Brightwater Studio',
    issued: '2026-12-03',
    due: '2027-01-02',
    amount: 1500,
    status: 'Draft',
    lines: [{ item: 'Team plan, 10 seats, December', amount: 1500 }],
  },
];

const CUSTOMERS = [
  'Northfield Dental',
  'Harbour & Pike Legal',
  'Oak Street Bakery',
  'Lumen Physio',
  'Brightwater Studio',
  'Kestrel Logistics',
  'Fennel & Co',
  'Mill Lane Vets',
];

function isoDay(offset: number): string {
  const date = new Date(Date.UTC(2026, 0, 1) + offset * 86_400_000);
  return date.toISOString().slice(0, 10);
}

const STATUS_COLOR: Record<InvoiceStatus, ElBadgeColor> = {
  Paid: 'success',
  Sent: 'info',
  Overdue: 'error',
  Draft: 'neutral',
};

@Component({
  selector: 'app-table-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    JsonPipe,
    RouterLink,
    ElBadge,
    ElButton,
    ElColumnSelector,
    ElPagination,
    ElTable,
    ElTableColumn,
    ElTableCell,
    ElTableExpand,
    ElTabs,
    ElTab,
    ElTabContent,
    ScrollFocus,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
    TableGroupingExample,
    TableCsvExample,
    TableEditingExample,
    TableTreeExample,
  ],
  templateUrl: './table-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
  styles: `
    .docs-table-demo > el-table {
      min-width: 40rem;
    }

    .docs-table-pinned {
      display: grid;
      height: 20rem;
    }

    .docs-table-layout {
      display: grid;
      gap: var(--el-space-3);
      width: 100%;
    }

    .docs-table-layout__bar {
      display: flex;
      justify-content: flex-end;
      gap: var(--el-space-2);
    }

    .docs-table-lines {
      display: grid;
      gap: var(--el-space-1);
      max-width: 28rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .docs-table-lines li {
      display: flex;
      justify-content: space-between;
      gap: var(--el-space-4);
    }

    .docs-table-empty {
      margin: 0;
      padding: var(--el-space-4) 0;
      color: var(--el-color-on-surface-variant);
      text-align: center;
    }
  `,
})
export class TableDocPage {
  protected readonly installTab = signal('cli');

  protected readonly invoices = INVOICES;
  protected readonly sort = signal<ElTableSort>(null);
  protected readonly expanded = signal<ElTableExpanded>(['INV-2039']);
  protected readonly selected = signal<readonly string[]>(['INV-2002', 'INV-2003']);
  protected readonly allInvoicesSelected = signal(false);
  protected readonly selectionPageIndex = signal(1);
  protected readonly page = signal(1);
  protected readonly pageSize = signal(5);

  protected readonly allInvoices = Array.from({ length: 37 }, (_, i) => ({
    id: `INV-${2001 + i}`,
    customer: CUSTOMERS[i % CUSTOMERS.length],
    due: isoDay(i * 3),
    amount: 180 + ((i * 337) % 4200),
  }));

  protected readonly ledger = Array.from({ length: 5000 }, (_, i) => ({
    id: `PAY-${String(10001 + i)}`,
    date: isoDay(Math.floor(i / 14)),
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
    amount: 40 + ((i * 7919) % 3600),
  }));

  protected readonly sortedInvoices = computed(() => {
    const current = this.sort();
    const rows = [...INVOICES];
    if (!current) {
      return rows;
    }
    const key = current.name as 'customer' | 'due' | 'amount';
    const dir = current.direction === 'asc' ? 1 : -1;
    return rows.sort((a, b) => {
      const left = a[key];
      const right = b[key];
      const cmp =
        typeof left === 'number' && typeof right === 'number'
          ? left - right
          : String(left).localeCompare(String(right));
      return cmp * dir;
    });
  });

  protected readonly pagedInvoices = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.allInvoices.slice(start, start + this.pageSize());
  });

  protected readonly filters = signal<ElTableFilters>({ status: 'Sent' });
  protected readonly filterSort = signal<ElTableSort>(null);
  protected readonly statusOptions = (['Paid', 'Sent', 'Overdue', 'Draft'] as const).map(
    (value) => ({ value, label: value }),
  );
  private readonly filterTypes: Record<string, ElTableFilterType> = {
    customer: 'text',
    status: 'choice',
    amount: 'range',
    due: 'date-range',
  };
  protected readonly filteredInvoices = computed(() =>
    tableApplyQuery(
      INVOICES,
      { sort: this.filterSort(), filters: this.filters() },
      this.filterTypes,
    ),
  );

  protected readonly selectionPage = computed(() => {
    const start = (this.selectionPageIndex() - 1) * 5;
    return this.allInvoices.slice(start, start + 5);
  });

  protected statusColor(status: InvoiceStatus): ElBadgeColor {
    return STATUS_COLOR[status];
  }

  protected readonly heroCode = `<el-table [data]="invoices" ariaLabel="Invoices">
  <el-table-column name="id" label="Invoice" width="7rem" />
  <el-table-column name="customer" label="Customer" />
  <el-table-column name="due" label="Due" width="8rem" />
  <el-table-column name="amount" label="Amount" align="end" width="8rem">
    <ng-template elTableCell let-invoice>
      {{ invoice.amount | currency: 'EUR' }}
    </ng-template>
  </el-table-column>
  <el-table-column name="status" label="Status" width="7rem">
    <ng-template elTableCell let-invoice>
      <el-badge [content]="invoice.status" [color]="statusColor(invoice.status)" />
    </ng-template>
  </el-table-column>
</el-table>`;

  protected readonly groupingCode = groupingCode;
  protected readonly csvCode = csvCode;
  protected readonly editingCode = editingCode;
  protected readonly treeCode = treeCode;

  protected readonly addCode = `npx @ng-elemental/cli add table`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon progress empty-state checkbox button menu`;

  protected readonly manualFilesCode = `ui/table/table.ts
ui/table/table.html
ui/table/table.scss
ui/table/table-select.scss
ui/table/table-pinned.scss
ui/table/table-layout.scss
ui/table/table-layout.ts
ui/table/table-group.scss
ui/table/table-group.ts
ui/table/table-grouping.ts
ui/table/table-csv.ts
ui/table/table-csv-button.ts
ui/table/table-edit.ts
ui/table/table-edit-value.ts
ui/table/table-edit.scss
ui/table/table-cell-editor.ts
ui/table/table-tree.ts
ui/table/table-tree-data.ts
ui/table/table-tree.scss
ui/table/table-column.ts
ui/table/table-header.ts
ui/table/table-cell-def.ts
ui/table/table-expand.ts
ui/table/table-virtual.ts
ui/table/table.token.ts
ui/table/table-filter.ts
ui/table/table-query.ts`;

  protected readonly importSnippet = `import { ElTable, ElTableCell, ElTableColumn } from './ui/table/table';`;

  protected readonly usageSnippet = `<el-table [data]="tickets" ariaLabel="Open tickets">
  <el-table-column name="id" label="Ticket" />
  <el-table-column name="subject" label="Subject" />
  <el-table-column name="assignee" label="Assignee" />
</el-table>`;

  protected readonly sortCode = `<el-table [data]="sortedInvoices()" [(sort)]="sort" ariaLabel="Invoices">
  <el-table-column name="id" label="Invoice" />
  <el-table-column name="customer" label="Customer" sortable />
  <el-table-column name="due" label="Due" sortable />
  <el-table-column name="amount" label="Amount" sortable align="end" />
</el-table>

// component
sort = signal<ElTableSort>(null);

sortedInvoices = computed(() => {
  const current = this.sort();
  if (!current) return this.invoices;
  const dir = current.direction === 'asc' ? 1 : -1;
  return [...this.invoices].sort((a, b) => {
    const left = a[current.name];
    const right = b[current.name];
    const cmp = typeof left === 'number' ? left - right : String(left).localeCompare(right);
    return cmp * dir;
  });
});`;

  protected readonly expandCode = `<el-table
  [data]="invoices"
  [(expanded)]="expanded"
  expandVariant="multiple"
  ariaLabel="Invoices with line items"
>
  <el-table-column name="id" label="Invoice" />
  <el-table-column name="customer" label="Customer" />
  <el-table-column name="amount" label="Amount" align="end" />
  <ng-template elTableExpand let-invoice>
    <ul>
      @for (line of invoice.lines; track line.item) {
        <li>{{ line.item }} {{ line.amount | currency: 'EUR' }}</li>
      }
    </ul>
  </ng-template>
</el-table>

// component
expanded = signal<ElTableExpanded>(['INV-2039']);`;

  protected readonly paginationCode = `<el-table [data]="pagedInvoices()" size="sm" ariaLabel="All invoices">
  <el-table-column name="id" label="Invoice" />
  <el-table-column name="customer" label="Customer" />
  <el-table-column name="due" label="Due" />
  <el-table-column name="amount" label="Amount" align="end" />
  <el-pagination
    [(page)]="page"
    [(pageSize)]="pageSize"
    [total]="allInvoices.length"
    [pageSizeOptions]="[5, 10, 20]"
    showPageSize
    ariaLabel="All invoices, pages"
  />
</el-table>

// component
page = signal(1);
pageSize = signal(5);
pagedInvoices = computed(() => {
  const start = (this.page() - 1) * this.pageSize();
  return this.allInvoices.slice(start, start + this.pageSize());
});`;

  protected readonly statesCode = `<el-table [data]="invoices" [loading]="loading()" ariaLabel="Invoices">
  …
</el-table>

<el-table [data]="overdue()" ariaLabel="Overdue invoices">
  <el-table-column name="id" label="Invoice" />
  <el-table-column name="customer" label="Customer" />
  <p elTableEmpty>No overdue invoices. The oldest open one is due on 9 January.</p>
</el-table>`;

  protected readonly selectionCode = `<el-table
  [data]="page()"
  selectable
  [selectionTotal]="invoices.length"
  [(selection)]="selected"
  [(allSelected)]="allSelected"
  ariaLabel="Open invoices"
>
  <el-button elTableBulkActions size="sm" variant="outline">Download PDFs</el-button>
  <el-button elTableBulkActions size="sm" (click)="sendReminders()">Send reminders</el-button>
  <el-table-column name="id" label="Invoice" />
  <el-table-column name="customer" label="Customer" />
  <el-table-column name="due" label="Due" />
  <el-pagination [total]="invoices.length" [(page)]="pageIndex" [pageSize]="5" ariaLabel="Open invoices, pages" />
</el-table>

// component
selected = signal<readonly string[]>([]);
allSelected = signal(false); // true: every invoice, also on other pages
`;

  protected readonly filterCode = `<el-table
  [data]="rows()"
  [(sort)]="sort"
  [(filters)]="filters"
  ariaLabel="Invoices"
>
  <el-table-column name="id" label="Invoice" />
  <el-table-column name="customer" label="Customer" filter="text" />
  <el-table-column name="status" label="Status" filter="choice" [filterOptions]="statuses" />
  <el-table-column name="amount" label="Amount" filter="range" align="end" sortable />
  <el-table-column name="due" label="Due" filter="date-range" />
</el-table>

// component: filter in the browser
filters = signal<ElTableFilters>({ status: 'Sent' });
sort = signal<ElTableSort>(null);
rows = computed(() =>
  tableApplyQuery(this.invoices, { sort: this.sort(), filters: this.filters() }, {
    customer: 'text', status: 'choice', amount: 'range', due: 'date-range',
  }),
);

// or on a server: (queryChange)="load($event)"
// { sort: { name: 'amount', direction: 'asc' }, filters: { status: 'Sent', amount: { min: 500, max: null } } }`;

  protected readonly pinnedCode = `<el-table [data]="ledger" selectable stickyHeader ariaLabel="Payments">
  <el-table-column name="id" label="Payment" width="8rem" pinned="start" />
  <el-table-column name="date" label="Date" width="8rem" />
  <el-table-column name="customer" label="Customer" width="14rem" />
  <!-- more columns -->
  <el-table-column name="amount" label="Amount" width="8rem" align="end" pinned="end" />
</el-table>`;

  protected readonly layoutColumns: readonly ElColumnOption[] = [
    { name: 'id', label: 'Payment', locked: true },
    { name: 'date', label: 'Date' },
    { name: 'customer', label: 'Customer' },
    { name: 'method', label: 'Method' },
    { name: 'reference', label: 'Reference' },
    { name: 'amount', label: 'Amount' },
  ];

  /** Saved in this browser, so the arrangement is still there after a reload. */
  protected readonly paymentsLayout = signal<ElTableLayout>(readLayout());

  /** The column selector lists the columns in the order the table shows them. */
  protected readonly layoutOptions = computed(() =>
    tableLayoutOrder(
      this.layoutColumns.map((column) => column.name),
      this.paymentsLayout().order,
    ).map((name) => this.layoutColumns.find((column) => column.name === name) as ElColumnOption),
  );

  protected readonly layoutCode = `<el-column-selector
  [columns]="columns"
  [hidden]="layout().hidden ?? []"
  (hiddenChange)="layout.set({ ...layout(), hidden: $event })"
/>
<el-button variant="ghost" size="sm" (click)="payments.resetLayout()">Reset columns</el-button>

<el-table #payments [data]="payments" resizable reorderable [(layout)]="layout" ariaLabel="Payments">
  <el-table-column name="id" label="Payment" width="9rem" pinned="start" [resizable]="false" />
  <el-table-column name="date" label="Date" width="8rem" />
  <el-table-column name="customer" label="Customer" width="14rem" [minWidth]="140" />
  <!-- more columns -->
</el-table>

// layout = signal<ElTableLayout>(JSON.parse(localStorage.getItem('payments-layout') ?? '{}'));
// effect(() => localStorage.setItem('payments-layout', JSON.stringify(this.layout())));
// { order: ['id', 'customer', 'date'], widths: { customer: 240 }, hidden: ['reference'] }`;

  constructor() {
    effect(() => {
      const layout = this.paymentsLayout();
      try {
        localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
      } catch {
        // Storage can be full or blocked; the layout then lasts until the page is closed.
      }
    });
  }

  protected readonly pinnedRows = Array.from({ length: 12 }, (_, i) => ({
    id: `PAY-${10001 + i}`,
    date: isoDay(300 + i),
    customer: CUSTOMERS[(i * 3) % CUSTOMERS.length],
    method: i % 3 === 0 ? 'Card' : 'Bank transfer',
    reference: `Order ${4100 + i * 7}`,
    region: ['North', 'Coast', 'City'][i % 3],
    amount: 40 + ((i * 7919) % 3600),
  }));

  protected readonly virtualCode = `<el-table
  [data]="ledger"
  virtual
  stickyHeader
  [itemHeight]="44"
  caption="Payment ledger, 5,000 entries"
>
  <el-table-column name="id" label="Entry" width="7rem" />
  <el-table-column name="date" label="Date" width="8rem" />
  <el-table-column name="customer" label="Customer" />
  <el-table-column name="amount" label="Amount" align="end" width="8rem" />
</el-table>`;

  protected readonly scopedTokensCode = `.audit-log {
  --el-table-pad: 0.375rem 0.75rem;
  --el-table-font: 0.75rem;
  --el-table-viewport-max: 40rem;
}`;

  protected readonly tableProps: PropDefinition[] = [
    {
      name: 'data',
      type: 'readonly object[]',
      default: '[]',
      description: 'The rows to render, already sorted, filtered and paged.',
    },
    {
      name: 'track',
      type: 'string',
      default: "'id'",
      description: 'Field that identifies a row, used for tracking and expanded ids. Falls back to the index.',
    },
    {
      name: 'sort',
      type: 'ElTableSort',
      default: 'null',
      description: '{ name, direction } of the sorted column, or null. Bind [(sort)].',
    },
    {
      name: 'expanded',
      type: 'string | string[]',
      default: "''",
      description: 'Open row id, or ids with expandVariant="multiple". Bind [(expanded)].',
    },
    {
      name: 'selectable',
      type: 'boolean',
      default: 'false',
      description: 'Adds a checkbox column, a select-all box in the header and the bulk bar.',
    },
    {
      name: 'selection',
      type: 'readonly string[]',
      default: '[]',
      description: 'Ids of the selected rows, from the track field. Two-way with [(selection)].',
    },
    {
      name: 'selectionTotal',
      type: 'number | null',
      default: 'null',
      description:
        'Rows in every page. Once the page is selected, the bar offers to select all of them.',
    },
    {
      name: 'allSelected',
      type: 'boolean',
      default: 'false',
      description: 'Every row in selectionTotal is selected, including other pages. Two-way.',
    },
    {
      name: 'highlightRows',
      type: 'boolean',
      default: 'false',
      description:
        'Hovering a row, or moving focus into it, sets highlightedRow to its id; leaving clears it.',
    },
    {
      name: 'highlightedRow',
      type: 'string | null',
      default: 'null',
      description:
        'Id of the row drawn as highlighted, from the track field. Two-way with [(highlightedRow)]. Set it from outside to mark a row, such as the month under a synced chart\'s crosshair (see Charts: linked table).',
    },
    {
      name: 'rowLabel',
      type: '((row: object) => string) | null',
      default: 'null',
      description: 'Names row checkboxes: "Select " + rowLabel(row). Defaults to the first cell.',
    },
    {
      name: 'expandVariant',
      type: "'single' | 'multiple'",
      default: "'single'",
      description: 'Whether opening a row closes the one that was open.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Cell padding and text size.',
    },
    {
      name: 'appearance',
      type: "'outlined' | 'plain'",
      default: "'outlined'",
      description: 'plain drops the outer border, radius and background.',
    },
    {
      name: 'striped',
      type: 'boolean',
      default: 'false',
      description: 'Shades every other row.',
    },
    {
      name: 'stickyHeader',
      type: 'boolean',
      default: 'false',
      description: "Keeps the header row at the top of the table's own scroll area.",
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description: 'Replaces the rows with the loading content and sets aria-busy.',
    },
    {
      name: 'empty',
      type: 'boolean',
      default: 'false',
      description: 'Shows the empty content even when data has rows.',
    },
    {
      name: 'virtual',
      type: 'boolean',
      default: 'false',
      description: 'Renders only the rows in view. Turns off expandable rows.',
    },
    {
      name: 'itemHeight',
      type: 'number',
      default: '44',
      description: 'Row height in pixels, used by virtual to place rows.',
    },
    {
      name: 'overscan',
      type: 'number',
      default: '5',
      description: 'Extra rows rendered above and below the visible ones with virtual.',
    },
    {
      name: 'caption',
      type: 'string',
      default: "''",
      description: 'Visible <caption>; also names the table.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Accessible name when there is no caption.',
    },
    {
      name: 'hiddenColumns',
      type: 'readonly string[]',
      default: '[]',
      description: 'Column names to leave out of the header and the rows.',
    },
    {
      name: 'resizable',
      type: 'boolean',
      default: 'false',
      description: 'Adds a resize handle to the end of each header. Arrow keys resize it by 16 pixels, with Shift by 64.',
    },
    {
      name: 'reorderable',
      type: 'boolean',
      default: 'false',
      description: 'Headers can be dragged to move their column, and each gets a menu with the same moves.',
    },
    {
      name: 'groupBy',
      type: 'string | readonly string[]',
      default: '[]',
      description: 'Field names to group rows by, one level each. Groups come in the order their first row comes in data.',
    },
    {
      name: 'collapsedGroups',
      type: 'readonly string[]',
      default: '[]',
      description: 'Keys of the folded groups, from tableGroupKey([...values]). Two-way with [(collapsedGroups)].',
    },
    {
      name: 'childrenKey',
      type: 'string',
      default: "''",
      description: 'Field with each row\'s child rows, such as children. Makes the table a tree with a toggle before the first cell. Ignored while groupBy is set.',
    },
    {
      name: 'hasChildren',
      type: '((row) => boolean) | null',
      default: 'null',
      description: 'Which rows can open. Without it, rows whose childrenKey field is a non-empty array. Needed for rows whose children loadChildren fetches.',
    },
    {
      name: 'loadChildren',
      type: '((row) => Promise<readonly object[]>) | null',
      default: 'null',
      description: 'Loads the children of a row the first time it opens. The rows are kept; after a failure the row offers Retry.',
    },
    {
      name: 'expandedRows',
      type: 'readonly string[]',
      default: '[]',
      description: 'Ids (from track) of the open tree rows. Two-way with [(expandedRows)]. Not the same as expanded, which opens detail rows.',
    },
    {
      name: 'layout',
      type: 'ElTableLayout',
      default: '{}',
      description: 'Order, widths in pixels and hidden columns, to save and load. Two-way with [(layout)].',
    },
    {
      name: 'filters',
      type: 'ElTableFilters',
      default: '{}',
      description: 'Active filters by column name. Two-way with [(filters)].',
    },
  ];

  protected readonly columnProps: PropDefinition[] = [
    {
      name: 'minWidth',
      type: 'number',
      default: '64',
      description: 'Narrowest width in pixels when the table is resizable.',
    },
    {
      name: 'aggregate',
      type: "'sum' | 'avg' | 'min' | 'max' | 'count' | ElTableAggregateFn | null",
      default: 'null',
      description: 'Total shown under this column in group rows. The built-in ones read the field as a number and skip empty values; a function gets the group rows and the column name.',
    },
    {
      name: 'exportValue',
      type: '((row) => unknown) | null',
      default: 'null',
      description: 'The value exportCsv() writes for a row, such as an amount in euros instead of cents. Without it the file gets row[name]; dates are written as ISO 8601.',
    },
    {
      name: 'editable',
      type: 'boolean',
      default: 'false',
      description: 'Lets people edit this column. Enter, F2, typing or a double-click opens the editor; Enter or clicking elsewhere saves, Escape cancels, Tab saves and edits the next editable cell.',
    },
    {
      name: 'editor',
      type: "'text' | 'number' | 'select' | 'date'",
      default: "'text'",
      description: 'The built-in editor. number saves a number, or null when empty. date edits YYYY-MM-DD strings and Date objects and saves the same kind. Put an ng-template elTableEditor in the column for any other control.',
    },
    {
      name: 'editOptions',
      type: 'readonly { value: string; label: string }[]',
      default: '[]',
      description: 'The choices for editor="select". The status message reads out the label of the saved choice.',
    },
    {
      name: 'validate',
      type: '((value, row) => string | null | undefined) | null',
      default: 'null',
      description: 'Checks the new value. Return a message to keep the editor open and show it under the control; return nothing to save.',
    },
    {
      name: 'resizable',
      type: 'boolean',
      default: 'true',
      description: 'Set to false to give this column no resize handle in a resizable table.',
    },
    {
      name: 'name',
      type: 'string',
      default: 'required',
      description: 'Field to read from each row, and the id used by sort and hiddenColumns.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Header text. Falls back to name.',
    },
    {
      name: 'sortable',
      type: 'boolean',
      default: 'false',
      description: 'Makes the header a sort button.',
    },
    {
      name: 'width',
      type: 'string',
      default: "''",
      description: 'CSS width, for example 8rem. Any width switches the table to a fixed layout.',
    },
    {
      name: 'align',
      type: "'start' | 'center' | 'end'",
      default: "'start'",
      description: 'Text alignment of the header and cells. Use end for amounts.',
    },
    {
      name: 'filter',
      type: "'text' | 'choice' | 'range' | 'date-range' | null",
      default: 'null',
      description: 'Shows a filter under the header.',
    },
    {
      name: 'filterOptions',
      type: '{ value: string; label: string }[]',
      default: '[]',
      description: 'The choices for filter="choice". The first option is always All.',
    },
    {
      name: 'pinned',
      type: "'start' | 'end' | null",
      default: 'null',
      description:
        'Keeps the column in view while the rows scroll sideways. Columns pinned to the start move first, those pinned to the end last.',
    },
  ];
}
