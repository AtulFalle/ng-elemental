import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElTable, ElTableColumn, ElTableCsvButton } from './table';
import type { ElTableCsvExport } from './table-csv-button';

/** Sample orders: fictional customers and amounts in cents. */
const ORDERS = [
  { id: 'A-101', region: 'Europe', customer: 'Harbor Bakery', amount: 42000 },
  {
    id: 'A-102',
    region: 'Americas',
    customer: 'Pine "Outdoor" Outfitters',
    amount: 18000,
  },
  {
    id: 'A-103',
    region: 'Europe',
    customer: 'Atelier Nord, Paris',
    amount: 26000,
  },
  {
    id: 'A-104',
    region: 'Asia Pacific',
    customer: '東京スタジオ',
    amount: 61000,
  },
];

@Component({
  selector: 'el-table-csv-story-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElTable, ElTableColumn, ElTableCsvButton],
  template: `
    <div
      style="display: flex; justify-content: flex-end; margin-bottom: 0.75rem"
    >
      <el-table-csv-button [table]="orders" bom (exported)="last.set($event)" />
    </div>
    <el-table
      #orders
      [data]="rows"
      [groupBy]="grouped() ? 'region' : []"
      [(selection)]="selection"
      selectable
      caption="Orders this week"
    >
      <el-table-column name="id" label="Order" />
      <el-table-column name="customer" label="Customer" />
      <el-table-column
        name="amount"
        label="Amount"
        align="end"
        [exportValue]="euros"
      />
    </el-table>
    <button type="button" (click)="grouped.set(!grouped())">
      Toggle groups
    </button>
    <pre data-testid="csv"
      >{{ last()?.rows }} {{ last()?.count }}
{{ last()?.text }}</pre>
  `,
})
class TableCsvStoryHost {
  protected readonly rows = ORDERS;
  protected readonly grouped = signal(false);
  protected readonly selection = signal<readonly string[]>([]);
  protected readonly last = signal<ElTableCsvExport | null>(null);
  protected readonly euros = (row: object) =>
    (row as { amount: number }).amount / 100;
}

const meta: Meta = {
  title: 'Components/Table/CSV export',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

/** `el-table-csv-button` saves every row, or only the selected ones once some are selected. */
export const ExportButton: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableCsvStoryHost] },
    template: `<el-table-csv-story-host />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const csv = () => canvas.getByTestId('csv').textContent ?? '';

    await step('With nothing selected the button saves every row', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Export CSV' }));
      await waitFor(() => expect(csv()).toContain('all 4'));
      await expect(csv()).toContain('Order,Customer,Amount');
      await expect(csv()).toContain('A-101,Harbor Bakery,420');
      await expect(csv()).toContain('A-102,"Pine ""Outdoor"" Outfitters",180');
      await expect(csv()).toContain('A-103,"Atelier Nord, Paris",260');
      await expect(csv()).toContain('A-104,東京スタジオ,610');
    });

    await step(
      'Once rows are selected it opens a menu of all or selected rows',
      async () => {
        await userEvent.click(
          canvas.getByRole('checkbox', { name: 'Select A-101' }),
        );
        await userEvent.click(
          canvas.getByRole('checkbox', { name: 'Select A-104' }),
        );
        await userEvent.click(
          canvas.getByRole('button', { name: 'Export CSV' }),
        );
        await expect(
          await canvas.findByRole('menuitem', { name: 'All rows (4)' }),
        ).toBeInTheDocument();
        await userEvent.click(
          canvas.getByRole('menuitem', { name: 'Selected rows (2)' }),
        );
        await waitFor(() => expect(csv()).toContain('selected 2'));
        await expect(csv()).toContain('A-101,Harbor Bakery,420');
        await expect(csv()).toContain('A-104,東京スタジオ,610');
        await expect(csv()).not.toContain('A-102');
      },
    );

    await step(
      'Grouped rows are written in the order shown, without group rows',
      async () => {
        await userEvent.click(
          canvas.getByRole('button', { name: 'Toggle groups' }),
        );
        await userEvent.click(
          canvas.getByRole('button', { name: 'Export CSV' }),
        );
        await userEvent.click(
          await canvas.findByRole('menuitem', { name: 'All rows (4)' }),
        );
        await waitFor(() => expect(csv()).toContain('all 4'));
        const lines = csv()
          .split('\n')
          .slice(1)
          .map((line) => line.split(',')[0]);
        await expect(lines).toEqual([
          'Order',
          'A-101',
          'A-103',
          'A-102',
          'A-104',
        ]);
      },
    );
  },
};
