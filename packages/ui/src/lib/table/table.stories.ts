import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
} from '@angular/core';
import { ElColumnSelector, type ElColumnOption } from '../column-selector/column-selector';
import { ElButton } from '../button/button';
import { ElChip } from '../chip/chip';
import { ElIcon } from '../icon/icon';
import { ElPagination } from '../pagination/pagination';
import {
  ElTable,
  ElTableCell,
  ElTableColumn,
  ElTableExpand,
  ElTableHeader,
  tableApplyQuery,
  tableLayoutOrder,
  type ElTableExpanded,
  type ElTableLayout,
  type ElTableFilters,
  type ElTableFilterType,
  type ElTableSort,
} from './table';

const USERS = [
  {
    id: '1',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: 'Math',
    status: 'Active',
    bio: 'Notes on the Analytical Engine.',
  },
  {
    id: '2',
    name: 'Grace Hopper',
    email: 'grace@example.com',
    role: 'Navy',
    status: 'Away',
    bio: 'Compiler progress update.',
  },
  {
    id: '3',
    name: 'Alan Turing',
    email: 'alan@example.com',
    role: 'CS',
    status: 'Active',
    bio: 'On computable numbers.',
  },
  {
    id: '4',
    name: 'Katherine Johnson',
    email: 'kathy@example.com',
    role: 'NASA',
    status: 'Active',
    bio: 'Orbital mechanics.',
  },
];

const TABLE_IMPORTS = [
  ElTable,
  ElTableColumn,
  ElTableHeader,
  ElTableCell,
  ElTableExpand,
];

const meta: Meta<ElTable> = {
  title: 'Components/Table',
  component: ElTable,
  argTypes: {
    appearance: {
      control: 'select',
      options: ['outlined', 'plain'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    striped: { control: 'boolean' },
    stickyHeader: { control: 'boolean' },
  },
  args: {
    appearance: 'outlined',
    size: 'md',
    striped: false,
    stickyHeader: false,
  },
  render: (args) => ({
    props: { ...args, users: USERS },
    moduleMetadata: { imports: TABLE_IMPORTS },
    template: `
      <el-table
        [data]="users"
        [appearance]="appearance"
        [size]="size"
        [striped]="striped"
        [stickyHeader]="stickyHeader"
        ariaLabel="People"
      >
        <el-table-column name="name" label="Name" sortable width="12rem" />
        <el-table-column name="email" label="Email" />
        <el-table-column name="role" label="Role" />
      </el-table>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElTable>;

export const Default: Story = {};

export const CustomCell: Story = {
  render: () => ({
    props: { users: USERS },
    moduleMetadata: { imports: [...TABLE_IMPORTS, ElChip] },
    template: `
      <el-table [data]="users" ariaLabel="People">
        <el-table-column name="name" label="Name" />
        <el-table-column name="email" label="Email" />
        <el-table-column name="status" label="Status">
          <ng-template elTableCell let-user>
            <el-chip>{{ user.status }}</el-chip>
          </ng-template>
        </el-table-column>
      </el-table>
    `,
  }),
};

@Component({
  selector: 'el-table-sort-story-host',
  imports: [ElTable, ElTableColumn, ElTableHeader, ElIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-table
      [data]="rows()"
      [(sort)]="sort"
      ariaLabel="Sortable people"
    >
      <el-table-column name="name" label="Name" sortable width="12rem">
        <ng-template elTableHeader>
          <el-icon name="user" size="sm" />
          Name
        </ng-template>
      </el-table-column>
      <el-table-column name="email" label="Email" sortable />
      <el-table-column name="role" label="Role" />
    </el-table>
  `,
})
class TableSortStoryHost {
  protected readonly sort = signal<ElTableSort>(null);
  protected readonly rows = computed(() => {
    const current = this.sort();
    const list = [...USERS];
    if (!current) {
      return list;
    }
    return list.sort((a, b) => {
      const left = String(a[current.name as keyof typeof a] ?? '');
      const right = String(b[current.name as keyof typeof b] ?? '');
      const cmp = left.localeCompare(right);
      return current.direction === 'asc' ? cmp : -cmp;
    });
  });
}

export const Sortable: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableSortStoryHost] },
    template: `<el-table-sort-story-host />`,
  }),
};

