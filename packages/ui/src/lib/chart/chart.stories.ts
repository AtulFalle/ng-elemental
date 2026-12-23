import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElChart, type ElChartDatum, type ElChartSeries } from './chart';
import { ElChartLegend } from './chart-legend';
import { ElChartTooltip } from './chart-tooltip';
import { chartColor } from './scale';

const invoices: ElChartDatum[] = [
  { month: 'Jan', paid: 4200, overdue: 640 },
  { month: 'Feb', paid: 3800, overdue: 910 },
  { month: 'Mar', paid: 5100, overdue: 420 },
  { month: 'Apr', paid: 4700, overdue: 380 },
  { month: 'May', paid: 5600, overdue: 720 },
  { month: 'Jun', paid: 6100, overdue: 510 },
  { month: 'Jul', paid: 5300, overdue: 300 },
  { month: 'Aug', paid: 4900, overdue: 460 },
  { month: 'Sep', paid: 6400, overdue: 590 },
  { month: 'Oct', paid: 6900, overdue: 350 },
  { month: 'Nov', paid: 7200, overdue: 410 },
  { month: 'Dec', paid: 6600, overdue: 820 },
];

const paid: ElChartSeries[] = [{ key: 'paid', label: 'Paid' }];
const paidAndOverdue: ElChartSeries[] = [
  { key: 'paid', label: 'Paid' },
  { key: 'overdue', label: 'Overdue' },
];

const euro = (value: number) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);

interface ChartArgs {
  label: string;
  type: 'bar' | 'line';
  height: number;
  showTable: boolean;
  legend: boolean;
  grid: boolean;
}

