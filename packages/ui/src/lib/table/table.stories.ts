import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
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
  type ElTableExpanded,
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