@Component({
  selector: 'el-table-expand-story-host',
  imports: [ElTable, ElTableColumn, ElTableCell, ElTableExpand, ElChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-table
      [data]="users"
      [(expanded)]="expanded"
      ariaLabel="Expandable people"
    >
      <el-table-column name="name" label="Name" />
      <el-table-column name="status" label="Status">
        <ng-template elTableCell let-user>
          <el-chip>{{ user.status }}</el-chip>
        </ng-template>
      </el-table-column>
      <ng-template elTableExpand let-user>
        {{ user.bio }}
      </ng-template>
    </el-table>
  `,
})
class TableExpandStoryHost {
  protected readonly users = USERS;
  protected readonly expanded = signal<ElTableExpanded>('');
}

export const HiddenColumns: Story = {
  render: () => ({
    props: { users: USERS, hidden: ['email'] },
    moduleMetadata: { imports: TABLE_IMPORTS },
    template: `
      <el-table [data]="users" [hiddenColumns]="hidden" ariaLabel="People without email">
        <el-table-column name="name" label="Name" />
        <el-table-column name="email" label="Email" />
        <el-table-column name="role" label="Role" />
      </el-table>
    `,
  }),
  play: async ({ canvas }) => {
    const headers = canvas.getAllByRole('columnheader');
    await expect(headers.map((th) => th.textContent?.trim())).toEqual([
      'Name',
      'Role',
    ]);
    await expect(canvas.queryByText('ada@example.com')).toBeNull();
  },
};

export const Expandable: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableExpandStoryHost] },
    template: `<el-table-expand-story-host />`,
  }),
};

@Component({
  selector: 'el-table-page-story-host',
  imports: [ElTable, ElTableColumn, ElPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-table [data]="visible()" ariaLabel="Paged people">
      <el-table-column name="name" label="Name" />
      <el-table-column name="email" label="Email" />
      <el-table-column name="role" label="Role" />
      <el-pagination
        [(page)]="page"
        [(pageSize)]="pageSize"
        [total]="all.length"
        showPageSize
      />
    </el-table>
  `,
})
class TablePageStoryHost {
  protected readonly all = Array.from({ length: 48 }, (_, i) => ({
    id: String(i + 1),
    name: `Person ${i + 1}`,
    email: `p${i + 1}@example.com`,
    role: i % 2 ? 'Staff' : 'Lead',
  }));
  protected readonly page = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly visible = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.all.slice(start, start + this.pageSize());
  });
}

export const WithPagination: Story = {
  render: () => ({
    moduleMetadata: { imports: [TablePageStoryHost] },
    template: `<el-table-page-story-host />`,
  }),
};

export const EmptyAndLoading: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElTable, ElTableColumn] },
    template: `
      <div style="display: grid; gap: 1.5rem">
        <el-table [data]="[]" ariaLabel="Empty table">
          <el-table-column name="name" label="Name" />
          <el-table-column name="email" label="Email" />
        </el-table>
        <el-table [data]="[]" loading ariaLabel="Loading table">
          <el-table-column name="name" label="Name" />
          <el-table-column name="email" label="Email" />
        </el-table>
      </div>
    `,
  }),
};

export const StripedSticky: Story = {
  render: () => ({
    props: {
      users: Array.from({ length: 16 }, (_, i) => ({
        id: String(i + 1),
        name: `Person ${i + 1}`,
        email: `p${i + 1}@example.com`,
        role: 'Staff',
      })),
    },
    moduleMetadata: { imports: [ElTable, ElTableColumn] },
    template: `
      <el-table
        [data]="users"
        striped
        stickyHeader
        ariaLabel="Sticky header"
        style="max-height: 16rem"
      >
        <el-table-column name="name" label="Name" />
        <el-table-column name="email" label="Email" />
        <el-table-column name="role" label="Role" />
      </el-table>
    `,
  }),
};

@Component({
  selector: 'el-table-virtual-story-host',
  imports: [ElTable, ElTableColumn],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-table
      [data]="rows"
      virtual
      [itemHeight]="44"
      ariaLabel="Virtual people"
    >
      <el-table-column name="name" label="Name" />
      <el-table-column name="email" label="Email" />
      <el-table-column name="index" label="#" align="end" width="4rem" />
    </el-table>
  `,
})
class TableVirtualStoryHost {
  protected readonly rows = Array.from({ length: 1000 }, (_, i) => ({
    id: String(i + 1),
    name: `Person ${i + 1}`,
    email: `p${i + 1}@example.com`,
    index: i + 1,
  }));
}

export const Virtual: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableVirtualStoryHost] },
    template: `<el-table-virtual-story-host />`,
  }),
};

@Component({
  selector: 'el-table-select-story-host',
  imports: [ElTable, ElTableColumn, ElTableCell, ElButton, ElChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-table
      [data]="users"
      selectable
      [(selection)]="selection"
      ariaLabel="Team members"
    >
      <el-button elTableBulkActions variant="outline" size="sm">Export</el-button>
      <el-button elTableBulkActions variant="destructive" size="sm">Remove</el-button>
      <el-table-column name="name" label="Name" />
      <el-table-column name="email" label="Email" />
      <el-table-column name="status" label="Status">
        <ng-template elTableCell let-user>
          <el-chip>{{ user.status }}</el-chip>
        </ng-template>
      </el-table-column>
    </el-table>
    <p data-testid="selection">{{ selection().join(', ') || 'None' }}</p>
  `,
})
class TableSelectStoryHost {
  protected readonly users = USERS;
  protected readonly selection = signal<readonly string[]>([]);
}