const meta: Meta<ChartArgs> = {
  title: 'Components/Chart',
  argTypes: {
    type: { control: 'select', options: ['bar', 'line'] },
    height: { control: { type: 'number', min: 120, step: 20 } },
    showTable: { control: 'boolean' },
    legend: { control: 'boolean' },
    grid: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    label: 'Invoices paid per month, 2026',
    type: 'bar',
    height: 240,
    showTable: false,
    legend: true,
    grid: true,
  },
  render: (args) => ({
    props: { ...args, data: invoices, series: paid, euro },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart
        [label]="label"
        [data]="data"
        [series]="series"
        xKey="month"
        xLabel="Month"
        [type]="type"
        [height]="height"
        [showTable]="showTable"
        [legend]="legend"
        [grid]="grid"
        [valueFormat]="euro"
      />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ChartArgs>;

function plotOf(canvasElement: HTMLElement): HTMLElement {
  return canvasElement.querySelector('.el-chart__plot') as HTMLElement;
}

function liveText(canvasElement: HTMLElement): string {
  return (
    canvasElement.querySelector('[aria-live="polite"]')?.textContent?.trim() ??
    ''
  );
}

/** Moves the pointer to the middle of category `index` of `count`. */
function pointAt(plot: HTMLElement, index: number, count: number): void {
  const rect = plot.getBoundingClientRect();
  const rtl = getComputedStyle(plot).direction === 'rtl';
  const offset = ((index + 0.5) / count) * rect.width;
  plot.dispatchEvent(
    new PointerEvent('pointermove', {
      bubbles: true,
      clientX: rtl ? rect.right - offset : rect.left + offset,
      clientY: rect.top + rect.height / 2,
    }),
  );
}

export const Bars: Story = {
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const plot = canvas.getByRole('group', {
      name: 'Invoices paid per month, 2026',
    });
    await expect(plot).toHaveAttribute('tabindex', '0');
    await expect(canvasElement.querySelectorAll('.el-chart__bar')).toHaveLength(
      1,
    );
    await expect(canvasElement.querySelector('.el-chart__legend')).toBeNull();

    await step('The data is in a table for screen readers', async () => {
      const table = canvas.getByRole('table', {
        name: 'Invoices paid per month, 2026',
      });
      await expect(table.querySelectorAll('tbody tr')).toHaveLength(12);
      await expect(
        canvas.getByRole('columnheader', { name: 'Month' }),
      ).toBeInTheDocument();
      await expect(
        canvas.getByRole('rowheader', { name: 'Mar' }),
      ).toBeInTheDocument();
      await expect(table).toHaveTextContent('€5,100');
    });

    await step('Tab focuses the plot and shows the first month', async () => {
      await userEvent.tab();
      await expect(plot).toHaveFocus();
      const tooltip = canvasElement.querySelector('.el-chart-tooltip');
      await expect(tooltip).toHaveTextContent('Jan');
      await expect(tooltip).toHaveTextContent('€4,200');
      await expect(
        canvasElement.querySelector('.el-chart__highlight'),
      ).not.toBeNull();
    });

    await step('Arrow keys, Home and End move between months', async () => {
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      await expect(liveText(canvasElement)).toBe('Mar: Paid €5,100. 3 of 12');
      await userEvent.keyboard('{End}');
      await expect(liveText(canvasElement)).toBe('Dec: Paid €6,600. 12 of 12');
      await userEvent.keyboard('{ArrowRight}');
      await expect(liveText(canvasElement)).toContain('12 of 12');
      await userEvent.keyboard('{Home}{ArrowLeft}');
      await expect(liveText(canvasElement)).toContain('Jan');
    });

    await step('Escape hides the tooltip, Tab away clears it', async () => {
      await userEvent.keyboard('{Escape}');
      await expect(canvasElement.querySelector('.el-chart-tooltip')).toBeNull();
      await userEvent.keyboard('{ArrowRight}');
      await expect(
        canvasElement.querySelector('.el-chart-tooltip'),
      ).toHaveTextContent('Feb');
      await userEvent.tab();
      await expect(canvasElement.querySelector('.el-chart-tooltip')).toBeNull();
    });
  },
};

export const PointerTooltip: Story = {
  play: async ({ canvasElement }) => {
    const plot = plotOf(canvasElement);
    pointAt(plot, 5, 12);
    await waitFor(() =>
      expect(
        canvasElement.querySelector('.el-chart-tooltip'),
      ).toHaveTextContent('Jun'),
    );
    await expect(
      canvasElement.querySelector('.el-chart-tooltip'),
    ).toHaveTextContent('€6,100');
    await expect(
      canvasElement.querySelector('.el-chart-tooltip'),
    ).toHaveAttribute('aria-hidden', 'true');
    plot.dispatchEvent(new PointerEvent('pointerleave'));
    await waitFor(() =>
      expect(canvasElement.querySelector('.el-chart-tooltip')).toBeNull(),
    );
  },
};

export const TwoSeriesLine: Story = {
  args: { label: 'Paid and overdue invoices, 2026', type: 'line' },
  render: (args) => ({
    props: { ...args, data: invoices, series: paidAndOverdue, euro },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart [label]="label" [data]="data" [series]="series" xKey="month"
        xLabel="Month" type="line" [valueFormat]="euro" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const legend = canvas.getByRole('list', { name: 'Legend' });
    await expect(legend).toHaveTextContent('Paid');
    await expect(legend).toHaveTextContent('Overdue');
    const lines = canvasElement.querySelectorAll('.el-chart__line');
    await expect(lines).toHaveLength(2);
    await expect(lines[0]).toHaveAttribute('stroke', chartColor(0));
    await expect(lines[1]).toHaveAttribute('stroke', chartColor(1));

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(liveText(canvasElement)).toBe(
      'Feb: Paid €3,800, Overdue €910. 2 of 12',
    );
    await expect(canvasElement.querySelectorAll('.el-chart__dot')).toHaveLength(
      2,
    );
    await expect(
      canvasElement.querySelector('.el-chart__crosshair'),
    ).not.toBeNull();
  },
};

export const GroupedBars: Story = {
  args: { label: 'Paid and overdue invoices, 2026' },
  render: (args) => ({
    props: {
      ...args,
      data: invoices.slice(0, 6),
      series: paidAndOverdue,
      euro,
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart [label]="label" [data]="data" [series]="series" xKey="month"
        xLabel="Month" [valueFormat]="euro" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const bars = canvasElement.querySelectorAll('.el-chart__bar');
    await expect(bars).toHaveLength(2);
    await expect(bars[1]).toHaveAttribute('fill', chartColor(1));
    await expect(
      canvasElement.querySelector('.el-chart-legend__marker'),
    ).not.toHaveClass('el-chart-legend__marker--line');
  },
};

export const NegativeValues: Story = {
  render: () => ({
    props: {
      data: [
        { quarter: 'Q1', net: 12400 },
        { quarter: 'Q2', net: -3800 },
        { quarter: 'Q3', net: 8100 },
        { quarter: 'Q4', net: -1200 },
      ],
      series: [{ key: 'net', label: 'Net cash flow' }],
      euro,
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 32rem">
      <el-chart label="Net cash flow per quarter" [data]="data" [series]="series"
        xKey="quarter" xLabel="Quarter" [valueFormat]="euro" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const labels = Array.from(
      canvasElement.querySelectorAll('.el-chart__y-label'),
    ).map((el) => el.textContent?.trim());
    await expect(labels).toContain('0');
    await expect(labels.some((l) => l?.startsWith('-'))).toBe(true);
    const baseline = canvasElement.querySelector('.el-chart__baseline');
    const zero = Number(baseline?.getAttribute('y1'));
    await expect(zero).toBeGreaterThan(0);
    await expect(zero).toBeLessThan(240);
  },
};

export const MissingValue: Story = {
  render: () => ({
    props: {
      data: [
        { day: 'Mon', tickets: 42 },
        { day: 'Tue', tickets: 38 },
        { day: 'Wed', tickets: null },
        { day: 'Thu', tickets: 51 },
        { day: 'Fri', tickets: 47 },
      ],
      series: [{ key: 'tickets', label: 'Tickets opened' }],
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 32rem">
      <el-chart label="Support tickets opened per day" [data]="data" [series]="series"
        xKey="day" xLabel="Day" type="line" showTable />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const d = canvasElement.querySelector('.el-chart__line')?.getAttribute('d');
    await expect(d?.match(/M/g)).toHaveLength(2);
    await expect(
      canvas.getByRole('row', { name: 'Wed No value' }),
    ).toBeVisible();
  },
};

export const VisibleTable: Story = {
  args: { showTable: true },
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', {
      name: 'Invoices paid per month, 2026',
    });
    await expect(table).toBeVisible();
    await expect(table.getBoundingClientRect().height).toBeGreaterThan(100);
  },
};

export const Empty: Story = {
  render: () => ({
    props: { data: [], series: paid },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 32rem">
      <el-chart label="Invoices paid per month" [data]="data" [series]="series"
        xKey="month" emptyText="No invoices paid yet" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('No invoices paid yet')).toBeVisible();
    await expect(canvasElement.querySelector('.el-chart__plot')).toBeNull();
  },
};

export const Narrow: Story = {
  render: (args) => ({
    props: { ...args, data: invoices, series: paid, euro },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="width: 288px">
      <el-chart [label]="label" [data]="data" [series]="series" xKey="month"
        [height]="180" [valueFormat]="euro" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll('.el-chart__x-label--hidden').length,
      ).toBeGreaterThan(0),
    );
    const chart = canvasElement.querySelector('el-chart') as HTMLElement;
    await expect(chart.scrollWidth).toBeLessThanOrEqual(chart.clientWidth + 1);
  },
};

export const RightToLeft: Story = {
  render: (args) => ({
    props: {
      ...args,
      data: invoices.slice(0, 6),
      series: paidAndOverdue,
      euro,
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div dir="rtl" style="max-width: 40rem">
      <el-chart label="Paid and overdue invoices, 2026" [data]="data" [series]="series"
        xKey="month" xLabel="Month" [valueFormat]="euro" />
    </div>`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    const labels = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('.el-chart__x-label'),
    );
    const jan = labels[0].getBoundingClientRect();
    const feb = labels[1].getBoundingClientRect();
    await expect(jan.left).toBeGreaterThan(feb.left);

    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(liveText(canvasElement)).toContain('Feb');
    await userEvent.keyboard('{ArrowRight}');
    await expect(liveText(canvasElement)).toContain('Jan');

    const plot = plotOf(canvasElement);
    pointAt(plot, 2, 6);
    await waitFor(() =>
      expect(
        canvasElement.querySelector('.el-chart-tooltip'),
      ).toHaveTextContent('Mar'),
    );
  },
};

export const Dark: Story = {
  globals: { theme: 'dark' },
  args: { type: 'line' },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    const tooltip = canvasElement.querySelector('.el-chart-tooltip');
    await expect(tooltip).toHaveTextContent('Feb');
    await expect(getComputedStyle(document.documentElement).colorScheme).toBe(
      'dark',
    );
  },
};

export const LegendAndTooltipParts: Story = {
  name: 'Legend and tooltip on their own',
  render: () => ({
    props: {
      items: [
        { label: 'Paid', color: chartColor(0) },
        { label: 'Overdue', color: chartColor(1) },
        { label: 'Written off', color: chartColor(2) },
      ],
      rows: [
        { label: 'Paid', value: '€4,200', color: chartColor(0) },
        { label: 'Overdue', value: '€640', color: chartColor(1) },
        { label: 'Written off', value: '€90', color: chartColor(2) },
      ],
    },
    moduleMetadata: { imports: [ElChartLegend, ElChartTooltip] },
    template: `<div style="display: grid; gap: 1.5rem; max-width: 20rem">
      <el-chart-legend [items]="items" ariaLabel="Invoice status" />
      <el-chart-tooltip heading="January" [rows]="rows" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('list', { name: 'Invoice status' }),
    ).toBeInTheDocument();
    await expect(
      canvasElement.querySelector('.el-chart-tooltip'),
    ).toHaveTextContent('Written off');
  },
};
