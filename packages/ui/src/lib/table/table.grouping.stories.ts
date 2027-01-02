import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import {
  ElTable,
  ElTableColumn,
  tableApplyQuery,
  tableGroupKey,
  type ElTableSort,
} from './table';

/** Sample orders: fictional regions, countries and amounts. */
const ORDERS = [
  {
    id: 'A-101',
    region: 'Europe',
    country: 'Germany',
    customer: 'Harbor Bakery',
    amount: 420,
  },
  {
    id: 'A-102',
    region: 'Americas',
    country: 'Canada',
    customer: 'Pine Outfitters',
    amount: 180,
  },
  {
    id: 'A-103',
    region: 'Europe',
    country: 'France',
    customer: 'Atelier Nord',
    amount: 260,
  },
  {
    id: 'A-104',
    region: 'Europe',
    country: 'Germany',
    customer: 'Lindenhof Cafe',
    amount: 95,
  },
  {
    id: 'A-105',
    region: 'Asia Pacific',
    country: 'Japan',
    customer: 'Kumo Studio',
    amount: 610,
  },
  {
    id: 'A-106',
    region: 'Americas',
    country: 'Brazil',
    customer: 'Verde Mercado',
    amount: 340,
  },
  {
    id: 'A-107',
    region: 'Asia Pacific',
    country: 'Japan',
    customer: 'Sora Books',
    amount: 75,
  },
];

@Component({
  selector: 'el-table-group-story-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElTable, ElTableColumn],
  template: `
    <el-table
      [data]="rows()"
      [groupBy]="groupBy()"
      [(collapsedGroups)]="collapsed"
      [(selection)]="selection"
      [(sort)]="sort"
      [selectable]="selectable()"
      ariaLabel="Orders"
    >
      <el-table-column name="customer" label="Customer" />
      <el-table-column name="region" label="Region" sortable />
      <el-table-column name="country" label="Country" />
      <el-table-column
        name="amount"
        label="Amount"
        align="end"
        aggregate="sum"
        sortable
      />
    </el-table>
    <p data-testid="collapsed">{{ collapsed().length }}</p>
    <p data-testid="selected">{{ selection().join(',') }}</p>
  `,
})
class TableGroupStoryHost {
  readonly groupBy = input<string | readonly string[]>('region');
  readonly selectable = input(false);
  protected readonly collapsed = signal<readonly string[]>([]);
  protected readonly selection = signal<readonly string[]>([]);
  protected readonly sort = signal<ElTableSort>(null);
  protected readonly rows = computed(() =>
    tableApplyQuery(ORDERS, { sort: this.sort(), filters: {} }, {}),
  );
}

@Component({
  selector: 'el-table-group-virtual-story-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElTable, ElTableColumn],
  template: `
    <el-table
      [data]="rows"
      groupBy="team"
      virtual
      stickyHeader
      [itemHeight]="44"
      ariaLabel="Tickets"
    >
      <el-table-column name="title" label="Ticket" />
      <el-table-column name="team" label="Team" />
      <el-table-column name="hours" label="Hours" align="end" aggregate="avg" />
    </el-table>
  `,
})
class TableGroupVirtualStoryHost {
  protected readonly rows = Array.from({ length: 10000 }, (_, i) => ({
    id: String(i + 1),
    title: `Ticket ${i + 1}`,
    team: `Team ${(i % 8) + 1}`,
    hours: (i % 5) + 1,
  }));
}