/** A checkbox column, Shift + click for ranges and a bar for bulk actions while rows are selected. */
export const Selection: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableSelectStoryHost] },
    template: `<el-table-select-story-host />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const all = canvas.getByRole('checkbox', { name: 'Select all rows' });
    const toolbar = canvas.getByRole('toolbar', { hidden: true });

    await step('No bar until a row is selected', async () => {
      await expect(toolbar).not.toBeVisible();
    });

    await step('One row: the header shows the mixed state', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Select Ada Lovelace' }));
      await expect(all).toHaveAttribute('aria-checked', 'mixed');
      await expect(toolbar).toBeVisible();
      await expect(toolbar).toHaveTextContent('1 selected');
      await expect(canvas.getByText('1 row selected')).toHaveAttribute('role', 'status');
    });

    await step('Shift + click selects the rows in between', async () => {
      await userEvent.keyboard('{Shift>}');
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Select Alan Turing' }));
      await userEvent.keyboard('{/Shift}');
      await expect(canvas.getByTestId('selection')).toHaveTextContent('1, 2, 3');
      await expect(canvas.getByText('3 rows selected')).toBeInTheDocument();
    });

    await step('The header checkbox selects the rest, then clears all', async () => {
      await userEvent.click(all);
      await expect(all).toHaveAttribute('aria-checked', 'true');
      await expect(canvas.getByTestId('selection')).toHaveTextContent('1, 2, 3, 4');
      await userEvent.click(all);
      await expect(all).toHaveAttribute('aria-checked', 'false');
      await expect(canvas.getByText('No rows selected')).toBeInTheDocument();
    });

    await step('Clear selection empties it', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Select Grace Hopper' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Clear selection' }));
      await expect(canvas.getByTestId('selection')).toHaveTextContent('None');
    });
  },
};

@Component({
  selector: 'el-table-select-total-story-host',
  imports: [ElTable, ElTableColumn, ElButton, ElPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-table
      [data]="page()"
      selectable
      [selectionTotal]="orders.length"
      [(selection)]="selection"
      [(allSelected)]="allSelected"
      ariaLabel="Orders"
    >
      <el-button elTableBulkActions variant="outline" size="sm">Mark as shipped</el-button>
      <el-table-column name="number" label="Order" />
      <el-table-column name="customer" label="Customer" />
      <el-table-column name="total" label="Total" align="end" />
      <el-pagination
        [total]="orders.length"
        [pageSize]="5"
        [(page)]="pageIndex"
      />
    </el-table>
    <p data-testid="all">{{ allSelected() ? 'Every order' : selection().length + ' orders' }}</p>
  `,
})
class TableSelectTotalStoryHost {
  protected readonly orders = Array.from({ length: 42 }, (_, i) => ({
    id: String(1001 + i),
    number: `#${1001 + i}`,
    customer: ['Northwind', 'Contoso', 'Fabrikam', 'Litware'][i % 4],
    total: `$${(48 + i * 13.5).toFixed(2)}`,
  }));
  protected readonly pageIndex = signal(1);
  protected readonly selection = signal<readonly string[]>([]);
  protected readonly allSelected = signal(false);
  protected readonly page = computed(() =>
    this.orders.slice((this.pageIndex() - 1) * 5, this.pageIndex() * 5),
  );
}

