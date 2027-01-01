import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElChart, type ElChartDatum, type ElChartSeries } from './chart';
import {
  invoices,
  paid,
  euro,
  type ChartArgs,
  plotOf,
  liveText,
  tabToPlot,
  euroShort,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Axes and scales',
};

export default meta;
type Story = StoryObj<ChartArgs>;

const revenueAndMargin: ElChartDatum[] = [
  { month: 'Jan', revenue: 118000, margin: 0.18 },
  { month: 'Feb', revenue: 134000, margin: 0.21 },
  { month: 'Mar', revenue: 127000, margin: 0.19 },
  { month: 'Apr', revenue: 149000, margin: 0.23 },
  { month: 'May', revenue: 168000, margin: 0.26 },
  { month: 'Jun', revenue: 161000, margin: 0.24 },
  { month: 'Jul', revenue: 187000, margin: 0.28 },
  { month: 'Aug', revenue: 206000, margin: 0.31 },
];

const revenueBarsMarginLine: ElChartSeries[] = [
  { key: 'revenue', label: 'Revenue', type: 'bar' },
  { key: 'margin', label: 'Margin', type: 'line', axis: 'right' },
];

const percent = (value: number) =>
  new Intl.NumberFormat('en-GB', { style: 'percent', maximumFractionDigits: 0 }).format(value);

const composedTemplate = (dir = 'ltr', width = '40rem') => `<div dir="${dir}" style="max-width: ${width}">
  <el-chart label="Revenue and margin per month, 2026 (sample data)" [data]="data"
    [series]="series" xKey="month" xLabel="Month" [valueFormat]="euroShort"
    [tickFormat]="euroShort" [y2Format]="percent" [y2Max]="0.4"
    xTitle="2026" yTitle="Revenue" y2Title="Margin" dots="all" />
</div>`;