const meta: Meta = {
  title: 'Components/Table/Row groups',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

const groupRows = (canvasElement: HTMLElement) =>
  Array.from(
    canvasElement.querySelectorAll<HTMLElement>('tr.el-table__row--group'),
  );

/** `groupBy` with a `sum` on Amount: one row per region with its count and total. */
export const Grouped: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableGroupStoryHost] },
    template: `<el-table-group-story-host />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    await step(
      'The table is a treegrid with one group row per region, in data order',
      async () => {
        await expect(
          canvas.getByRole('treegrid', { name: 'Orders' }),
        ).toBeInTheDocument();
        const rows = groupRows(canvasElement);
        await expect(
          rows.map(
            (row) => row.querySelector('.el-table__group-value')?.textContent,
          ),
        ).toEqual(['Europe', 'Americas', 'Asia Pacific']);
        await expect(rows[0]).toHaveAttribute('aria-level', '1');
        await expect(rows[0]).toHaveAttribute('aria-posinset', '1');
        await expect(rows[0]).toHaveAttribute('aria-setsize', '3');
        await expect(rows[0]).toHaveAttribute('aria-expanded', 'true');
        await expect(rows[0]).toHaveTextContent('775');
        await expect(
          rows[0].querySelector('.el-table__group-count'),
        ).toHaveTextContent('3');
      },
    );

    await step('Rows under a group are one level down', async () => {
      const harbor = canvas.getByText('Harbor Bakery').closest('tr');
      await expect(harbor).toHaveAttribute('aria-level', '2');
    });

    await step('A click folds the group and hides its rows', async () => {
      const toggle = canvas.getByRole('button', {
        name: 'Region: Europe, 3 rows',
      });
      await userEvent.click(toggle);
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(groupRows(canvasElement)[0]).toHaveAttribute(
        'aria-expanded',
        'false',
      );
      await expect(canvas.queryByText('Harbor Bakery')).toBeNull();
      await expect(canvas.getByTestId('collapsed')).toHaveTextContent('1');
    });

    await step('Arrow keys unfold and fold it again', async () => {
      const toggle = canvas.getByRole('button', {
        name: 'Region: Europe, 3 rows',
      });
      toggle.focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(canvas.getByText('Harbor Bakery')).toBeInTheDocument();
      await userEvent.keyboard('{ArrowLeft}');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await userEvent.keyboard('{Enter}');
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    });

    await step(
      'Sorting the data by Amount orders the groups by their largest order',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: /Amount/ }));
        await userEvent.click(canvas.getByRole('button', { name: /Amount/ }));
        await waitFor(() =>
          expect(
            groupRows(canvasElement)[0].querySelector('.el-table__group-value'),
          ).toHaveTextContent('Asia Pacific'),
        );
      },
    );
  },
};

/** Two levels (`['region', 'country']`) with the group checkbox selecting every row in a group. */
export const NestedWithSelection: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableGroupStoryHost] },
    props: { groupBy: ['region', 'country'] },
    template: `<el-table-group-story-host [groupBy]="groupBy" [selectable]="true" />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    await step('Countries are groups inside regions', async () => {
      const germany = await canvas.findByRole('button', {
        name: 'Country: Germany, 2 rows',
      });
      await expect(germany.closest('tr')).toHaveAttribute('aria-level', '2');
      await expect(
        canvas.getByText('Harbor Bakery').closest('tr'),
      ).toHaveAttribute('aria-level', '3');
      await expect(groupRows(canvasElement)).toHaveLength(8);
    });

    await step('The Europe checkbox selects its three orders', async () => {
      await userEvent.click(
        canvas.getByRole('checkbox', { name: 'Select Region: Europe, 3 rows' }),
      );
      await expect(canvas.getByTestId('selected')).toHaveTextContent(
        'A-101,A-103,A-104',
      );
      await expect(
        canvas.getByRole('checkbox', {
          name: 'Select Country: Germany, 2 rows',
        }),
      ).toBeChecked();
    });

    await step('Clearing one order leaves the group mixed', async () => {
      await userEvent.click(
        canvas.getByRole('checkbox', { name: 'Select Harbor Bakery' }),
      );
      const europe = canvas.getByRole('checkbox', {
        name: 'Select Region: Europe, 3 rows',
      });
      await expect(europe).not.toBeChecked();
      await expect(europe).toHaveAttribute('aria-checked', 'mixed');
    });

    await step('Folding a region keeps its key two-way', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Region: Americas, 2 rows' }),
      );
      await expect(canvas.getByTestId('collapsed')).toHaveTextContent('1');
      await expect(
        canvas.queryByRole('button', { name: /Country: Canada/ }),
      ).toBeNull();
      await expect(tableGroupKey(['Americas'])).toBe('["Americas"]');
    });
  },
};

/** 10,000 rows in eight groups with `virtual`: only the rows in view are in the page. */
export const GroupedVirtual: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableGroupVirtualStoryHost] },
    template: `<div style="height:20rem;display:grid"><el-table-group-virtual-story-host /></div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const table = () =>
      canvasElement.querySelector('table') as HTMLTableElement;
    await step(
      'Only a window of rows is rendered, and the row count covers every group row',
      async () => {
        await waitFor(() =>
          expect(groupRows(canvasElement).length).toBeGreaterThan(0),
        );
        await expect(table()).toHaveAttribute(
          'aria-rowcount',
          String(10000 + 8 + 1),
        );
        await expect(
          canvasElement.querySelectorAll('tbody tr').length,
        ).toBeLessThan(60);
        await expect(groupRows(canvasElement)[0]).toHaveTextContent('3');
      },
    );

    await step(
      'Folding the first group brings the second one into view',
      async () => {
        await userEvent.click(
          canvas.getByRole('button', { name: 'Team: Team 1, 1,250 rows' }),
        );
        await waitFor(() =>
          expect(
            canvas.getByRole('button', { name: 'Team: Team 2, 1,250 rows' }),
          ).toBeInTheDocument(),
        );
        await expect(table()).toHaveAttribute(
          'aria-rowcount',
          String(10000 - 1250 + 8 + 1),
        );
      },
    );
  },
};