/** One page is shown; once it is all selected, the bar offers every row in `selectionTotal`. */
export const SelectAllPages: Story = {
  name: 'Select all pages',
  render: () => ({
    moduleMetadata: { imports: [TableSelectTotalStoryHost] },
    template: `<el-table-select-total-story-host />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    await step('Selecting the page offers the total', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Select all rows' }));
      await expect(canvas.getByTestId('all')).toHaveTextContent('5 orders');
      await userEvent.click(canvas.getByRole('button', { name: 'Select all 42' }));
      await expect(canvas.getByTestId('all')).toHaveTextContent('Every order');
      await expect(canvas.getByText('All 42 rows selected')).toBeInTheDocument();
    });

    await step('Clearing one row leaves the rest of the page', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Select #1003' }));
      await expect(canvas.getByTestId('all')).toHaveTextContent('4 orders');
    });
  },
};

@Component({
  selector: 'el-table-select-virtual-story-host',
  imports: [ElTable, ElTableColumn],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-table
      [data]="rows"
      virtual
      selectable
      [(selection)]="selection"
      ariaLabel="Virtual selectable people"
    >
      <el-table-column name="name" label="Name" />
      <el-table-column name="email" label="Email" />
    </el-table>
    <p data-testid="virtual-count">{{ selection().length }}</p>
  `,
})
class TableSelectVirtualStoryHost {
  protected readonly rows = Array.from({ length: 1000 }, (_, i) => ({
    id: String(i + 1),
    name: `Person ${i + 1}`,
    email: `p${i + 1}@example.com`,
  }));
  protected readonly selection = signal<readonly string[]>([]);
}

/** Selection is kept by row id, so it survives rows leaving the rendered window. */
export const SelectionVirtual: Story = {
  name: 'Selection with virtual rows',
  render: () => ({
    moduleMetadata: { imports: [TableSelectVirtualStoryHost] },
    template: `<div style="height:20rem;display:grid"><el-table-select-virtual-story-host /></div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    await step('The header selects all 1000 rows, not only the rendered ones', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Select all rows' }));
      await expect(canvas.getByTestId('virtual-count')).toHaveTextContent('1000');
    });

    await step('A row scrolled back into view is still selected', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Select Person 2' }));
      const viewport = canvasElement.querySelector('.el-table__viewport') as HTMLElement;
      viewport.scrollTop = 20000;
      viewport.dispatchEvent(new Event('scroll'));
      viewport.scrollTop = 0;
      viewport.dispatchEvent(new Event('scroll'));
      await expect(
        await canvas.findByRole('checkbox', { name: 'Select Person 2' }),
      ).toHaveAttribute('aria-checked', 'false');
      await expect(canvas.getByRole('checkbox', { name: 'Select Person 1' })).toHaveAttribute(
        'aria-checked',
        'true',
      );
      await expect(canvas.getByTestId('virtual-count')).toHaveTextContent('999');
    });
  },
};

const INVOICES = [
  { id: 'INV-2038', customer: 'Northfield Dental', status: 'Paid', amount: 1840, due: '2026-12-02', owner: 'Mara', region: 'North', plan: 'Clinic' },
  { id: 'INV-2039', customer: 'Harbour & Pike Legal', status: 'Overdue', amount: 4250, due: '2026-12-05', owner: 'Ilya', region: 'Coast', plan: 'Team' },
  { id: 'INV-2040', customer: 'Oak Street Bakery', status: 'Sent', amount: 290, due: '2026-12-20', owner: 'Mara', region: 'City', plan: 'Starter' },
  { id: 'INV-2041', customer: 'Lumen Physio', status: 'Sent', amount: 960, due: '2026-12-31', owner: 'Noor', region: 'City', plan: 'Clinic' },
  { id: 'INV-2042', customer: 'Brightwater Studio', status: 'Overdue', amount: 1500, due: '2027-01-02', owner: 'Ilya', region: 'Coast', plan: 'Team' },
];

const INVOICE_FILTERS: Record<string, ElTableFilterType> = {
  customer: 'text',
  status: 'choice',
  amount: 'range',
  due: 'date-range',
};

@Component({
  selector: 'el-table-filter-story-host',
  imports: [ElTable, ElTableColumn],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-table
      [data]="rows()"
      [(sort)]="sort"
      [(filters)]="filters"
      ariaLabel="Invoices"
    >
      <el-table-column name="id" label="Invoice" width="7rem" />
      <el-table-column name="customer" label="Customer" filter="text" sortable />
      <el-table-column
        name="status"
        label="Status"
        filter="choice"
        width="8rem"
        [filterOptions]="statusOptions"
      />
      <el-table-column name="amount" label="Amount" filter="range" align="end" width="11rem" sortable />
      <el-table-column name="due" label="Due" filter="date-range" width="18rem" />
    </el-table>
    <pre data-testid="query">{{ queryText() }}</pre>
  `,
})
class TableFilterStoryHost {
  protected readonly sort = signal<ElTableSort>(null);
  protected readonly filters = signal<ElTableFilters>({});
  protected readonly statusOptions = ['Paid', 'Sent', 'Overdue'].map((value) => ({
    value,
    label: value,
  }));
  protected readonly rows = computed(() =>
    tableApplyQuery(INVOICES, { sort: this.sort(), filters: this.filters() }, INVOICE_FILTERS),
  );
  protected readonly queryText = computed(() =>
    JSON.stringify({ sort: this.sort(), filters: this.filters() }),
  );
}

/** Filters under the headers: text, a choice, a number range and a date range. */
export const Filters: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableFilterStoryHost] },
    template: `<el-table-filter-story-host />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const rowCount = () => canvasElement.querySelectorAll('tbody tr.el-table__row:not(.el-table__row--status)').length;

    await step('A text filter narrows the rows and is announced', async () => {
      await userEvent.type(canvas.getByRole('searchbox', { name: 'Filter Customer' }), 'oak');
      await expect(rowCount()).toBe(1);
      await expect(canvas.getByText('Filtered by Customer: oak')).toHaveAttribute('role', 'status');
      await userEvent.clear(canvas.getByRole('searchbox', { name: 'Filter Customer' }));
      await expect(rowCount()).toBe(5);
    });

    await step('A choice filter', async () => {
      await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Filter Status' }), 'Overdue');
      await expect(rowCount()).toBe(2);
      await expect(canvas.getByRole('combobox', { name: 'Filter Status' }).closest('el-table-filter')).toHaveClass('el-table-filter--active');
    });

    await step('A number range, and sort and filters in one object', async () => {
      await userEvent.type(canvas.getByRole('spinbutton', { name: 'Amount, at least' }), '2000');
      await expect(rowCount()).toBe(1);
      await userEvent.click(canvas.getByRole('button', { name: 'Amount' }));
      await expect(canvas.getByTestId('query')).toHaveTextContent(
        '{"sort":{"name":"amount","direction":"asc"},"filters":{"status":"Overdue","amount":{"min":2000,"max":null}}}',
      );
    });
  },
};

@Component({
  selector: 'el-table-pinned-story-host',
  imports: [ElTable, ElTableColumn],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="max-width: 32rem; height: 16rem; display: grid">
      <el-table [data]="rows" stickyHeader selectable ariaLabel="Pinned invoices">
        <el-table-column name="id" label="Invoice" width="7rem" pinned="start" />
        <el-table-column name="customer" label="Customer" width="14rem" filter="text" />
        <el-table-column name="owner" label="Owner" width="8rem" />
        <el-table-column name="region" label="Region" width="8rem" />
        <el-table-column name="plan" label="Plan" width="8rem" />
        <el-table-column name="due" label="Due" width="8rem" />
        <el-table-column name="amount" label="Amount" width="7rem" align="end" pinned="end" />
      </el-table>
    </div>
  `,
})
class TablePinnedStoryHost {
  protected readonly rows = [...INVOICES, ...INVOICES, ...INVOICES].map((row, i) => ({
    ...row,
    id: `${row.id}-${i}`,
  }));
}

