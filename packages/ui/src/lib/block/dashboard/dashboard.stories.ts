import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';
import { ElDashboardBlock } from './dashboard';

const meta: Meta<ElDashboardBlock> = {
  title: 'Blocks/Dashboard',
  component: ElDashboardBlock,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElDashboardBlock>;

/** Four figures with trends, revenue by month and the latest invoices. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
    const figures = within(canvas.getByRole('list', { name: 'Key figures' })).getAllByRole('listitem');
    await expect(figures).toHaveLength(4);
    await expect(canvas.getByText('$48,210')).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 2, name: 'Revenue by month' })).toBeVisible();
    const table = canvas.getByRole('table', { name: 'Latest invoices' });
    await expect(within(table).getAllByRole('row')).toHaveLength(6);
    await expect(within(table).getByText('Overdue')).toBeVisible();
  },
};

/** Churn going down reads as good news. */
export const InvertedTrend: Story = {
  name: 'Inverted trend',
  play: async ({ canvasElement }) => {
    const churn = [...canvasElement.querySelectorAll('el-stat')].find((stat) =>
      stat.textContent?.includes('Churn'),
    );
    await expect(churn?.querySelector('.el-stat__delta--good')).not.toBeNull();
  },
};

/** While the figures load, every card shows placeholders. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('Loading').length).toBeGreaterThanOrEqual(4);
    await expect(canvas.queryByText('$48,210')).toBeNull();
  },
};

/** No invoices yet: the table says so. */
export const NoInvoices: Story = {
  name: 'No invoices',
  args: { invoices: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Latest invoices' })).toBeVisible();
    await expect(canvas.queryByText('Northfield Dental')).toBeNull();
  },
};

/** At 20rem the cards stack and nothing overflows, also right to left and in another font. */
export const Narrow: Story = {
  render: () => ({
    template: `
      <div data-box style="width: 20rem; --el-font-sans: Georgia, serif">
        <el-dashboard-block />
      </div>
      <div data-box dir="rtl" style="width: 20rem">
        <el-dashboard-block />
      </div>`,
    moduleMetadata: { imports: [ElDashboardBlock] },
  }),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-box]')) {
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  },
};
