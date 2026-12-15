import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElTable, ElTableColumn } from '../table/table';
import {
  ElColumnSelector,
  columnSelectorHidden,
  type ElColumnOption,
} from './column-selector';

const ORDERS = [
  {
    id: 'ORD-1042',
    customer: 'Northwind Traders',
    status: 'Shipped',
    total: '€1,240.00',
    placed: '2026-11-28',
    owner: 'Priya Shah',
  },
  {
    id: 'ORD-1043',
    customer: 'Contoso Ltd',
    status: 'Pending',
    total: '€86.50',
    placed: '2026-11-29',
    owner: 'Jonas Berg',
  },
  {
    id: 'ORD-1044',
    customer: 'Fabrikam',
    status: 'Refunded',
    total: '€410.00',
    placed: '2026-12-01',
    owner: 'Priya Shah',
  },
];

const COLUMNS: ElColumnOption[] = [
  { name: 'id', label: 'Order', locked: true },
  { name: 'customer', label: 'Customer' },
  { name: 'status', label: 'Status' },
  { name: 'total', label: 'Total' },
  { name: 'placed', label: 'Placed' },
  { name: 'owner', label: 'Account owner' },
];

@Component({
  selector: 'el-column-selector-story-host',
  imports: [ElColumnSelector, ElTable, ElTableColumn],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display:grid;gap:0.75rem;max-width:48rem;min-height:22rem">
      <div style="display:flex;justify-content:flex-end">
        <el-column-selector [columns]="columns" [(hidden)]="hidden" />
      </div>
      <el-table [data]="orders" [hiddenColumns]="hidden()" ariaLabel="Orders">
        <el-table-column name="id" label="Order" />
        <el-table-column name="customer" label="Customer" />
        <el-table-column name="status" label="Status" />
        <el-table-column name="total" label="Total" align="end" />
        <el-table-column name="placed" label="Placed" />
        <el-table-column name="owner" label="Account owner" />
      </el-table>
    </div>
  `,
})
class ColumnSelectorStoryHost {
  protected readonly columns = COLUMNS;
  protected readonly orders = ORDERS;
  protected readonly hidden = signal<readonly string[]>(['placed', 'owner']);
}

const meta: Meta<ElColumnSelector> = {
  title: 'Components/Column Selector',
  component: ElColumnSelector,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md'] },
    position: {
      control: 'select',
      options: ['top', 'bottom', 'start', 'end'],
    },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    columns: COLUMNS,
    hidden: ['placed', 'owner'],
    size: 'md',
    position: 'bottom',
    disabled: false,
    label: 'Columns',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElColumnSelector] },
    template: `
      <div style="min-height:20rem">
        <el-column-selector
          [columns]="columns"
          [(hidden)]="hidden"
          [size]="size"
          [position]="position"
          [disabled]="disabled"
          [label]="label"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElColumnSelector>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', {
      name: 'Columns, 4 of 6 shown',
    });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const panel = canvas.getByRole('dialog', { name: 'Show columns' });
    const group = within(panel).getByRole('group', { name: 'Show columns' });
    await expect(within(group).getAllByRole('checkbox')).toHaveLength(6);
    await expect(
      within(group).getByRole('checkbox', { name: 'Placed' }),
    ).not.toBeChecked();
  },
};

export const WithTable: Story = {
  render: () => ({
    moduleMetadata: { imports: [ColumnSelectorStoryHost] },
    template: `<el-column-selector-story-host />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const headers = () =>
      canvas.getAllByRole('columnheader').map((th) => th.textContent?.trim());

    await waitFor(() =>
      expect(headers()).toEqual(['Order', 'Customer', 'Status', 'Total']),
    );

    await step('Hiding a column removes it from the table', async () => {
      await userEvent.click(canvas.getByRole('button', { name: /^Columns,/ }));
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Status' }));
      await expect(headers()).toEqual(['Order', 'Customer', 'Total']);
      await expect(
        canvas.getByRole('button', { name: 'Columns, 3 of 6 shown' }),
      ).toBeInTheDocument();
    });

    await step('Showing a column restores it in place', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Placed' }));
      await expect(headers()).toEqual(['Order', 'Customer', 'Total', 'Placed']);
    });

    await step('Show all clears the hidden list', async () => {
      const showAll = canvas.getByRole('button', { name: 'Show all' });
      await userEvent.click(showAll);
      await expect(headers()).toHaveLength(6);
      await expect(showAll).toBeDisabled();
    });
  },
};

export const LockedColumn: Story = {
  args: { hidden: [] },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Columns,/ }));
    const order = canvas.getByRole('checkbox', { name: 'Order' });
    await expect(order).toBeChecked();
    await expect(order).toBeDisabled();
  },
};

export const LastVisibleColumn: Story = {
  args: {
    columns: [
      { name: 'customer', label: 'Customer' },
      { name: 'total', label: 'Total' },
    ],
    hidden: ['total'],
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Columns, 1 of 2 shown' }),
    );
    await expect(
      canvas.getByRole('checkbox', { name: 'Customer' }),
    ).toBeDisabled();
    await expect(canvas.getByRole('checkbox', { name: 'Total' })).toBeEnabled();
  },
};

export const Keyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: /^Columns,/ });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const customer = canvas.getByRole('checkbox', { name: 'Customer' });
    customer.focus();
    await userEvent.keyboard(' ');
    await expect(customer).not.toBeChecked();
    await expect(
      canvas.getByRole('button', { name: 'Columns, 3 of 6 shown' }),
    ).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Small: Story = {
  args: { size: 'sm' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^Columns,/ })).toHaveClass(
      'el-column-selector__trigger--sm',
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: /^Columns,/ });
    await expect(trigger).toBeDisabled();
    await userEvent.click(trigger);
    await expect(canvas.queryByRole('dialog')).toBeNull();
  },
};

export const HiddenListOrder: Story = {
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await expect(
      columnSelectorHidden(COLUMNS, ['owner'], 'status', false),
    ).toEqual(['status', 'owner']);
    await expect(
      columnSelectorHidden(COLUMNS, ['status', 'owner'], 'status', true),
    ).toEqual(['owner']);
  },
};