/** The invoice number and the checkbox stay at the start and the amount at the end while the rest scrolls. */
export const PinnedColumns: Story = {
  name: 'Pinned columns',
  render: () => ({
    moduleMetadata: { imports: [TablePinnedStoryHost] },
    template: `<el-table-pinned-story-host />`,
  }),
  play: async ({ canvasElement, step }) => {
    const viewport = canvasElement.querySelector('.el-table__viewport') as HTMLElement;
    const head = () => canvasElement.querySelector('thead th[data-el-pin-key="id"]') as HTMLElement;
    const amount = () => canvasElement.querySelector('thead th[data-el-pin-key="amount"]') as HTMLElement;

    await step('Pinned cells stay in view while the rows scroll sideways', async () => {
      const before = head().getBoundingClientRect().left;
      viewport.scrollLeft = 200;
      viewport.scrollTop = 120;
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await expect(Math.round(head().getBoundingClientRect().left)).toBe(Math.round(before));
      await expect(getComputedStyle(head()).position).toBe('sticky');
      const box = viewport.getBoundingClientRect();
      await expect(Math.round(amount().getBoundingClientRect().right)).toBeLessThanOrEqual(Math.round(box.right));
      await expect(Math.round(head().getBoundingClientRect().top)).toBe(Math.round(box.top));
    });
  },
};

