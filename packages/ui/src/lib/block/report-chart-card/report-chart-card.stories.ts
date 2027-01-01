import { componentWrapperDecorator, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';
import { ElReportChartCardBlock } from './report-chart-card';

const meta: Meta<ElReportChartCardBlock> = {
  title: 'Blocks/Report chart card',
  component: ElReportChartCardBlock,
  decorators: [componentWrapperDecorator((story) => `<div style="max-width: 44rem; padding: 1rem">${story}</div>`)],
};

export default meta;
type Story = StoryObj<ElReportChartCardBlock>;

const total = (root: HTMLElement) =>
  root.querySelector('.el-report-chart-card-block__total')?.textContent?.replace(/\s+/g, ' ').trim();

/** A title, a period select, export, a bar chart and the total for the period. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Orders per week' })).toBeVisible();
    await expect(canvas.getByRole('combobox', { name: 'Period' })).toHaveTextContent('Q4 2026');
    await expect(canvas.getByRole('toolbar', { name: /Orders per week, Q4 2026/ })).toBeVisible();
    await expect(canvasElement.querySelectorAll('el-chart-table tbody tr')).toHaveLength(13);
    await expect(total(canvasElement)).toMatch(/^[\d,]+ orders in Q4 2026$/);
  },
};

/** Choosing another period swaps the rows and the total. */
export const ChangePeriod: Story = {
  name: 'Change period',
  play: async ({ canvas, canvasElement, userEvent }) => {
    const before = total(canvasElement);
    await userEvent.click(canvas.getByRole('combobox', { name: 'Period' }));
    await userEvent.click(await within(document.body).findByRole('option', { name: 'Q3 2026' }));
    await waitFor(() => expect(total(canvasElement)).toMatch(/in Q3 2026$/));
    await expect(total(canvasElement)).not.toBe(before);
    await expect(canvas.getByRole('toolbar', { name: /Q3 2026/ })).toBeVisible();
  },
};

/** The download menu offers PNG, SVG and the data as CSV. */
export const Export: Story = {
  play: async ({ canvas, userEvent }) => {
    const toolbar = canvas.getByRole('toolbar', { name: /Orders per week/ });
    await userEvent.click(within(toolbar).getByRole('button', { name: 'Download' }));
    const menu = await within(toolbar).findByRole('menu', { name: 'Download' });
    await expect(within(menu).getAllByRole('menuitem')).toHaveLength(3);
    await expect(within(menu).getByRole('menuitem', { name: /PNG/ })).toBeVisible();
    await expect(within(menu).getByRole('menuitem', { name: /SVG/ })).toBeVisible();
  },
};

/** As a line chart, with your own rows and unit. */
export const Line: Story = {
  args: {
    heading: 'Response time',
    description: 'Median minutes to first reply, sample data.',
    type: 'line',
    unit: 'minutes in total',
    xKey: 'day',
    xLabel: 'Day',
    series: [{ key: 'minutes', label: 'Minutes' }],
    periods: [
      { value: 'week', label: 'This week', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, i) => ({ day, minutes: 14 - i })) },
    ],
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.el-chart__line, path')).not.toBeNull();
    await expect(total(canvasElement)).toBe('60 minutes in total in This week');
  },
};

/** At 20rem the controls wrap under the title, also right to left. */
export const Narrow: Story = {
  render: () => ({
    template: `
      <div data-box style="width: 20rem; --el-font-sans: Georgia, serif">
        <el-report-chart-card-block />
      </div>
      <div data-box dir="rtl" style="width: 20rem; margin-top: 1rem">
        <el-report-chart-card-block />
      </div>`,
    moduleMetadata: { imports: [ElReportChartCardBlock] },
  }),
  play: async ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-box]')) {
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    }
  },
};
