import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElTransfer, filterTransferItems, type ElTransferItem } from './transfer';

/** Sample data: columns of a fictional invoice report. */
const COLUMNS: ElTransferItem[] = [
  { id: 'invoice', label: 'Invoice' },
  { id: 'customer', label: 'Customer' },
  { id: 'country', label: 'Country' },
  { id: 'created', label: 'Created' },
  { id: 'owner', label: 'Owner' },
  { id: 'plan', label: 'Plan' },
  { id: 'amount', label: 'Amount' },
  { id: 'status', label: 'Status' },
  { id: 'tax-id', label: 'Tax ID', description: 'Needs the finance role', disabled: true },
];

@Component({
  selector: 'el-transfer-story',
  imports: [ElTransfer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 46rem">
      <el-transfer
        [items]="columns"
        [(value)]="shown"
        sourceTitle="Available columns"
        targetTitle="Selected"
      />
      <output data-testid="value">{{ shown().join(',') }}</output>
    </div>
  `,
})
class TransferStory {
  readonly columns = COLUMNS;
  readonly shown = signal(['invoice', 'amount', 'status']);
}

const meta: Meta<ElTransfer> = {
  title: 'Components/Transfer',
  component: ElTransfer,
  render: () => ({
    moduleMetadata: { imports: [TransferStory] },
    template: `<el-transfer-story />`,
  }),
};

export default meta;
type Story = StoryObj<ElTransfer>;

export const Default: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const toTarget = canvas.getByRole('button', { name: 'Move 0 to Selected' });
    await step('Lists show their counts; move buttons are disabled with nothing checked', async () => {
      await expect(canvas.getByText('6 items')).toBeVisible();
      await expect(canvas.getByText('3 items')).toBeVisible();
      await expect(toTarget).toBeDisabled();
      await expect(canvas.getByRole('button', { name: 'Move 0 to Available columns' })).toBeDisabled();
    });
    await step('Checking two items names the button "Move 2 to Selected"', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Created' }));
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Owner' }));
      await expect(canvas.getByRole('button', { name: 'Move 2 to Selected' })).toBeEnabled();
    });
    await step('Moving appends them to the target', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Move 2 to Selected' }));
      await expect(canvas.getByTestId('value')).toHaveTextContent(
        'invoice,amount,status,created,owner',
      );
      await expect(canvas.getByText('Moved 2 items to Selected.')).toBeInTheDocument();
    });
    await step('Moving back removes them from the value', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Amount' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Move 1 to Available columns' }));
      await expect(canvas.getByTestId('value')).toHaveTextContent('invoice,status,created,owner');
    });
    await step('Disabled items cannot be checked', async () => {
      await expect(canvas.getByRole('checkbox', { name: /Tax ID/ })).toBeDisabled();
    });
  },
};

export const Search: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search Available columns' }), 'c');
    await expect(canvas.getByRole('checkbox', { name: 'Country' })).toBeInTheDocument();
    await expect(canvas.getByRole('checkbox', { name: 'Customer' })).toBeInTheDocument();
    await expect(canvas.queryByRole('checkbox', { name: 'Owner' })).toBeNull();
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search Selected' }), 'zzz');
    await expect(canvas.getAllByText('No items').length).toBeGreaterThan(0);
  },
};

@Component({
  selector: 'el-transfer-reorder-story',
  imports: [ElTransfer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 46rem">
      <el-transfer [items]="columns" [(value)]="shown" reorderable />
      <output data-testid="value">{{ shown().join(',') }}</output>
    </div>
  `,
})
class ReorderStory {
  readonly columns = COLUMNS;
  readonly shown = signal(['invoice', 'amount', 'status']);
}

export const KeyboardReorder: Story = {
  render: () => ({
    moduleMetadata: { imports: [ReorderStory] },
    template: `<el-transfer-reorder-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const handle = canvas.getByRole('button', { name: 'Move Invoice' });
    await step('Space picks up, ArrowDown moves, Space drops', async () => {
      handle.focus();
      await userEvent.keyboard(' ');
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard(' ');
      await waitFor(() =>
        expect(canvas.getByTestId('value')).toHaveTextContent('amount,invoice,status'),
      );
    });
    await step('Searching the target hides the handles', async () => {
      await userEvent.type(canvas.getByRole('searchbox', { name: 'Search Selected' }), 'am');
      await expect(canvas.queryByRole('button', { name: 'Move Amount' })).toBeNull();
      await expect(canvas.getByRole('checkbox', { name: 'Amount' })).toBeInTheDocument();
    });
  },
};

@Component({
  selector: 'el-transfer-forms-story',
  imports: [ElTransfer, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 46rem">
      <el-transfer [formField]="report.columns" [items]="columns" />
      <output data-testid="value">{{ model().columns.join(',') }}</output>
    </div>
  `,
})
class FormsStory {
  readonly columns = COLUMNS;
  readonly model = signal({ columns: ['status'] });
  readonly report = form(this.model);
}

export const Forms: Story = {
  render: () => ({
    moduleMetadata: { imports: [FormsStory] },
    template: `<el-transfer-forms-story />`,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Plan' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Move 1 to Selected' }));
    await expect(canvas.getByTestId('value')).toHaveTextContent('status,plan');
  },
};

export const Disabled: Story = {
  render: () => ({
    props: { columns: COLUMNS, shown: ['invoice'] },
    moduleMetadata: { imports: [ElTransfer] },
    template: `<div style="max-width: 46rem"><el-transfer [items]="columns" [value]="shown" disabled /></div>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Customer' })).toBeDisabled();
    await expect(canvas.getByRole('searchbox', { name: 'Search Available' })).toBeDisabled();
  },
};

export const FilterHelper: Story = {
  name: 'filterTransferItems helper',
  render: () => ({ template: `<p>filterTransferItems matches label and description.</p>` }),
  play: async () => {
    await expect(filterTransferItems(COLUMNS, 'finance').map((i) => i.id)).toEqual(['tax-id']);
    await expect(filterTransferItems(COLUMNS, '  ')).toHaveLength(COLUMNS.length);
  },
};