export const BarsWithLineOnSecondAxis: Story = {
  name: 'Bars and a line on a second axis',
  render: () => ({
    props: { data: revenueAndMargin, series: revenueBarsMarginLine, euroShort, percent },
    moduleMetadata: { imports: [ElChart] },
    template: composedTemplate(),
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    await step('The legend says which axis each series uses', async () => {
      const items = Array.from(
        canvasElement.querySelectorAll('.el-chart-legend__item'),
      ).map((item) => item.textContent?.trim());
      await expect(items).toEqual(['Revenue (left axis)', 'Margin (right axis)']);
      const markers = canvasElement.querySelectorAll('.el-chart-legend__marker');
      await expect(markers[0]).not.toHaveClass('el-chart-legend__marker--line');
      await expect(markers[1]).toHaveClass('el-chart-legend__marker--line');
    });

    await step('The right axis has its own range and format, and no grid', async () => {
      const right = Array.from(
        canvasElement.querySelectorAll('.el-chart__y-label--right'),
      ).map((l) => l.textContent?.trim());
      await expect(right[0]).toBe('0%');
      await expect(right.at(-1)).toBe('40%');
      const left = canvasElement.querySelectorAll(
        '.el-chart__y-axis:not(.el-chart__y-axis--right) .el-chart__y-label',
      );
      await expect(canvasElement.querySelectorAll('.el-chart__grid')).toHaveLength(left.length);
    });

    await step('The axis titles are on screen', async () => {
      await expect(canvas.getByText('Revenue', { selector: '.el-chart__axis-title--y' })).toBeVisible();
      await expect(canvas.getByText('Margin', { selector: '.el-chart__axis-title--y2' })).toBeVisible();
      await expect(canvas.getByText('2026', { selector: '.el-chart__axis-title--x' })).toBeVisible();
    });

    await step('The line is drawn over the bars, with a dot per month', async () => {
      const svg = canvasElement.querySelector('.el-chart__svg') as SVGElement;
      const shapes = Array.from(svg.querySelectorAll('.el-chart__bar, .el-chart__line'));
      await expect(shapes.at(-1)).toHaveClass('el-chart__line');
      await expect(svg.querySelectorAll('.el-chart__dot')).toHaveLength(8);
    });

    await step('The tooltip, table and announcement use each axis format', async () => {
      await tabToPlot(canvasElement, userEvent);
      const tooltip = canvasElement.querySelector('.el-chart-tooltip');
      await expect(tooltip).toHaveTextContent('Margin (right axis)');
      await expect(tooltip).toHaveTextContent('18%');
      await userEvent.keyboard('{End}');
      await expect(liveText(canvasElement)).toBe(
        'Aug: Revenue (left axis) €206k, Margin (right axis) 31%. 8 of 8',
      );
      await expect(
        canvas.getByRole('columnheader', { name: 'Margin (right axis)' }),
      ).toBeInTheDocument();
      await expect(canvas.getByRole('row', { name: 'Jan €118k 18%' })).toBeInTheDocument();
    });
  },
};

export const SecondAxisRightToLeft: Story = {
  name: 'Second axis, right to left',
  render: () => ({
    props: { data: revenueAndMargin, series: revenueBarsMarginLine, euroShort, percent },
    moduleMetadata: { imports: [ElChart] },
    template: composedTemplate('rtl'),
  }),
  play: async ({ canvasElement }) => {
    // The axes change sides, and the names follow the screen.
    const items = Array.from(
      canvasElement.querySelectorAll('.el-chart-legend__item'),
    ).map((item) => item.textContent?.trim());
    await waitFor(() =>
      expect(items.length && canvasElement.querySelector('.el-chart-legend__item')?.textContent?.trim()).toBe(
        'Revenue (right axis)',
      ),
    );
    const plot = plotOf(canvasElement).getBoundingClientRect();
    const right = canvasElement
      .querySelector('.el-chart__y-axis--right')
      ?.getBoundingClientRect();
    await expect(right?.right ?? 0).toBeLessThanOrEqual(plot.left + 1);
  },
};

export const SecondAxisNarrow: Story = {
  name: 'Second axis at 320 px',
  globals: { theme: 'dark' },
  render: () => ({
    props: { data: revenueAndMargin, series: revenueBarsMarginLine, euroShort, percent },
    moduleMetadata: { imports: [ElChart] },
    template: composedTemplate('ltr', '320px'),
  }),
  play: async ({ canvasElement }) => {
    const chart = canvasElement.querySelector('el-chart') as HTMLElement;
    await expect(chart.scrollWidth).toBeLessThanOrEqual(chart.clientWidth + 1);
    await expect(plotOf(canvasElement).getBoundingClientRect().width).toBeGreaterThan(150);
  },
};

const target: ElChartSeries[] = [
  { key: 'paid', label: 'Paid' },
  { key: 'overdue', label: 'Overdue', type: 'area' },
];

export const TypePerSeries: Story = {
  name: 'Type per series',
  render: () => ({
    props: { data: invoices.slice(0, 8), series: target, euro },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Paid and overdue invoices, 2026" [data]="data" [series]="series"
        xKey="month" xLabel="Month" [valueFormat]="euro" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    // One axis: the names have no axis note.
    const items = Array.from(
      canvasElement.querySelectorAll('.el-chart-legend__item'),
    ).map((item) => item.textContent?.trim());
    await expect(items).toEqual(['Paid', 'Overdue']);
    await expect(canvasElement.querySelectorAll('.el-chart__bar')).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('.el-chart__area')).toHaveLength(1);
    await expect(canvasElement.querySelector('.el-chart__y-axis--right')).toBeNull();
  },
};

const downloads: ElChartDatum[] = [
  { version: '1.0', downloads: 40 },
  { version: '1.2', downloads: 310 },
  { version: '1.4', downloads: 2600 },
  { version: '2.0', downloads: 18400 },
  { version: '2.1', downloads: 92000 },
];

export const LogScale: Story = {
  name: 'Log scale',
  render: () => ({
    props: { data: downloads, series: [{ key: 'downloads', label: 'Downloads' }] },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Downloads per version (sample data)" [data]="data" [series]="series"
        xKey="version" xLabel="Version" type="line" dots="all" yScale="log"
        yTitle="Downloads, log scale" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const ticks = Array.from(
      canvasElement.querySelectorAll('.el-chart__y-label'),
    ).map((t) => t.textContent?.trim());
    await expect(ticks).toEqual(['10', '100', '1K', '10K', '100K']);
    // Each power of ten is the same distance apart.
    const tops = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('.el-chart__y-label'),
    ).map((t) => parseFloat(t.style.top));
    await expect(tops[0] - tops[1]).toBeCloseTo(tops[1] - tops[2], 1);
  },
};

export const TickCount: Story = {
  name: 'Fewer ticks',
  args: { label: 'Invoices paid per month, 2026' },
  render: (args) => ({
    props: { ...args, data: invoices, series: paid, euro },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart [label]="label" [data]="data" [series]="series" xKey="month"
        [valueFormat]="euro" [yTicks]="2" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const ticks = Array.from(
      canvasElement.querySelectorAll('.el-chart__y-label'),
    ).map((t) => t.textContent?.trim());
    await expect(ticks).toEqual(['0', '5K', '10K']);
  },
};
