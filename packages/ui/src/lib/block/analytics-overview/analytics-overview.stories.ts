import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';
import { ElAnalyticsOverviewBlock } from './analytics-overview';

const meta: Meta<ElAnalyticsOverviewBlock> = {
  title: 'Blocks/Analytics overview',
  component: ElAnalyticsOverviewBlock,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<ElAnalyticsOverviewBlock>;

const tableRows = (panel: HTMLElement) => panel.querySelectorAll('el-chart-table tbody tr').length;

/** Four figures, visitors per day for 90 days, and visitors by source. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Analytics' })).toBeVisible();
    const figures = within(canvas.getByRole('list', { name: 'Key figures' })).getAllByRole('listitem');
    await expect(figures).toHaveLength(4);
    await expect(canvas.getByText('48,920')).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 2, name: 'Visitors per day' })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 2, name: 'Visitors by source' })).toBeVisible();
    const charts = canvasElement.querySelectorAll<HTMLElement>('el-chart');
    await expect(charts).toHaveLength(2);
    await expect(tableRows(charts[0])).toBe(90);
    await expect(tableRows(charts[1])).toBe(5);
  },
};

/** The range control picks how many of the latest days the area chart shows. */
export const TimeRange: Story = {
  name: 'Time range',
  play: async ({ canvas, canvasElement, userEvent }) => {
    const control = canvas.getByRole('radiogroup', { name: 'Time range' });
    await userEvent.click(within(control).getByRole('radio', { name: '7 days' }));
    const chart = canvasElement.querySelector<HTMLElement>('el-chart')!;
    await waitFor(() => expect(tableRows(chart)).toBe(7));
    await expect(canvas.getByText('Desktop and mobile, last 7 days.')).toBeVisible();
    await userEvent.click(within(control).getByRole('radio', { name: '30 days' }));
    await waitFor(() => expect(tableRows(chart)).toBe(30));
  },
};

/** Bounce rate going down reads as good news. */
export const InvertedTrend: Story = {
  name: 'Inverted trend',
  play: async ({ canvasElement }) => {
    const bounce = [...canvasElement.querySelectorAll('el-stat')].find((stat) =>
      stat.textContent?.includes('Bounce rate'),
    );
    await expect(bounce?.querySelector('.el-stat__delta--good')).not.toBeNull();
  },
};

/** While the figures load, each one shows a placeholder. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('Loading').length).toBeGreaterThanOrEqual(4);
    await expect(canvas.queryByText('48,920')).toBeNull();
  },
};

/** At 20rem the cards stack and nothing overflows, also right to left and in another font. */
export const Narrow: Story = {
  render: () => ({
    template: `
      <div data-box style="width: 20rem; --el-font-sans: Georgia, serif">
        <el-analytics-overview-block />
      </div>
      <div data-box dir="rtl" style="width: 20rem">
        <el-analytics-overview-block />
      </div>`,
    moduleMetadata: { imports: [ElAnalyticsOverviewBlock] },
  }),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-box]')) {
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  },
};
