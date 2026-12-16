import { CurrencyPipe, JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBadge, type ElBadgeColor } from '@ng-elemental/ui/badge/badge';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElPagination } from '@ng-elemental/ui/pagination/pagination';
import {
  ElTable,
  ElTableCell,
  ElTableColumn,
  ElTableExpand,
  ElTableHeader,
  type ElTableExpanded,
  type ElTableSort,
} from '@ng-elemental/ui/table/table';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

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
    ElCheckbox,
    ElPagination,
    ElTable,
    ElTableColumn,
    ElTableHeader,
    ElTableCell,
    ElTableExpand,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './table-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-table-demo > el-table {
      min-width: 34rem;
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
  protected readonly selected = signal<ReadonlySet<string>>(new Set(['INV-2039']));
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

  protected readonly allSelected = computed(
    () => this.selected().size === INVOICES.length,
  );

  protected readonly someSelected = computed(
    () => this.selected().size > 0 && !this.allSelected(),
  );

  protected statusColor(status: InvoiceStatus): ElBadgeColor {
    return STATUS_COLOR[status];
  }

  protected toggleSelected(id: string, checked: boolean): void {
    const next = new Set(this.selected());
    if (checked) {
      next.add(id);
    } else {
      next.delete(id);
    }
    this.selected.set(next);
  }

  protected selectAll(checked: boolean): void {
    this.selected.set(checked ? new Set(INVOICES.map((row) => row.id)) : new Set());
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

  protected readonly addCode = `npx @ng-elemental/cli add table`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon progress empty-state`;

  protected readonly manualFilesCode = `ui/table/table.ts
ui/table/table.html
ui/table/table.scss
ui/table/table-column.ts
ui/table/table-header.ts
ui/table/table-cell-def.ts
ui/table/table-expand.ts
ui/table/table-virtual.ts
ui/table/table.token.ts`;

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

  protected readonly selectionCode = `<el-table [data]="invoices" ariaLabel="Invoices to send reminders for">
  <el-table-column name="select" width="3rem">
    <ng-template elTableHeader>
      <el-checkbox
        [checked]="allSelected()"
        [indeterminate]="someSelected()"
        (checkedChange)="selectAll($event)"
      >
        <span class="sr-only">Select all invoices</span>
      </el-checkbox>
    </ng-template>
    <ng-template elTableCell let-invoice>
      <el-checkbox
        [checked]="selected().has(invoice.id)"
        (checkedChange)="toggleSelected(invoice.id, $event)"
      >
        <span class="sr-only">Select {{ invoice.id }}</span>
      </el-checkbox>
    </ng-template>
  </el-table-column>
  <el-table-column name="id" label="Invoice" />
  <el-table-column name="customer" label="Customer" />
  <el-table-column name="status" label="Status" />
</el-table>
<el-button size="sm" [disabled]="selected().size === 0">
  Send {{ selected().size }} reminders
</el-button>

// component
selected = signal<ReadonlySet<string>>(new Set());
allSelected = computed(() => this.selected().size === this.invoices.length);
someSelected = computed(() => this.selected().size > 0 && !this.allSelected());`;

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

  protected readonly denseCode = `<el-table [data]="invoices" size="sm" striped appearance="plain" ariaLabel="Invoices">
  <el-table-column name="id" label="Invoice" />
  <el-table-column name="customer" label="Customer" />
  <el-table-column name="issued" label="Issued" />
  <el-table-column name="due" label="Due" />
  <el-table-column name="status" label="Status" />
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
  ];

  protected readonly columnProps: PropDefinition[] = [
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
  ];
}