/** In right-to-left pages, start is on the right. */
export const PinnedColumnsRtl: Story = {
  name: 'Pinned columns, right to left',
  render: () => ({
    moduleMetadata: { imports: [TablePinnedStoryHost] },
    template: `<div dir="rtl"><el-table-pinned-story-host /></div>`,
  }),
  play: async ({ canvasElement, step }) => {
    await step('The column pinned to the start sits at the right edge', async () => {
      const viewport = canvasElement.querySelector('.el-table__viewport') as HTMLElement;
      const select = canvasElement.querySelector('thead th[data-el-pin-key="select"]') as HTMLElement;
      viewport.scrollLeft = -200;
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const gap = viewport.getBoundingClientRect().right - select.getBoundingClientRect().right;
      await expect(viewport.scrollLeft).toBeLessThan(0);
      await expect(Math.abs(gap)).toBeLessThanOrEqual(1);
    });
  },
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    moduleMetadata: { imports: [TableSortStoryHost, TableExpandStoryHost] },
    template: `
      <div style="display:grid;gap:1.5rem;max-width:36rem">
        <el-table-sort-story-host />
        <el-table-expand-story-host />
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const sortButton = canvas.getByRole('button', { name: 'Name' });
    const expandButton = canvas.getByRole('button', {
      name: 'Expand row Ada Lovelace',
    });

    await step('Sort state is on the header cell', async () => {
      await userEvent.click(sortButton);
      await expect(sortButton.closest('th')).toHaveAttribute(
        'aria-sort',
        'ascending',
      );
    });

    await step('Expand row is named and toggles', async () => {
      await userEvent.click(expandButton);
      await expect(
        canvas.getByRole('button', { name: 'Collapse row Ada Lovelace' }),
      ).toBeInTheDocument();
    });
  },
};

/** ARIA table checks: sort state, row names, the scroll region and row counts in a virtual table. */
export const AccessibilityPattern: Story = {
  name: 'Accessibility pattern',
  render: () => ({
    moduleMetadata: {
      imports: [TableSortStoryHost, TableExpandStoryHost, TableVirtualStoryHost],
    },
    template: `
      <div style="display:grid;gap:1.5rem;max-width:36rem">
        <el-table-sort-story-host />
        <el-table-expand-story-host />
        <div style="height:16rem;display:grid"><el-table-virtual-story-host /></div>
      </div>
    `,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    await step('Only the sorted column has aria-sort', async () => {
      const name = canvas.getByRole('button', { name: 'Name' });
      const headers = [...canvasElement.querySelectorAll('th[aria-sort]')];
      await expect(headers).toHaveLength(0);
      await userEvent.click(name);
      await expect(name.closest('th')).toHaveAttribute('aria-sort', 'ascending');
      await expect(name).not.toHaveAttribute('aria-label');
      await userEvent.click(name);
      await expect(name.closest('th')).toHaveAttribute('aria-sort', 'descending');
      await userEvent.click(name);
      await expect(name.closest('th')).not.toHaveAttribute('aria-sort');
    });

    await step('Expand buttons name their row', async () => {
      const ada = canvas.getByRole('button', { name: 'Expand row Ada Lovelace' });
      await expect(ada).toHaveAttribute('aria-expanded', 'false');
      await userEvent.click(ada);
      await expect(ada).toHaveAttribute('aria-expanded', 'true');
    });

    await step('A virtual table reports every row', async () => {
      const table = canvas.getByRole('table', { name: 'Virtual people' });
      await expect(table).toHaveAttribute('aria-rowcount', '1001');
      const rows = table.querySelectorAll('tbody tr[aria-rowindex]');
      await expect(rows[0]).toHaveAttribute('aria-rowindex', '2');
    });

    await step('A scrolling table is a named region', async () => {
      const region = await canvas.findByRole('region', { name: 'Virtual people' });
      await expect(region).toHaveAttribute('tabindex', '0');
    });

    await step('Loading and empty states are announced', async () => {
      const statuses = canvasElement.querySelectorAll('el-table [role="status"]');
      await expect(statuses.length).toBeGreaterThan(0);
    });
  },
};

const LAYOUT_COLUMNS: readonly ElColumnOption[] = [
  { name: 'id', label: 'Invoice', locked: true },
  { name: 'customer', label: 'Customer' },
  { name: 'status', label: 'Status' },
  { name: 'owner', label: 'Owner' },
  { name: 'due', label: 'Due' },
  { name: 'amount', label: 'Amount' },
];

@Component({
  selector: 'el-table-layout-story-host',
  imports: [ElTable, ElTableColumn, ElColumnSelector, ElButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display:grid;gap:0.75rem;max-width:44rem">
      <div style="display:flex;gap:0.5rem;justify-content:flex-end">
        <el-column-selector
          size="sm"
          [columns]="columnOptions()"
          [hidden]="layout().hidden ?? []"
          (hiddenChange)="layout.set({ ...layout(), hidden: $event })"
        />
        <el-button variant="ghost" size="sm" (click)="table.resetLayout()">Reset columns</el-button>
      </div>
      <el-table #table [data]="rows" resizable reorderable [(layout)]="layout" ariaLabel="Invoices to chase">
        <el-table-column name="id" label="Invoice" pinned="start" [resizable]="false" />
        <el-table-column name="customer" label="Customer" [minWidth]="120" />
        <el-table-column name="status" label="Status" />
        <el-table-column name="owner" label="Owner" />
        <el-table-column name="due" label="Due" />
        <el-table-column name="amount" label="Amount" align="end" />
      </el-table>
      <pre data-testid="layout" style="margin:0;font-size:0.75rem;white-space:pre-wrap">{{ layoutText() }}</pre>
    </div>
  `,
})
class TableLayoutStoryHost {
  readonly initial = input<ElTableLayout>({});
  protected readonly rows = INVOICES;
  readonly layout = signal<ElTableLayout>({});
  protected readonly layoutText = computed(() => JSON.stringify(this.layout()));
  /** The column selector lists the columns in the order the table shows them. */
  protected readonly columnOptions = computed(() => {
    const order = tableLayoutOrder(
      LAYOUT_COLUMNS.map((column) => column.name),
      this.layout().order,
    );
    return order.map((name) => LAYOUT_COLUMNS.find((column) => column.name === name)!);
  });

