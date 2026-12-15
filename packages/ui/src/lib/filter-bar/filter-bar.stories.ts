import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { ElInput } from '../input/input';
import { ElSelect } from '../select/select';
import { ElSelectItem } from '../select/select-item';
import {
  ElFilterBar,
  removeFilter,
  setFilter,
  toggleFilter,
  type ElFilter,
} from './filter-bar';

const applied: ElFilter[] = [
  { key: 'status', label: 'Status', value: 'shipped', valueLabel: 'Shipped' },
  { key: 'status', label: 'Status', value: 'pending', valueLabel: 'Pending' },
  { key: 'region', label: 'Region', value: 'eu', valueLabel: 'Europe' },
];

const meta: Meta<ElFilterBar> = {
  title: 'Components/Filter Bar',
  component: ElFilterBar,
  args: {
    filters: applied,
    ariaLabel: 'Order filters',
    summary: '24 of 312 orders',
    clearLabel: 'Clear all',
    filterRemoved: fn(),
    cleared: fn(),
  },
  render: (args) => ({
    props: { ...args, query: '' },
    moduleMetadata: { imports: [ElFilterBar, ElInput] },
    template: `<div style="max-width: 40rem">
      <el-filter-bar
        [(filters)]="filters"
        [ariaLabel]="ariaLabel"
        [summary]="summary"
        [clearLabel]="clearLabel"
        (filterRemoved)="filterRemoved($event)"
        (cleared)="cleared()"
      >
        <el-input [(value)]="query" ariaLabel="Search orders" placeholder="Order number or customer" />
      </el-filter-bar>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElFilterBar>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('group', { name: 'Order filters' }),
    ).toBeInTheDocument();
    const list = canvas.getByRole('list', { name: 'Active filters' });
    await expect(list.querySelectorAll('li')).toHaveLength(3);
    await expect(
      canvas.getByRole('button', { name: 'Remove Status: Shipped' }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole('status')).toHaveTextContent(
      '24 of 312 orders',
    );
  },
};

export const RemoveChip: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Status: Pending' }),
    );
    await expect(args.filterRemoved).toHaveBeenCalledWith(applied[1]);
    await waitFor(() =>
      expect(
        canvas.queryByRole('button', { name: 'Remove Status: Pending' }),
      ).toBeNull(),
    );
    // Focus moves to the chip that took the removed one's place.
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Remove Region: Europe' }),
      ).toHaveFocus(),
    );
  },
};

export const KeyboardRemoveLast: Story = {
  args: { filters: [applied[2]] },
  play: async ({ canvas, userEvent }) => {
    const remove = canvas.getByRole('button', {
      name: 'Remove Region: Europe',
    });
    remove.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvas.queryByRole('list')).toBeNull());
    // No chips left: focus returns to the first control.
    await waitFor(() =>
      expect(
        canvas.getByRole('textbox', { name: 'Search orders' }),
      ).toHaveFocus(),
    );
  },
};

export const ClearAll: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Clear all' }));
    await expect(args.cleared).toHaveBeenCalled();
    await waitFor(() =>
      expect(canvas.queryByRole('list', { name: 'Active filters' })).toBeNull(),
    );
    await expect(
      canvas.queryByRole('button', { name: 'Clear all' }),
    ).toBeNull();
    await waitFor(() =>
      expect(
        canvas.getByRole('textbox', { name: 'Search orders' }),
      ).toHaveFocus(),
    );
  },
};

export const Empty: Story = {
  args: { filters: [], summary: '312 orders' },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('list')).toBeNull();
    await expect(canvas.getByRole('status')).toHaveTextContent('312 orders');
  },
};

export const WithSelects: Story = {
  render: () => ({
    props: {
      status: [] as string[],
      region: '',
      filters: [] as ElFilter[],
      statusLabels: {
        shipped: 'Shipped',
        pending: 'Pending',
        returned: 'Returned',
      } as Record<string, string>,
      regionLabels: { eu: 'Europe', na: 'North America' } as Record<
        string,
        string
      >,
      sync(this: {
        status: string[];
        region: string;
        filters: ElFilter[];
        statusLabels: Record<string, string>;
        regionLabels: Record<string, string>;
      }) {
        let next: ElFilter[] = [];
        for (const value of this.status) {
          next = toggleFilter(next, {
            key: 'status',
            label: 'Status',
            value,
            valueLabel: this.statusLabels[value],
          });
        }
        next = this.region
          ? setFilter(next, {
              key: 'region',
              label: 'Region',
              value: this.region,
              valueLabel: this.regionLabels[this.region],
            })
          : removeFilter(next, 'region');
        this.filters = next;
      },
      onRemoved(this: { status: string[]; region: string }, filter: ElFilter) {
        if (filter.key === 'status') {
          this.status = this.status.filter((v) => v !== filter.value);
        } else {
          this.region = '';
        }
      },
      onCleared(this: { status: string[]; region: string }) {
        this.status = [];
        this.region = '';
      },
    },
    moduleMetadata: { imports: [ElFilterBar, ElSelect, ElSelectItem] },
    template: `<div style="max-width: 40rem; min-height: 18rem">
      <el-filter-bar
        ariaLabel="Order filters"
        [(filters)]="filters"
        (filterRemoved)="onRemoved($event)"
        (cleared)="onCleared()"
      >
        <el-select [(value)]="status" (valueChange)="sync()" multiple ariaLabel="Status" placeholder="Status">
          <el-select-item value="shipped" label="Shipped">Shipped</el-select-item>
          <el-select-item value="pending" label="Pending">Pending</el-select-item>
          <el-select-item value="returned" label="Returned">Returned</el-select-item>
        </el-select>
        <el-select [(value)]="region" (valueChange)="sync()" ariaLabel="Region" placeholder="Region">
          <el-select-item value="eu" label="Europe">Europe</el-select-item>
          <el-select-item value="na" label="North America">North America</el-select-item>
        </el-select>
      </el-filter-bar>
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Region' }));
    await userEvent.click(
      await canvas.findByRole('option', { name: 'Europe' }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: 'Remove Region: Europe' }),
      ).toBeInTheDocument(),
    );
  },
};

export const Helpers: Story = {
  render: () => ({ template: '<p>Pure helper checks; see play function.</p>' }),
  play: async () => {
    const a: ElFilter = { key: 'status', label: 'Status', value: 'a' };
    const b: ElFilter = { key: 'status', label: 'Status', value: 'b' };
    await expect(setFilter([a], b)).toEqual([b]);
    await expect(toggleFilter([a], b)).toEqual([a, b]);
    await expect(toggleFilter([a, b], a)).toEqual([b]);
    await expect(removeFilter([a, b], 'status', 'a')).toEqual([b]);
    await expect(removeFilter([a, b], 'status')).toEqual([]);
  },
};