  constructor() {
    effect(() => this.layout.set(this.initial()));
  }
}

const layoutText = (canvasElement: HTMLElement) =>
  JSON.parse(canvasElement.querySelector('[data-testid="layout"]')?.textContent ?? '{}') as ElTableLayout;
const headerNames = (canvasElement: HTMLElement) =>
  [...canvasElement.querySelectorAll('thead tr:first-child th')].map((th) => th.getAttribute('data-el-pin-key'));

/** Drag a header edge or use the arrow keys to resize; drag a header or use its menu to move the column. */
export const ColumnLayout: Story = {
  name: 'Resize and reorder columns',
  render: () => ({
    moduleMetadata: { imports: [TableLayoutStoryHost] },
    template: `<el-table-layout-story-host />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const customerHead = () => canvasElement.querySelector('thead th[data-el-pin-key="customer"]') as HTMLElement;

    await step('The arrow keys resize a column and the width is saved in the layout', async () => {
      const handle = canvas.getByRole('separator', { name: 'Resize Customer' });
      handle.focus();
      const before = customerHead().offsetWidth;
      await waitFor(() => expect(handle).toHaveAttribute('aria-valuenow', String(before)));
      await userEvent.keyboard('{ArrowRight}');
      const saved = layoutText(canvasElement).widths ?? {};
      await expect(saved['customer']).toBe(before + 16);
      await expect(handle).toHaveAttribute('aria-valuenow', String(before + 16));
      await userEvent.keyboard('{Home}');
      await expect(layoutText(canvasElement).widths?.['customer']).toBe(120);
      await expect(canvas.queryByRole('separator', { name: 'Resize Invoice' })).toBeNull();
    });

    await step('Dragging the edge resizes without touching the rows', async () => {
      const handle = canvas.getByRole('separator', { name: 'Resize Status' });
      const body = canvasElement.querySelector('tbody') as HTMLElement;
      const mutations: MutationRecord[] = [];
      const observer = new MutationObserver((records) => mutations.push(...records));
      observer.observe(body, { subtree: true, childList: true, attributes: true, characterData: true });
      const start = layoutText(canvasElement).widths?.['status'] ?? 0;
      const box = handle.getBoundingClientRect();
      const at = (x: number) => ({ clientX: x, clientY: box.top + 4, pointerId: 1, bubbles: true, button: 0 });
      handle.dispatchEvent(new PointerEvent('pointerdown', at(box.left)));
      handle.dispatchEvent(new PointerEvent('pointermove', at(box.left + 30)));
      handle.dispatchEvent(new PointerEvent('pointermove', at(box.left + 60)));
      handle.dispatchEvent(new PointerEvent('pointerup', at(box.left + 60)));
      await new Promise((resolve) => requestAnimationFrame(resolve));
      observer.disconnect();
      await expect(layoutText(canvasElement).widths?.['status']).toBe(start + 60);
      await expect(mutations).toHaveLength(0);
    });

    await step('The column menu moves a column and says where it went', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Customer column options' }));
      await userEvent.click(await canvas.findByRole('menuitem', { name: 'Move right' }));
      await expect(headerNames(canvasElement)).toEqual(['id', 'status', 'customer', 'owner', 'due', 'amount']);
      await expect(canvas.getByText('Customer moved to position 2 of 5')).toHaveAttribute('role', 'status');
      await expect(layoutText(canvasElement).order).toEqual(['id', 'status', 'customer', 'owner', 'due', 'amount']);
    });

    await step('Dragging a header onto another moves it there', async () => {
      const source = canvasElement.querySelector('thead th[data-el-pin-key="amount"]') as HTMLElement;
      const target = canvasElement.querySelector('thead th[data-el-pin-key="status"]') as HTMLElement;
      const box = target.getBoundingClientRect();
      const data = new DataTransfer();
      const drag = (type: string, el: HTMLElement, x: number) =>
        el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data, clientX: x, clientY: box.top + 4 }));
      drag('dragstart', source, 0);
      drag('dragover', target, box.left + 2);
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await expect(target).toHaveClass('el-table__cell--drop-before');
      drag('drop', target, box.left + 2);
      drag('dragend', source, 0);
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await expect(headerNames(canvasElement)).toEqual(['id', 'amount', 'status', 'customer', 'owner', 'due']);
    });

    await step('Hiding a column in the selector is part of the layout', async () => {
      await userEvent.click(canvas.getByRole('button', { name: /^Columns/ }));
      await userEvent.click(await canvas.findByRole('checkbox', { name: 'Owner' }));
      await expect(headerNames(canvasElement)).not.toContain('owner');
      await expect(layoutText(canvasElement).hidden).toEqual(['owner']);
    });

    await step('Reset puts every column back', async () => {
      await userEvent.keyboard('{Escape}');
      await userEvent.click(canvas.getByRole('button', { name: 'Reset columns' }));
      await expect(layoutText(canvasElement)).toEqual({});
      await expect(headerNames(canvasElement)).toEqual(['id', 'customer', 'status', 'owner', 'due', 'amount']);
      await expect(canvasElement.querySelector('.el-table')).not.toHaveClass('el-table--sized');
    });
  },
};

/** A layout saved on an earlier visit comes back as it was. */
export const SavedColumnLayout: Story = {
  name: 'Saved column layout',
  render: () => ({
    moduleMetadata: { imports: [TableLayoutStoryHost] },
    props: {
      initial: {
        order: ['amount', 'customer', 'due'],
        widths: { amount: 110, customer: 220 },
        hidden: ['owner'],
      } satisfies ElTableLayout,
    },
    template: `<el-table-layout-story-host [initial]="initial" />`,
  }),
  play: async ({ canvasElement, step }) => {
    await step('Order, widths and hidden columns are applied', async () => {
      await expect(headerNames(canvasElement)).toEqual(['id', 'amount', 'customer', 'due', 'status']);
      const amount = canvasElement.querySelector('thead th[data-el-pin-key="amount"]') as HTMLElement;
      await expect(Math.round(amount.getBoundingClientRect().width)).toBe(110);
    });
  },
};

/** In right-to-left pages the arrow that points away from the start makes the column wider. */
export const ColumnLayoutRtl: Story = {
  name: 'Resize columns, right to left',
  render: () => ({
    moduleMetadata: { imports: [TableLayoutStoryHost] },
    template: `<div dir="rtl"><el-table-layout-story-host /></div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    await step('Arrow Left widens the column', async () => {
      const handle = canvas.getByRole('separator', { name: 'Resize Customer' });
      handle.focus();
      const before = (canvasElement.querySelector('thead th[data-el-pin-key="customer"]') as HTMLElement).offsetWidth;
      await userEvent.keyboard('{ArrowLeft}');
      await expect(layoutText(canvasElement).widths?.['customer']).toBe(before + 16);
    });
  },
};

/** `highlightRows` with `[(highlightedRow)]`: hovering or focusing a row marks it, and code can mark one. */
export const HighlightedRow: Story = {
  name: 'Highlighted row',
  render: () => ({
    props: { users: USERS, row: null as string | null },
    moduleMetadata: { imports: TABLE_IMPORTS },
    template: `<el-table ariaLabel="Team" [data]="users" highlightRows [(highlightedRow)]="row">
        <el-table-column name="name" label="Name" />
        <el-table-column name="role" label="Role" />
      </el-table>
      <p data-testid="row">{{ row ?? 'none' }}</p>
      <button type="button" (click)="row = '3'">Mark Alan Turing</button>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const row = (name: string) =>
      [...canvasElement.querySelectorAll<HTMLElement>('tbody .el-table__row')].find((tr) =>
        tr.textContent?.includes(name),
      ) as HTMLElement;

    await step('Hovering a row sets highlightedRow and marks the row', async () => {
      row('Grace Hopper').dispatchEvent(new PointerEvent('pointerenter'));
      await waitFor(() => expect(canvas.getByTestId('row')).toHaveTextContent('2'));
      await expect(row('Grace Hopper')).toHaveClass('el-table__row--highlighted');
    });

    await step('Leaving the row clears it', async () => {
      row('Grace Hopper').dispatchEvent(new PointerEvent('pointerleave'));
      await waitFor(() => expect(canvas.getByTestId('row')).toHaveTextContent('none'));
      await expect(row('Grace Hopper')).not.toHaveClass('el-table__row--highlighted');
    });

    await step('Setting highlightedRow from outside marks that row', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Mark Alan Turing' }));
      await waitFor(() => expect(row('Alan Turing')).toHaveClass('el-table__row--highlighted'));
      await expect(row('Ada Lovelace')).not.toHaveClass('el-table__row--highlighted');
    });
  },
};
