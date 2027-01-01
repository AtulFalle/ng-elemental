import { Component, computed, inject } from '@angular/core';
import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import {
  ElChart,
  type ElChartAnnotation,
  type ElChartDatum,
  type ElChartReference,
  type ElChartSeries,
} from './chart';
import { ElChartBrush } from './chart-brush';
import { ElChartDrill, type ElChartDrillLevel } from './chart-drill';
import { ElChartHighlight } from '../core/chart-highlight';
import { ElChartLegend } from '../core/chart-legend';
import { ElChartSync } from '../core/chart-sync';
import { ElChartTooltip } from '../core/chart-tooltip';
import { chartColor, type ElChartRange } from '../core/scale';
import { provideElMotion } from '../../motion/motion';
import { ElSparkline } from '../sparkline/sparkline';
import { ElTable } from '../../table/table';
import { ElTableColumn } from '../../table/table-column';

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
  type: 'bar' | 'line' | 'area';
  height: number;
  showTable: boolean;
  legend: boolean;
  grid: boolean;
}

const meta: Meta<ChartArgs> = {
  title: 'Components/Chart',
  argTypes: {
    type: { control: 'select', options: ['bar', 'line', 'area'] },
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

/** Presses Tab until the plot has focus: legend buttons come first. */
async function tabToPlot(
  canvasElement: HTMLElement,
  userEvent: { tab: () => Promise<void> },
): Promise<void> {
  const plot = plotOf(canvasElement);
  for (let i = 0; i < 12 && document.activeElement !== plot; i++) {
    await userEvent.tab();
  }
  await expect(plot).toHaveFocus();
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

    await tabToPlot(canvasElement, userEvent);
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

    await tabToPlot(canvasElement, userEvent);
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

const signups: ElChartDatum[] = [
  { month: 'Jan', free: 320, team: 120, business: 40 },
  { month: 'Feb', free: 360, team: 140, business: 46 },
  { month: 'Mar', free: 410, team: 150, business: 52 },
  { month: 'Apr', free: 390, team: 170, business: 61 },
  { month: 'May', free: 450, team: 190, business: 70 },
  { month: 'Jun', free: 520, team: 210, business: 74 },
];

const plans: ElChartSeries[] = [
  { key: 'free', label: 'Free' },
  { key: 'team', label: 'Team' },
  { key: 'business', label: 'Business' },
];

export const Area: Story = {
  args: { label: 'Invoices paid per month, 2026', type: 'area' },
  play: async ({ canvasElement }) => {
    const areas = canvasElement.querySelectorAll('.el-chart__area');
    await expect(areas).toHaveLength(1);
    await expect(areas[0].getAttribute('d')).toMatch(/Z$/);
    await expect(canvasElement.querySelectorAll('.el-chart__line')).toHaveLength(1);
  },
};

export const StackedBars: Story = {
  args: { label: 'New sign-ups per plan, 2026' },
  render: (args) => ({
    props: { ...args, data: signups, series: plans },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart [label]="label" [data]="data" [series]="series" xKey="month"
        xLabel="Month" stacked />
    </div>`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    // The y axis covers the totals: 520 + 210 + 74 = 804, so it goes to 1,000.
    const labels = [...canvasElement.querySelectorAll('.el-chart__y-label')].map(
      (el) => el.textContent?.trim(),
    );
    await expect(labels.at(-1)).toBe('1,000');
    const bars = canvasElement.querySelectorAll('.el-chart__bar');
    await expect(bars).toHaveLength(3);
    await tabToPlot(canvasElement, userEvent);
    await userEvent.keyboard('{End}');
    await expect(liveText(canvasElement)).toBe(
      'Jun: Free 520, Team 210, Business 74. 6 of 6',
    );
  },
};

export const StackedArea: Story = {
  args: { label: 'New sign-ups per plan, 2026' },
  render: (args) => ({
    props: { ...args, data: signups, series: plans },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart [label]="label" [data]="data" [series]="series" xKey="month"
        xLabel="Month" type="area" stacked />
    </div>`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    await expect(
      canvasElement.querySelectorAll('.el-chart__area--stacked'),
    ).toHaveLength(3);
    await tabToPlot(canvasElement, userEvent);
    // Dots sit on the top of each layer.
    const dots = canvasElement.querySelectorAll('.el-chart__dot');
    await expect(dots).toHaveLength(3);
    const ys = [...dots].map((dot) => Number(dot.getAttribute('cy')));
    await expect(ys[0]).toBeGreaterThan(ys[1]);
    await expect(ys[1]).toBeGreaterThan(ys[2]);
  },
};

/** Daily active users for March, with one day missing: the axis still spaces days by date. */
const daily: ElChartDatum[] = Array.from({ length: 31 }, (_, i) => ({
  day: new Date(2026, 2, i + 1),
  users: 1200 + Math.round(Math.sin(i / 3) * 180) + i * 12,
})).filter((_, i) => i !== 14);

export const TimeAxis: Story = {
  args: { label: 'Daily active users, March 2026' },
  render: (args) => ({
    props: { ...args, data: daily, series: [{ key: 'users', label: 'Users' }] },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart [label]="label" [data]="data" [series]="series" xKey="day"
        xLabel="Day" xType="time" type="line" />
    </div>`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    const labels = [...canvasElement.querySelectorAll('.el-chart__x-label')];
    // Round dates, not one label per row.
    await expect(labels.length).toBeLessThan(daily.length);
    await expect(labels[0].textContent?.trim()).toMatch(/Mar/);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(liveText(canvasElement)).toMatch(/^Mar 2, 2026: Users [\d,]+\. 2 of 30$/);
    const table = canvasElement.querySelector('table');
    await expect(table?.querySelectorAll('tbody tr')).toHaveLength(30);
  },
};

const minutes: ElChartDatum[] = Array.from(
    { length: 1000 },
    (_, i) => {
      // Busier around lunch, a little noise, and a slow request now and then.
      const load = Math.exp(-(((i - 300) / 220) ** 2));
      const noise = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 8;
      const spike = i % 137 === 60 ? 140 : 0;
      const p50 = Math.round(95 + load * 55 + noise);
      return {
        at: Date.UTC(2026, 2, 1, 8) + i * 60_000,
        p50,
        p95: Math.round(p50 * 2.1 + Math.abs(noise) * 3 + spike),
      };
    },
  );

/** 1,000 points: the pointer finds the nearest one by binary search and the paths are drawn once. */
export const ThousandPoints: Story = {
  name: '1,000 points',
  args: { label: 'API response time per minute, ms' },
  render: (args) => ({
    props: {
      ...args,
      data: minutes,
      series: [
        { key: 'p50', label: 'Median' },
        { key: 'p95', label: '95th percentile' },
      ],
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 48rem">
      <el-chart [label]="label" [data]="data" [series]="series" xKey="at"
        xLabel="Time" xType="time" type="line" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const plot = plotOf(canvasElement);
    const rect = plot.getBoundingClientRect();
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    await frame();
    const moves = 40;
    const started = performance.now();
    for (let i = 0; i < moves; i++) {
      plot.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          clientX: rect.left + (rect.width * (i + 0.5)) / moves,
          clientY: rect.top + rect.height / 2,
        }),
      );
      await frame();
    }
    const perFrame = (performance.now() - started) / moves;
    // Smooth means a frame per move; allow slow CI machines some room.
    await expect(perFrame).toBeLessThan(50);
    await waitFor(() =>
      expect(canvasElement.querySelector('.el-chart__tooltip')).not.toBeNull(),
    );
  },
};

export const ResizesWithContainer: Story = {
  args: { label: 'Invoices paid per month, 2026', type: 'area' },
  render: (args) => ({
    props: { ...args, data: invoices, series: paid },
    moduleMetadata: { imports: [ElChart] },
    template: `<div data-testid="box" style="width: 40rem; max-width: 100%">
      <el-chart [label]="label" [data]="data" [series]="series" xKey="month"
        xLabel="Month" type="area" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const box = canvas.getByTestId('box');
    const svg = canvasElement.querySelector('.el-chart__svg') as SVGElement;
    const wide = svg.getAttribute('viewBox');
    box.style.width = '20rem';
    await waitFor(() => expect(svg.getAttribute('viewBox')).not.toBe(wide));
    const width = Number(svg.getAttribute('viewBox')?.split(' ')[2]);
    await expect(Math.abs(width - plotOf(canvasElement).clientWidth)).toBeLessThan(2);
  },
};

/** On a phone the time axis gets fewer, wider-spaced ticks, and at least two of them show. */
export const NarrowTimeAxis: Story = {
  args: { label: 'API response time per minute, ms' },
  render: (args) => ({
    props: { ...args, data: minutes, series: [{ key: 'p50', label: 'Median' }] },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="width: 20rem">
      <el-chart [label]="label" [data]="data" [series]="series" xKey="at"
        xLabel="Time" xType="time" type="line" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const shown = canvasElement.querySelectorAll(
        '.el-chart__x-label:not(.el-chart__x-label--hidden)',
      );
      return expect(shown.length).toBeGreaterThanOrEqual(2);
    });
  },
};

/** Active users per month (sample data), the series of the curve and label stories. */
const activeUsers: ElChartDatum[] = [
  { month: 'Jan', users: 18 },
  { month: 'Feb', users: 24 },
  { month: 'Mar', users: 21 },
  { month: 'Apr', users: 30 },
  { month: 'May', users: 38 },
  { month: 'Jun', users: 34 },
  { month: 'Jul', users: 45 },
  { month: 'Aug', users: 52 },
];
const users: ElChartSeries[] = [{ key: 'users', label: 'Active users (thousands)' }];

/** True when no two of the boxes overlap. */
function apart(elements: Element[]): boolean {
  const boxes = elements.map((element) => element.getBoundingClientRect());
  return boxes.every((a, i) =>
    boxes.every(
      (b, j) =>
        i === j ||
        a.right <= b.left ||
        b.right <= a.left ||
        a.bottom <= b.top ||
        b.bottom <= a.top,
    ),
  );
}

export const MonotoneWithDotsAndLabels: Story = {
  render: () => ({
    props: { data: activeUsers, series: users },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Active users per month" [data]="data" [series]="series"
        xKey="month" xLabel="Month" type="line" curve="monotone" dots="all" pointLabels />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const d = canvasElement.querySelector('.el-chart__line')?.getAttribute('d') ?? '';
    await expect(d.match(/C/g)).toHaveLength(activeUsers.length - 1);
    await expect(canvasElement.querySelectorAll('.el-chart__dot')).toHaveLength(
      activeUsers.length,
    );
    const labels = Array.from(canvasElement.querySelectorAll('.el-chart__point-label'));
    await expect(labels.length).toBeGreaterThan(2);
    await expect(labels.map((label) => label.textContent?.trim())).toContain('52');
    await expect(apart(labels)).toBe(true);
    await expect(canvasElement.querySelector('.el-chart__labels')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  },
};

export const CrowdedLabels: Story = {
  render: () => ({
    props: { data: invoices, series: paidAndOverdue, euro },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 20rem">
      <el-chart label="Paid and overdue invoices, 2026" [data]="data" [series]="series"
        xKey="month" xLabel="Month" type="line" pointLabels [valueFormat]="euro" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const labels = Array.from(canvasElement.querySelectorAll('.el-chart__point-label'));
    // Not every one of the 24 values fits at this width: the rest are left out, none overlap.
    await expect(labels.length).toBeGreaterThan(0);
    await expect(labels.length).toBeLessThan(24);
    await expect(apart(labels)).toBe(true);
    await expect(labels.map((label) => label.textContent?.trim())).toContain('€6,600');
  },
};

export const StepCurves: Story = {
  render: () => ({
    props: { data: activeUsers, series: users },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="display: grid; gap: 1rem; max-width: 40rem">
      <el-chart label="Step" [data]="data" [series]="series" xKey="month" type="line" curve="step" [height]="140" />
      <el-chart label="Step before" [data]="data" [series]="series" xKey="month" type="line" curve="step-before" [height]="140" />
      <el-chart label="Step after" [data]="data" [series]="series" xKey="month" type="line" curve="step-after" [height]="140" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const paths = Array.from(canvasElement.querySelectorAll('.el-chart__line')).map(
      (path) => path.getAttribute('d') ?? '',
    );
    await expect(paths).toHaveLength(3);
    for (const d of paths) {
      await expect(d).not.toContain('L');
      await expect(d.match(/V/g)).toHaveLength(activeUsers.length - 1);
    }
    // Halfway steps have two horizontal moves per point, the others one.
    await expect(paths[0].match(/H/g)).toHaveLength((activeUsers.length - 1) * 2);
    await expect(paths[1].match(/H/g)).toHaveLength(activeUsers.length - 1);
  },
};

export const GradientArea: Story = {
  render: () => ({
    props: { data: activeUsers, series: users },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Active users per month" [data]="data" [series]="series"
        xKey="month" xLabel="Month" type="area" curve="monotone" fill="gradient" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const gradient = canvasElement.querySelector('linearGradient');
    await expect(gradient).not.toBeNull();
    const area = canvasElement.querySelector('.el-chart__area');
    await expect(area?.getAttribute('fill')).toBe(`url(#${gradient?.id})`);
    const [top, bottom] = Array.from(canvasElement.querySelectorAll('stop')).map(
      (stop) => Number(getComputedStyle(stop).stopOpacity),
    );
    await expect(top).toBeGreaterThan(bottom);
    await expect(bottom).toBe(0);
  },
};

export const AreaWithoutFill: Story = {
  render: () => ({
    props: { data: activeUsers, series: users },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Active users per month" [data]="data" [series]="series"
        xKey="month" type="area" fill="none" dots="last" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.el-chart__area')).toBeNull();
    await expect(canvasElement.querySelectorAll('.el-chart__line')).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('.el-chart__dot')).toHaveLength(1);
  },
};

const devices: ElChartDatum[] = [
  { month: 'Jan', desktop: 620, mobile: 380 },
  { month: 'Feb', desktop: 640, mobile: 410 },
  { month: 'Mar', desktop: 560, mobile: 470 },
  { month: 'Apr', desktop: 700, mobile: 380 },
  { month: 'May', desktop: 660, mobile: 400 },
  { month: 'Jun', desktop: 590, mobile: 460 },
];
const deviceSeries: ElChartSeries[] = [
  { key: 'desktop', label: 'Desktop' },
  { key: 'mobile', label: 'Mobile' },
];

export const ExpandedArea: Story = {
  render: () => ({
    props: { data: devices, series: deviceSeries },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Visits by device, share per month" [data]="data" [series]="series"
        xKey="month" xLabel="Month" type="area" stacked="expand" />
    </div>`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    const ticks = Array.from(canvasElement.querySelectorAll('.el-chart__y-label')).map(
      (tick) => tick.textContent?.trim(),
    );
    await expect(ticks[0]).toBe('0%');
    await expect(ticks[ticks.length - 1]).toBe('100%');

    await tabToPlot(canvasElement, userEvent);
    // Jan: 620 of 1,000 is 62 %.
    await userEvent.keyboard('{ArrowRight}{ArrowLeft}');
    await expect(liveText(canvasElement)).toContain('Desktop 620 (62%)');
    await expect(liveText(canvasElement)).toContain('Mobile 380 (38%)');
  },
};

export const ExpandedBars: Story = {
  render: () => ({
    props: { data: devices, series: deviceSeries },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Visits by device, share per month" [data]="data" [series]="series"
        xKey="month" xLabel="Month" stacked="expand" showTable />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const ticks = Array.from(canvasElement.querySelectorAll('.el-chart__y-label')).map(
      (tick) => tick.textContent?.trim(),
    );
    await expect(ticks[ticks.length - 1]).toBe('100%');
    // The table keeps the numbers themselves.
    await expect(canvas.getByRole('row', { name: 'Jan 620 380' })).toBeVisible();
  },
};

export const ConnectedGaps: Story = {
  render: () => ({
    props: {
      data: [
        { month: 'Jan', users: 18 },
        { month: 'Feb', users: 24 },
        { month: 'Mar', users: 21 },
        { month: 'Apr', users: null },
        { month: 'May', users: null },
        { month: 'Jun', users: 34 },
        { month: 'Jul', users: 45 },
      ],
      series: users,
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="display: grid; gap: 1rem; max-width: 40rem">
      <el-chart label="Gap" [data]="data" [series]="series" xKey="month" type="line" dots="all" [height]="140" />
      <el-chart label="Connected" [data]="data" [series]="series" xKey="month" type="line" gaps="connect" dots="all" [height]="140" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const [gap, connected] = Array.from(canvasElement.querySelectorAll('.el-chart__line')).map(
      (path) => path.getAttribute('d') ?? '',
    );
    await expect(gap.match(/M/g)).toHaveLength(2);
    await expect(connected.match(/M/g)).toHaveLength(1);
    // Dots only where there is a value.
    await expect(canvasElement.querySelectorAll('.el-chart__dot')).toHaveLength(10);
  },
};

export const NoDots: Story = {
  render: () => ({
    props: { data: activeUsers, series: users },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Active users per month" [data]="data" [series]="series"
        xKey="month" type="line" dots="none" />
    </div>`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(liveText(canvasElement)).toContain('Feb');
    await expect(canvasElement.querySelectorAll('.el-chart__dot')).toHaveLength(0);
  },
};

export const LabelsRightToLeft: Story = {
  render: () => ({
    props: { data: activeUsers, series: users },
    moduleMetadata: { imports: [ElChart] },
    template: `<div dir="rtl" style="max-width: 40rem">
      <el-chart label="Active users per month" [data]="data" [series]="series"
        xKey="month" type="line" curve="monotone" dots="all" pointLabels />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const labels = Array.from(canvasElement.querySelectorAll<HTMLElement>('.el-chart__point-label'));
    const first = labels.find((label) => label.textContent?.trim() === '18');
    const last = labels.find((label) => label.textContent?.trim() === '52');
    if (!first || !last) {
      throw new Error('The first and last labels should be shown');
    }
    // Right to left, January is on the right.
    await expect(first.getBoundingClientRect().left).toBeGreaterThan(
      last.getBoundingClientRect().left,
    );
    // Each label sits over its dot.
    const dots = Array.from(canvasElement.querySelectorAll('.el-chart__dot'));
    const lastDot = dots[0].getBoundingClientRect();
    const box = last.getBoundingClientRect();
    await expect(Math.abs(box.left + box.width / 2 - (lastDot.left + lastDot.width / 2))).toBeLessThan(2);
  },
};

const regions: ElChartDatum[] = [
  { region: 'Nordics', revenue: 42000 },
  { region: 'DACH', revenue: 35000 },
  { region: 'Benelux', revenue: 28000 },
  { region: 'United Kingdom and Ireland', revenue: 22000 },
  { region: 'Southern Europe and the Mediterranean', revenue: 14000 },
];
const revenue: ElChartSeries[] = [{ key: 'revenue', label: 'Revenue' }];

const euroShort = (value: number) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'EUR',
    notation: 'compact',
  }).format(value);

/** Box of the bar paths, in SVG units: an empty path has none. */
function boxOf(path: Element | null): DOMRect {
  return (path as SVGPathElement).getBBox();
}

export const HorizontalBars: Story = {
  name: 'Horizontal bars with outside labels',
  render: () => ({
    props: { data: regions, series: revenue, euro, euroShort },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Revenue per region, 2026 (sample data)" [data]="data" [series]="series"
        xKey="region" xLabel="Region" orientation="horizontal" [height]="220"
        valueLabels="outside" [valueFormat]="euro" [valueLabelFormat]="euroShort" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    await step('Categories run down the side, in row order', async () => {
      const names = Array.from(
        canvasElement.querySelectorAll<HTMLElement>('.el-chart__y-label--category'),
      );
      await expect(names.map((n) => n.textContent?.trim())).toEqual(
        regions.map((r) => r.region),
      );
      const first = names[0].getBoundingClientRect();
      const second = names[1].getBoundingClientRect();
      await expect(first.top).toBeLessThan(second.top);
      // The longest name wraps instead of widening the column past its limit.
      const longest = names[4].getBoundingClientRect();
      await expect(longest.height).toBeGreaterThan(first.height);
    });

    await step('Values run along the bottom and every bar has its label', async () => {
      const ticks = Array.from(canvasElement.querySelectorAll('.el-chart__x-label')).map(
        (t) => t.textContent?.trim(),
      );
      await expect(ticks[0]).toBe('0');
      const labels = Array.from(
        canvasElement.querySelectorAll('.el-chart__value-label--after'),
      ).map((l) => l.textContent?.trim());
      await expect(labels).toEqual(['€42k', '€35k', '€28k', '€22k', '€14k']);
      const plot = plotOf(canvasElement).getBoundingClientRect();
      const longest = canvasElement
        .querySelector('.el-chart__value-label')
        ?.getBoundingClientRect();
      await expect(longest?.right ?? 0).toBeLessThanOrEqual(plot.right + 1);
    });

    await step('Up and down arrows announce the category, then the value', async () => {
      await userEvent.tab();
      await expect(liveText(canvasElement)).toBe('');
      await userEvent.keyboard('{ArrowDown}');
      await expect(liveText(canvasElement)).toBe('DACH: Revenue €35,000. 2 of 5');
      await userEvent.keyboard('{ArrowUp}');
      await expect(liveText(canvasElement)).toBe('Nordics: Revenue €42,000. 1 of 5');
      await expect(canvas.getByRole('row', { name: 'Nordics €42,000' })).toBeInTheDocument();
      const highlight = canvasElement.querySelector('.el-chart__highlight');
      await expect(Number(highlight?.getAttribute('y'))).toBeLessThan(40);
    });

    await step('The pointer finds the row under it', async () => {
      const plot = plotOf(canvasElement);
      const rect = plot.getBoundingClientRect();
      plot.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          clientX: rect.left + 20,
          clientY: rect.top + rect.height * 0.9,
        }),
      );
      await waitFor(() =>
        expect(canvasElement.querySelector('.el-chart-tooltip')).toHaveTextContent(
          'Southern Europe',
        ),
      );
    });
  },
};

export const HorizontalInsideLabels: Story = {
  name: 'Horizontal bars with inside labels',
  render: () => ({
    props: { data: regions, series: revenue, euroShort },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Revenue per region, 2026 (sample data)" [data]="data" [series]="series"
        xKey="region" orientation="horizontal" [height]="220" valueLabels="inside"
        [valueFormat]="euroShort" [barRadius]="6" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const inside = canvasElement.querySelectorAll('.el-chart__value-label--inside');
    await expect(inside.length).toBe(5);
    const bar = canvasElement.querySelector('.el-chart__bar');
    // A rounded end: the path has curves.
    await expect(bar?.getAttribute('d')).toContain('Q');
  },
};

const profit: ElChartDatum[] = [
  { month: 'Jan', profit: 3200 },
  { month: 'Feb', profit: 2100 },
  { month: 'Mar', profit: -1400 },
  { month: 'Apr', profit: 4000 },
  { month: 'May', profit: -2600 },
  { month: 'Jun', profit: 2500 },
  { month: 'Jul', profit: 4600 },
  { month: 'Aug', profit: -900 },
];

export const NegativeBarsFromZero: Story = {
  name: 'Negative values from an emphasised zero line',
  render: () => ({
    props: { data: profit, series: [{ key: 'profit', label: 'Profit' }], euro },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Profit per month (sample data)" [data]="data" [series]="series"
        xKey="month" xLabel="Month" [valueFormat]="euro" valueLabels="outside" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const zero = canvasElement.querySelector('.el-chart__baseline');
    await expect(zero).toHaveClass('el-chart__baseline--zero');
    await expect(
      canvasElement.querySelectorAll('.el-chart__value-label--below').length,
    ).toBe(3);
    await expect(
      canvasElement.querySelectorAll('.el-chart__value-label--above').length,
    ).toBe(5);
  },
};

const cashFlow: ElChartDatum[] = [
  { quarter: 'Q1', income: 900, refunds: -200, fees: -120 },
  { quarter: 'Q2', income: 1100, refunds: -340, fees: -150 },
  { quarter: 'Q3', income: 800, refunds: -90, fees: -110 },
  { quarter: 'Q4', income: 1300, refunds: -420, fees: -160 },
];

export const MixedSignStacks: Story = {
  name: 'Stacks with positive and negative values',
  render: () => ({
    props: {
      data: cashFlow,
      series: [
        { key: 'income', label: 'Income' },
        { key: 'refunds', label: 'Refunds' },
        { key: 'fees', label: 'Fees' },
      ],
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 32rem">
      <el-chart label="Cash in and out per quarter (sample data)" [data]="data"
        [series]="series" xKey="quarter" xLabel="Quarter" stacked />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const zero = Number(
      canvasElement.querySelector('.el-chart__baseline')?.getAttribute('y1'),
    );
    const [income, refunds, fees] = Array.from(
      canvasElement.querySelectorAll('.el-chart__bar'),
    ).map(boxOf);
    // Income sits above zero, refunds and fees below it, one after the other.
    await expect(income.y + income.height).toBeCloseTo(zero, 0);
    await expect(refunds.y).toBeCloseTo(zero, 0);
    await expect(fees.y).toBeGreaterThan(refunds.y);
  },
};

export const StackedTotals: Story = {
  name: 'Stacked bars with totals',
  render: () => ({
    props: { data: signups, series: plans },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="New sign-ups per plan, 2026" [data]="data" [series]="series"
        xKey="month" xLabel="Month" stacked valueLabels="outside" [barRadius]="6" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const totals = Array.from(
      canvasElement.querySelectorAll('.el-chart__value-label'),
    ).map((l) => l.textContent?.trim());
    await expect(totals).toEqual(['480', '546', '612', '621', '710', '804']);
    // Only the top of a stack is rounded: the lower series has square ends.
    const [free, , business] = Array.from(canvasElement.querySelectorAll('.el-chart__bar'));
    await expect(free.getAttribute('d')).not.toContain('Q');
    await expect(business.getAttribute('d')).toContain('Q');
  },
};

export const ExpandedBarsWithShares: Story = {
  name: '100% stacked bars with shares inside',
  render: () => ({
    props: { data: devices, series: deviceSeries },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Visits by device, share per month" [data]="data" [series]="series"
        xKey="month" xLabel="Month" stacked="expand" valueLabels="inside" orientation="horizontal"
        [height]="260" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const labels = Array.from(
      canvasElement.querySelectorAll('.el-chart__value-label--inside'),
    ).map((l) => l.textContent?.trim());
    await expect(labels.slice(0, 2)).toEqual(['62%', '38%']);
    const ticks = Array.from(canvasElement.querySelectorAll('.el-chart__x-label')).map(
      (t) => t.textContent?.trim(),
    );
    await expect(ticks.at(-1)).toBe('100%');
  },
};

export const SquareEnds: Story = {
  name: 'Square ends',
  render: () => ({
    props: { data: invoices.slice(0, 6), series: paidAndOverdue, euro },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Paid and overdue invoices, 2026" [data]="data" [series]="series"
        xKey="month" xLabel="Month" [valueFormat]="euro" [barRadius]="0" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    for (const bar of Array.from(canvasElement.querySelectorAll('.el-chart__bar'))) {
      await expect(bar.getAttribute('d')).not.toContain('Q');
    }
  },
};

export const ActiveIndex: Story = {
  name: 'One bar emphasised',
  render: () => ({
    props: { data: invoices.slice(0, 8), series: paid, euro, euroShort },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Invoices paid per month, 2026" [data]="data" [series]="series"
        xKey="month" xLabel="Month" [valueFormat]="euro" [activeIndex]="6" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const bars = canvasElement.querySelectorAll('.el-chart__bar');
    await expect(bars).toHaveLength(2);
    await expect(bars[1]).toHaveClass('el-chart__bar--dim');
    await expect(getComputedStyle(bars[1]).opacity).toBe('0.35');
    // The emphasised path holds the July bar only.
    const july = boxOf(bars[0]);
    const all = boxOf(bars[1]);
    await expect(july.width).toBeLessThan(all.width / 4);
  },
};

export const HorizontalRightToLeft: Story = {
  name: 'Horizontal bars, right to left, narrow',
  render: () => ({
    props: { data: regions, series: [{ key: 'revenue', label: 'الإيرادات السنوية' }], euroShort },
    moduleMetadata: { imports: [ElChart] },
    template: `<div dir="rtl" style="width: 320px">
      <el-chart label="الإيرادات حسب المنطقة" [data]="data" [series]="series"
        xKey="region" orientation="horizontal" [height]="240"
        valueLabels="outside" [valueFormat]="euroShort" />
    </div>`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    const chart = canvasElement.querySelector('el-chart') as HTMLElement;
    await expect(chart.scrollWidth).toBeLessThanOrEqual(chart.clientWidth + 1);
    // On a narrow plot the tooltip keeps each word on one line.
    await userEvent.tab();
    const row = canvasElement.querySelector('.el-chart-tooltip__row') as HTMLElement;
    await expect(row.getBoundingClientRect().height).toBeLessThan(28);
    await userEvent.tab();
    const name = canvasElement
      .querySelector('.el-chart__y-label--category')
      ?.getBoundingClientRect();
    const plot = plotOf(canvasElement).getBoundingClientRect();
    // The category names sit on the right, the bars grow to the left.
    await expect(name?.left ?? 0).toBeGreaterThanOrEqual(plot.right - 1);
    const label = canvasElement
      .querySelector('.el-chart__value-label')
      ?.getBoundingClientRect();
    await expect(label?.left ?? 0).toBeGreaterThanOrEqual(plot.left - 1);
  },
};

export const HorizontalDark: Story = {
  name: 'Horizontal bars, dark',
  globals: { theme: 'dark' },
  render: HorizontalInsideLabels.render,
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(document.documentElement).colorScheme).toBe('dark');
    await expect(
      canvasElement.querySelectorAll('.el-chart__value-label--inside').length,
    ).toBe(5);
  },
};

export const ReducedMotionBars: Story = {
  name: 'Reduced motion',
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  render: ActiveIndex.render,
  play: async ({ canvasElement }) => {
    const dim = canvasElement.querySelector('.el-chart__bar--dim') as Element;
    await waitFor(() =>
      expect(getComputedStyle(dim).transitionDuration).toBe('0s'),
    );
  },
};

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

const onLegend = fn();
const onPoint = fn();

const interactiveTemplate = `<div style="max-width: 40rem">
  <el-chart label="Paid and overdue invoices, 2026" [data]="data" [series]="series"
    xKey="month" xLabel="Month" [valueFormat]="euro"
    (legendClick)="onLegend($event)" (pointClick)="onPoint($event)" />
</div>`;

export const LegendToggles: Story = {
  name: 'Legend switches series on and off',
  render: () => ({
    props: { data: invoices.slice(0, 6), series: paidAndOverdue, euro, onLegend, onPoint },
    moduleMetadata: { imports: [ElChart] },
    template: interactiveTemplate,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const top = () =>
      Array.from(canvasElement.querySelectorAll('.el-chart__y-label')).at(-1)?.textContent?.trim();
    await step('Each legend item is a pressed button', async () => {
      const paidButton = canvas.getByRole('button', { name: 'Paid' });
      await expect(paidButton).toHaveAttribute('aria-pressed', 'true');
      await expect(canvas.getByRole('button', { name: 'Overdue' })).toHaveAttribute('aria-pressed', 'true');
    });

    await step('Switching off Paid rescales the axis to Overdue', async () => {
      await expect(top()).toBe('8,000');
      await userEvent.click(canvas.getByRole('button', { name: 'Paid' }));
      await expect(canvas.getByRole('button', { name: 'Paid' })).toHaveAttribute('aria-pressed', 'false');
      await expect(onLegend).toHaveBeenLastCalledWith({ key: 'paid', hidden: true });
      await expect(top()).toBe('1,000');
      await expect(canvasElement.querySelectorAll('.el-chart__series')).toHaveLength(1);
      await expect(canvas.queryByRole('columnheader', { name: 'Paid' })).toBeNull();
    });

    await step('Pressing it again brings it back', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Paid' }));
      await expect(onLegend).toHaveBeenLastCalledWith({ key: 'paid', hidden: false });
      await expect(top()).toBe('8,000');
      await expect(canvasElement.querySelectorAll('.el-chart__series')).toHaveLength(2);
    });
  },
};

export const SeriesHover: Story = {
  name: 'Hovering a series dims the others',
  render: LegendToggles.render,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const groups = () => Array.from(canvasElement.querySelectorAll('.el-chart__series'));
    await userEvent.hover(canvas.getByRole('button', { name: 'Overdue' }));
    await expect(groups()[0]).toHaveClass('el-chart__series--dim');
    await expect(groups()[1]).not.toHaveClass('el-chart__series--dim');
    await userEvent.unhover(canvas.getByRole('button', { name: 'Overdue' }));
    await expect(groups()[0]).not.toHaveClass('el-chart__series--dim');

    // The keyboard path: focusing a legend button does the same.
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Paid' })).toHaveFocus();
    await expect(groups()[1]).toHaveClass('el-chart__series--dim');
  },
};

export const KeyboardSeriesAndEnter: Story = {
  name: 'Keyboard: series and Enter',
  render: LegendToggles.render,
  play: async ({ canvasElement, userEvent }) => {
    onPoint.mockClear();
    await tabToPlot(canvasElement, userEvent);
    await userEvent.keyboard('{ArrowRight}');
    await expect(liveText(canvasElement)).toBe('Feb: Paid €3,800, Overdue €910. 2 of 6');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    // Only the chosen series is announced, once per move.
    await expect(liveText(canvasElement)).toBe('Feb: Overdue €910. 2 of 6');
    const groups = canvasElement.querySelectorAll('.el-chart__series');
    await expect(groups[0]).toHaveClass('el-chart__series--dim');
    await userEvent.keyboard('{Enter}');
    await expect(onPoint).toHaveBeenLastCalledWith({ key: 'overdue', index: 1, x: 'Feb', value: 910 });
    await userEvent.keyboard('{Escape}');
    await expect(groups[0]).not.toHaveClass('el-chart__series--dim');
    await expect(canvasElement.querySelector('.el-chart-tooltip')).toBeNull();
  },
};

export const PointerClick: Story = {
  name: 'Clicking a bar',
  render: LegendToggles.render,
  play: async ({ canvasElement }) => {
    onPoint.mockClear();
    const plot = plotOf(canvasElement);
    const rect = plot.getBoundingClientRect();
    // The middle of March, low down: the Overdue bar is the closest.
    const x = rect.left + (2.5 / 6) * rect.width;
    const y = rect.bottom - 4;
    plot.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y }));
    plot.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y }));
    await expect(onPoint).toHaveBeenLastCalledWith({ key: 'overdue', index: 2, x: 'Mar', value: 420 });
  },
};

export const TouchTap: Story = {
  name: 'Touch: tap shows, tap elsewhere hides',
  render: LegendToggles.render,
  play: async ({ canvasElement }) => {
    const plot = plotOf(canvasElement);
    const rect = plot.getBoundingClientRect();
    const at = { bubbles: true, pointerType: 'touch', clientX: rect.left + rect.width * 0.1, clientY: rect.top + 20 };
    plot.dispatchEvent(new PointerEvent('pointerdown', at));
    plot.dispatchEvent(new PointerEvent('pointerleave', at));
    await waitFor(() =>
      expect(canvasElement.querySelector('.el-chart-tooltip')).toHaveTextContent('Jan'),
    );
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
    await waitFor(() => expect(canvasElement.querySelector('.el-chart-tooltip')).toBeNull());
  },
};

export const HiddenSeriesInput: Story = {
  name: 'Series hidden from the start',
  render: () => ({
    props: { data: signups, series: plans, hidden: ['free'] },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="New sign-ups per plan, 2026" [data]="data" [series]="series"
        xKey="month" xLabel="Month" stacked [hiddenSeries]="hidden" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('button', { name: 'Free' })).toHaveAttribute('aria-pressed', 'false');
    // Team and Business only: 210 + 74 = 284, so the axis ends at 300.
    const top = Array.from(canvasElement.querySelectorAll('.el-chart__y-label')).at(-1);
    await expect(top?.textContent?.trim()).toBe('300');
  },
};

const recurring: ElChartDatum[] = [
  { month: 'Jan', mrr: 32000 },
  { month: 'Feb', mrr: 41000 },
  { month: 'Mar', mrr: 38000 },
  { month: 'Apr', mrr: 47000 },
  { month: 'May', mrr: 52000 },
  { month: 'Jun', mrr: 44000 },
  { month: 'Jul', mrr: 58000 },
  { month: 'Aug', mrr: 63000 },
];

const mrrSeries: ElChartSeries[] = [{ key: 'mrr', label: 'Recurring revenue' }];

const mrrReferences: ElChartReference[] = [
  { kind: 'line', label: 'Target €60k', value: 60000, color: 'warning' },
  { kind: 'band', label: 'Expected range', from: 30000, to: 45000, color: 'success' },
  { kind: 'marker', label: 'v2.0 released', at: 'Apr' },
];

/** The SVG elements in drawing order, from first to last. */
function drawingOrder(canvasElement: HTMLElement): Element[] {
  return Array.from(canvasElement.querySelectorAll('.el-chart__svg > *'));
}

function referenceRows(canvasElement: HTMLElement): string[][] {
  return Array.from(
    canvasElement.querySelectorAll('.el-chart-table__table--references tbody tr'),
  ).map((row) => Array.from(row.children).map((cell) => cell.textContent?.trim() ?? ''));
}

function describedBy(canvasElement: HTMLElement): string {
  const ids = plotOf(canvasElement).getAttribute('aria-describedby')?.split(' ') ?? [];
  return ids
    .map((id) => canvasElement.ownerDocument.getElementById(id)?.textContent?.trim() ?? '')
    .join(' ');
}

export const References: Story = {
  name: 'References: target line, band and event',
  render: () => ({
    props: { data: recurring, series: mrrSeries, references: mrrReferences, euro },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 44rem">
      <el-chart label="Monthly recurring revenue, 2026" type="line" curve="monotone"
        [data]="data" [series]="series" xKey="month" xLabel="Month"
        [valueFormat]="euro" [references]="references" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const order = drawingOrder(canvasElement);
    const band = canvasElement.querySelector('.el-chart__reference-band');
    const series = canvasElement.querySelector('.el-chart__series');
    const lines = canvasElement.querySelectorAll('.el-chart__reference-line');
    // The band sits behind the series, the line and the marker in front.
    await expect(band).toHaveClass('el-chart__reference--success');
    await expect(order.indexOf(band as Element)).toBeLessThan(order.indexOf(series as Element));
    await expect(lines).toHaveLength(2);
    for (const line of Array.from(lines)) {
      await expect(order.indexOf(line)).toBeGreaterThan(order.indexOf(series as Element));
    }
    await expect(lines[0]).toHaveClass('el-chart__reference-line--dashed');
    await expect(lines[1]).toHaveClass('el-chart__reference-line--marker');
    await expect(lines[1]).not.toHaveClass('el-chart__reference-line--dashed');
    const labels = Array.from(canvasElement.querySelectorAll('.el-chart__reference-label'));
    await expect(labels.map((label) => label.textContent?.trim())).toEqual([
      'Target €60k',
      'Expected range',
      'v2.0 released',
    ]);
    await expect(labels[2]).toHaveClass('el-chart__reference-label--tag');
    // The line ends above the target, by its label's default place: the label moves rather than cover it.
    await waitFor(() => {
      const d = canvasElement.querySelector('.el-chart__line')?.getAttribute('d') ?? '';
      const [x, y] = (d.match(/(-?[\d.]+),(-?[\d.]+)$/) ?? []).slice(1).map(Number);
      const plotBox = plotOf(canvasElement).getBoundingClientRect();
      const box = labels[0].getBoundingClientRect();
      const px = plotBox.left + x;
      const py = plotBox.top + y;
      const covered = px > box.left && px < box.right && py > box.top && py < box.bottom;
      expect(covered).toBe(false);
    });
    // Every label stays inside the plot.
    const plot = plotOf(canvasElement).getBoundingClientRect();
    await waitFor(() => {
      for (const label of labels) {
        const box = label.getBoundingClientRect();
        expect(box.left).toBeGreaterThanOrEqual(plot.left - 1);
        expect(box.right).toBeLessThanOrEqual(plot.right + 1);
        expect(box.top).toBeGreaterThanOrEqual(plot.top - 1);
      }
    });
    await expect(referenceRows(canvasElement)).toEqual([
      ['Target €60k', 'Line', '€60,000'],
      ['Expected range', 'Band', '€30,000 to €45,000'],
      ['v2.0 released', 'Event', 'Apr'],
    ]);
    await expect(describedBy(canvasElement)).toContain(
      'References: Target €60k, line at €60,000; Expected range, band from €30,000 to €45,000; v2.0 released, event at Apr.',
    );
  },
};

const releaseDays: ElChartDatum[] = Array.from({ length: 30 }, (_, i) => ({
  day: new Date(2026, 2, i + 1),
  errors: 40 + Math.round(18 * Math.sin(i / 3)) + (i >= 12 && i <= 15 ? 60 : 0),
}));

export const ReferencesOnTimeAxis: Story = {
  name: 'References on a time axis',
  render: () => ({
    props: {
      data: releaseDays,
      series: [{ key: 'errors', label: 'Errors' }],
      references: [
        { kind: 'band', axis: 'x', label: 'Incident', from: new Date(2026, 2, 13), to: new Date(2026, 2, 16), color: 'error' },
        { kind: 'marker', label: 'Release 4.2', at: new Date(2026, 2, 13) },
        { kind: 'marker', label: 'Release 4.3', at: new Date(2026, 3, 20) },
        { kind: 'line', label: 'Alert at 100', value: 100, color: 'error', style: 'solid' },
      ] satisfies ElChartReference[],
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 44rem">
      <el-chart label="Errors per day, March 2026" type="area" [data]="data" [series]="series"
        xKey="day" xLabel="Day" xType="time" [references]="references" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    // 4.3 is after the last day: listed, not drawn.
    await expect(canvasElement.querySelectorAll('.el-chart__reference-label--tag')).toHaveLength(1);
    const band = canvasElement.querySelector('.el-chart__reference-band') as SVGRectElement;
    const marker = canvasElement.querySelector('.el-chart__reference-line--marker') as SVGLineElement;
    // The incident band starts at the release.
    await expect(Number(band.getAttribute('x'))).toBeCloseTo(Number(marker.getAttribute('x1')), 0);
    await expect(Number(band.getAttribute('width'))).toBeGreaterThan(0);
    const solid = canvasElement.querySelector('.el-chart__reference-line:not(.el-chart__reference-line--marker)');
    await expect(solid).not.toHaveClass('el-chart__reference-line--dashed');
    await expect(referenceRows(canvasElement)).toEqual([
      ['Incident', 'Band', 'Mar 13, 2026 to Mar 16, 2026'],
      ['Release 4.2', 'Event', 'Mar 13, 2026'],
      ['Release 4.3', 'Event', 'Apr 20, 2026'],
      ['Alert at 100', 'Line', '100'],
    ]);
  },
};

export const ReferenceWidensAxis: Story = {
  name: 'A target above the data widens the axis',
  render: () => ({
    props: {
      data: invoices,
      series: paid,
      euro,
      references: [{ kind: 'line', label: 'Goal', value: 9000 }] satisfies ElChartReference[],
      capped: [{ kind: 'line', label: 'Goal', value: 9000 }] satisfies ElChartReference[],
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem; display: grid; gap: 2rem">
      <el-chart id="open" label="Invoices paid per month" [data]="data" [series]="series"
        xKey="month" [valueFormat]="euro" [references]="references" />
      <el-chart id="capped" label="Invoices paid per month, axis to 8,000" [data]="data" [series]="series"
        xKey="month" [valueFormat]="euro" [yMax]="8000" [references]="capped" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const open = canvasElement.querySelector('#open') as HTMLElement;
    const capped = canvasElement.querySelector('#capped') as HTMLElement;
    const top = Array.from(open.querySelectorAll('.el-chart__y-label')).at(-1);
    // Paid peaks at 7,200; the goal at 9,000 takes the axis to 10K.
    await expect(top?.textContent?.trim()).toBe('10K');
    await expect(open.querySelectorAll('.el-chart__reference-line')).toHaveLength(1);
    // A set yMax wins: the goal is off the plot, but still in the table and the description.
    await expect(capped.querySelectorAll('.el-chart__reference-line')).toHaveLength(0);
    await expect(referenceRows(capped)).toEqual([['Goal', 'Line', '€9,000']]);
    await expect(describedBy(capped)).toContain('Goal, line at €9,000.');
  },
};

export const ReferencesHorizontal: Story = {
  name: 'References on horizontal bars',
  render: () => ({
    props: {
      data: [
        { region: 'Nordics', revenue: 42000 },
        { region: 'Benelux', revenue: 36500 },
        { region: 'Iberia', revenue: 21800 },
        { region: 'Central Europe', revenue: 18300 },
      ],
      series: [{ key: 'revenue', label: 'Revenue' }],
      euro,
      references: [
        { kind: 'line', label: 'Quota €30k', value: 30000, color: 'info' },
        { kind: 'band', axis: 'x', label: 'New regions', from: 'Iberia', to: 'Central Europe' },
      ] satisfies ElChartReference[],
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Revenue per region" orientation="horizontal" [height]="200"
        [data]="data" [series]="series" xKey="region" xLabel="Region"
        [valueFormat]="euro" [references]="references" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const line = canvasElement.querySelector('.el-chart__reference-line') as SVGLineElement;
    // The quota runs down the plot, across the values.
    await expect(line.getAttribute('x1')).toBe(line.getAttribute('x2'));
    const band = canvasElement.querySelector('.el-chart__reference-band') as SVGRectElement;
    await expect(band.getAttribute('x')).toBe('0');
    await expect(Number(band.getAttribute('y'))).toBeGreaterThan(0);
    await expect(referenceRows(canvasElement)).toEqual([
      ['Quota €30k', 'Line', '€30,000'],
      ['New regions', 'Band', 'Iberia to Central Europe'],
    ]);
  },
};

export const ReferencesRtlNarrow: Story = {
  name: 'References: right to left at 320 px',
  render: () => ({
    props: { data: recurring, series: mrrSeries, references: mrrReferences, euro },
    moduleMetadata: { imports: [ElChart] },
    template: `<div dir="rtl" style="width: 320px">
      <el-chart label="Monthly recurring revenue, 2026" type="line"
        [data]="data" [series]="series" xKey="month" xLabel="Month"
        [valueFormat]="euro" [references]="references" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const plot = plotOf(canvasElement).getBoundingClientRect();
    const labels = Array.from(canvasElement.querySelectorAll('.el-chart__reference-label'));
    await expect(labels).toHaveLength(3);
    // Once the plot is measured, every label is inside it.
    await waitFor(() => {
      for (const label of labels) {
        const box = label.getBoundingClientRect();
        expect(box.left).toBeGreaterThanOrEqual(plot.left - 1);
        expect(box.right).toBeLessThanOrEqual(plot.right + 1);
      }
    });
    // No two labels cover each other.
    const boxes = labels.map((label) => label.getBoundingClientRect());
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const [a, b] = [boxes[i], boxes[j]];
        const overlap = a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        await expect(overlap).toBe(false);
      }
    }
  },
};

/** Sample data: 90 days of active users from 1 January 2026. */
const activeDays: ElChartDatum[] = Array.from({ length: 90 }, (_, i) => ({
  day: new Date(2026, 0, 1 + i),
  users: Math.round(48 + 14 * Math.sin(i / 6) + 8 * Math.sin(i / 2.3) + i / 6),
}));

const usersSeries: ElChartSeries[] = [{ key: 'users', label: 'Active users' }];

const zoomPoint = fn();

function bodyRows(canvasElement: HTMLElement): number {
  return canvasElement.querySelectorAll('.el-chart-table__table:not(.el-chart-table__table--references) tbody tr').length;
}

export const ZoomButtonsAndKeys: Story = {
  name: 'Zoom: buttons, + and - keys, arrows pan',
  render: () => ({
    props: { data: activeDays, series: usersSeries, range: null as ElChartRange | null },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 44rem">
      <el-chart label="Active users per day" type="area" [data]="data" [series]="series"
        xKey="day" xLabel="Day" xType="time" zoom [(range)]="range" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const zoomIn = canvas.getByRole('button', { name: 'Zoom in' });
    const zoomOut = canvas.getByRole('button', { name: 'Zoom out' });
    const reset = canvas.getByRole('button', { name: 'Reset zoom' });
    await expect(zoomOut).toBeDisabled();
    await expect(reset).toBeDisabled();
    await expect(bodyRows(canvasElement)).toBe(90);
    await userEvent.click(zoomIn);
    // Half the rows, around the middle.
    await expect(bodyRows(canvasElement)).toBe(45);
    await expect(zoomOut).toBeEnabled();
    await expect(liveText(canvasElement)).toBe('Showing Jan 24, 2026 to Mar 9, 2026, 45 of 90');

    await tabToPlot(canvasElement, userEvent);
    await userEvent.keyboard('+');
    await expect(bodyRows(canvasElement)).toBe(23);
    await userEvent.keyboard('-');
    await expect(bodyRows(canvasElement)).toBe(46);
    // Home, then Left past the first row on screen, moves the view a day back.
    await userEvent.keyboard('{Home}');
    const first = () => canvasElement.querySelector('.el-chart-table__table tbody th')?.textContent?.trim();
    const before = first();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(first()).not.toBe(before);
    await expect(liveText(canvasElement)).toMatch(/^.+: Active users \d+\. \d+ of 90$/);

    await userEvent.click(reset);
    await expect(bodyRows(canvasElement)).toBe(90);
    await expect(reset).toBeDisabled();
  },
};

export const ZoomPointer: Story = {
  name: 'Zoom: drag to pan, Ctrl + wheel, double-click resets',
  render: () => ({
    props: {
      data: activeDays,
      series: usersSeries,
      range: { from: new Date(2026, 1, 1), to: new Date(2026, 1, 28) } as ElChartRange | null,
      onPoint: zoomPoint,
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 44rem">
      <el-chart label="Active users per day" type="line" [data]="data" [series]="series"
        xKey="day" xLabel="Day" xType="time" zoom [(range)]="range" (pointClick)="onPoint($event)" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    zoomPoint.mockClear();
    const plot = plotOf(canvasElement);
    const rect = plot.getBoundingClientRect();
    await expect(bodyRows(canvasElement)).toBe(28);
    const first = () => canvasElement.querySelector('.el-chart-table__table tbody th')?.textContent?.trim();
    await expect(first()).toBe('Feb 1, 2026');

    // Drag right by a quarter of the plot: the view moves about 7 days back.
    const y = rect.top + rect.height / 2;
    const start = rect.left + rect.width / 2;
    const at = (x: number) => ({ bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y });
    plot.dispatchEvent(new PointerEvent('pointerdown', at(start)));
    plot.dispatchEvent(new PointerEvent('pointermove', at(start + rect.width / 8)));
    plot.dispatchEvent(new PointerEvent('pointermove', at(start + rect.width / 4)));
    plot.dispatchEvent(new PointerEvent('pointerup', at(start + rect.width / 4)));
    plot.dispatchEvent(new MouseEvent('click', at(start + rect.width / 4)));
    await waitFor(() => expect(first()).toMatch(/^Jan 2[4-6], 2026$/));
    await expect(bodyRows(canvasElement)).toBe(28);
    // The click that ends a drag does not pick a point.
    await expect(zoomPoint).not.toHaveBeenCalled();

    // A plain wheel leaves the zoom alone; with Ctrl it zooms in.
    plot.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: -100, clientX: start, clientY: y }));
    await expect(bodyRows(canvasElement)).toBe(28);
    const ctrl = new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: -100, ctrlKey: true, clientX: start, clientY: y });
    plot.dispatchEvent(ctrl);
    await expect(ctrl.defaultPrevented).toBe(true);
    await waitFor(() => expect(bodyRows(canvasElement)).toBe(22));

    plot.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await waitFor(() => expect(bodyRows(canvasElement)).toBe(90));
  },
};

export const ZoomPinch: Story = {
  name: 'Zoom: pinch',
  render: () => ({
    props: { data: activeDays, series: usersSeries },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 44rem">
      <el-chart label="Active users per day" type="line" [data]="data" [series]="series"
        xKey="day" xLabel="Day" xType="time" zoom />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const plot = plotOf(canvasElement);
    const rect = plot.getBoundingClientRect();
    const y = rect.top + rect.height / 2;
    const mid = rect.left + rect.width / 2;
    const touch = (id: number, x: number) => ({ bubbles: true, pointerId: id, pointerType: 'touch', clientX: x, clientY: y });
    plot.dispatchEvent(new PointerEvent('pointerdown', touch(1, mid - 40)));
    plot.dispatchEvent(new PointerEvent('pointerdown', touch(2, mid + 40)));
    // The fingers move twice as far apart: half the days.
    plot.dispatchEvent(new PointerEvent('pointermove', touch(2, mid + 120)));
    plot.dispatchEvent(new PointerEvent('pointerup', touch(2, mid + 120)));
    plot.dispatchEvent(new PointerEvent('pointerup', touch(1, mid - 40)));
    await waitFor(() => expect(bodyRows(canvasElement)).toBe(45));
  },
};

export const RangeAndBrush: Story = {
  name: 'Range from a select, shared with a brush',
  render: () => ({
    props: {
      data: activeDays,
      series: usersSeries,
      range: null as ElChartRange | null,
      last: (days: number) => ({ from: new Date(2026, 2, 31 - days + 1), to: new Date(2026, 2, 31) }),
    },
    moduleMetadata: { imports: [ElChart, ElChartBrush] },
    template: `<div style="max-width: 44rem; display: grid; gap: 0.5rem">
      <div>
        <button type="button" (click)="range = last(7)">7 days</button>
        <button type="button" (click)="range = last(30)">30 days</button>
        <button type="button" (click)="range = null">90 days</button>
      </div>
      <el-chart label="Active users per day" type="area" [data]="data" [series]="series"
        xKey="day" xLabel="Day" xType="time" zoom [(range)]="range" />
      <el-chart-brush label="days shown" [data]="data" xKey="day" valueKey="users"
        xType="time" [(range)]="range" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const [startThumb, endThumb] = canvas.getAllByRole('slider');
    await expect(startThumb).toHaveAccessibleName('Start of days shown');
    await expect(startThumb).toHaveAttribute('aria-valuenow', '0');
    await expect(endThumb).toHaveAttribute('aria-valuetext', 'Mar 31, 2026');
    await userEvent.click(canvas.getByRole('button', { name: '7 days' }));
    await expect(bodyRows(canvasElement)).toBe(7);
    await expect(startThumb).toHaveAttribute('aria-valuetext', 'Mar 25, 2026');
    await expect(startThumb).toHaveAttribute('aria-valuenow', '83');

    // The thumbs are sliders: moving one changes the chart.
    startThumb.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(startThumb).toHaveAttribute('aria-valuetext', 'Mar 24, 2026');
    await expect(bodyRows(canvasElement)).toBe(8);
    await userEvent.keyboard('{Home}');
    await expect(bodyRows(canvasElement)).toBe(90);
    endThumb.focus();
    await userEvent.keyboard('{PageDown}');
    await expect(endThumb).toHaveAttribute('aria-valuenow', '80');
    await expect(bodyRows(canvasElement)).toBe(81);
    // The thumbs stop a day apart.
    await userEvent.keyboard('{Home}');
    await expect(endThumb).toHaveAttribute('aria-valuenow', '1');
    await expect(canvasElement.querySelector('.el-chart-brush__labels')?.textContent?.trim()).toBe(
      'Jan 1, 2026 – Jan 2, 2026',
    );
  },
};

export const BrushDrag: Story = {
  name: 'Brush: drag the window and a thumb',
  render: () => ({
    props: {
      data: activeDays,
      range: { from: new Date(2026, 0, 1), to: new Date(2026, 0, 30) } as ElChartRange | null,
    },
    moduleMetadata: { imports: [ElChartBrush] },
    template: `<div style="width: 36rem">
      <el-chart-brush label="days shown" [data]="data" xKey="day" valueKey="users"
        xType="time" [(range)]="range" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const [startThumb, endThumb] = canvas.getAllByRole('slider');
    const track = canvasElement.querySelector('.el-chart-brush__track') as HTMLElement;
    const win = canvasElement.querySelector('.el-chart-brush__window') as HTMLElement;
    const rect = track.getBoundingClientRect();
    const y = rect.top + rect.height / 2;
    const step = rect.width / 89;
    const at = (x: number) => ({ bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y });
    const winStart = win.getBoundingClientRect().left + 20;
    win.dispatchEvent(new PointerEvent('pointerdown', at(winStart)));
    track.dispatchEvent(new PointerEvent('pointermove', at(winStart + step * 10)));
    track.dispatchEvent(new PointerEvent('pointerup', at(winStart + step * 10)));
    await waitFor(() => expect(startThumb).toHaveAttribute('aria-valuenow', '10'));
    await expect(endThumb).toHaveAttribute('aria-valuenow', '39');

    const thumbX = endThumb.getBoundingClientRect().left + endThumb.getBoundingClientRect().width / 2;
    endThumb.dispatchEvent(new PointerEvent('pointerdown', at(thumbX)));
    track.dispatchEvent(new PointerEvent('pointermove', at(rect.left + step * 60)));
    track.dispatchEvent(new PointerEvent('pointerup', at(rect.left + step * 60)));
    await waitFor(() => expect(endThumb).toHaveAttribute('aria-valuenow', '60'));
    await expect(startThumb).toHaveAttribute('aria-valuenow', '10');
  },
};

export const ZoomReducedMotion: Story = {
  name: 'Zoom: reduced motion',
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  render: ZoomButtonsAndKeys.render,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const path = () => canvasElement.querySelector('.el-chart__line')?.getAttribute('d');
    const before = path();
    await userEvent.click(canvas.getByRole('button', { name: 'Zoom in' }));
    // The new view is drawn at once: no transition on the paths.
    await expect(path()).not.toBe(before);
    const line = canvasElement.querySelector('.el-chart__line') as Element;
    await expect(getComputedStyle(line).transitionDuration).toBe('0s');
  },
};

const signupMonths: ElChartDatum[] = [
  { month: 'Jan', signups: 18 },
  { month: 'Feb', signups: 24 },
  { month: 'Mar', signups: 21 },
  { month: 'Apr', signups: 27 },
  { month: 'May', signups: 30 },
  { month: 'Jun', signups: 34 },
];

const signupSeries: ElChartSeries[] = [{ key: 'signups', label: 'Signups' }];

export const EnterAnimation: Story = {
  name: 'Enter: bars grow once, on first view',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'never' })] })],
  render: () => ({
    props: { data: signupMonths, series: signupSeries },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 36rem">
      <el-chart label="Signups per month, 2026" [data]="data" [series]="series" xKey="month" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-chart') as HTMLElement;
    const bar = () => canvasElement.querySelector('.el-chart__bar') as Element;
    await waitFor(() => expect(host).toHaveClass('el-chart--entering'));
    await expect(getComputedStyle(bar()).animationName).toMatch(/el-chart-grow$/);
    // Bars grow from the baseline of their axis.
    const series = canvasElement.querySelector('.el-chart__series') as SVGGElement;
    await expect(series.style.getPropertyValue('--el-chart-base')).toMatch(/px$/);
    await waitFor(() => expect(host).not.toHaveClass('el-chart--entering'), { timeout: 3000 });
    await expect(getComputedStyle(bar()).animationName).toBe('none');
    await expect(host).not.toHaveClass('el-chart--pending');
  },
};

export const EnterLine: Story = {
  name: 'Enter: lines draw, dots fade in after',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'never' })] })],
  render: () => ({
    props: { data: signupMonths, series: signupSeries },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 36rem">
      <el-chart label="Signups per month, 2026" type="line" dots="all" [data]="data"
        [series]="series" xKey="month" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-chart') as HTMLElement;
    await waitFor(() => expect(host).toHaveClass('el-chart--entering'));
    const line = canvasElement.querySelector('.el-chart__line') as Element;
    await expect(line.getAttribute('pathLength')).toBe('1');
    await expect(getComputedStyle(line).animationName).toMatch(/el-chart-draw$/);
    const dot = canvasElement.querySelector('.el-chart__dot') as Element;
    await expect(getComputedStyle(dot).animationName).toMatch(/el-chart-fade$/);
    await waitFor(() => expect(host).not.toHaveClass('el-chart--entering'), { timeout: 3000 });
  },
};

export const EnterReducedMotion: Story = {
  name: 'Enter: reduced motion draws the end state',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] })],
  render: EnterAnimation.render,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-chart') as HTMLElement;
    const series = canvasElement.querySelector('.el-chart__series') as Element;
    await expect(host).not.toHaveClass('el-chart--pending');
    await expect(host).not.toHaveClass('el-chart--entering');
    await expect(getComputedStyle(series).opacity).toBe('1');
    await expect(getComputedStyle(canvasElement.querySelector('.el-chart__bar') as Element).animationName).toBe('none');
  },
};

export const EnterOff: Story = {
  name: 'Enter: animate off',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'never' })] })],
  render: () => ({
    props: { data: signupMonths, series: signupSeries },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 36rem">
      <el-chart label="Signups per month, 2026" [animate]="false" [data]="data" [series]="series" xKey="month" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-chart') as HTMLElement;
    await new Promise((done) => setTimeout(done, 200));
    await expect(host).not.toHaveClass('el-chart--pending');
    await expect(host).not.toHaveClass('el-chart--entering');
  },
};

export const TooltipIndicators: Story = {
  name: 'Tooltip: dot, line, dashed, no label, custom template',
  render: () => ({
    props: { data: signupMonths, series: signupSeries },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 36rem; display: grid; gap: 1.5rem">
      <el-chart id="dot" label="Signups, dot" [data]="data" [series]="series" xKey="month" tooltipIndicator="dot" />
      <el-chart id="line" label="Signups, line" [data]="data" [series]="series" xKey="month" tooltipIndicator="line" />
      <el-chart id="dashed" label="Signups, dashed" [data]="data" [series]="series" xKey="month" tooltipIndicator="dashed" tooltipHideLabel />
      <el-chart id="plain" label="Signups, no indicator" [data]="data" [series]="series" xKey="month" tooltipHideIndicator />
      <el-chart id="custom" label="Signups, custom" [data]="data" [series]="series" xKey="month" [tooltipTemplate]="card" />
      <ng-template #card let-rows let-heading="heading" let-index="index">
        <strong class="story-card">{{ rows[0].value }} signups in {{ heading }}</strong>
        <span class="story-index">Row {{ index }}</span>
      </ng-template>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const open = async (id: string) => {
      const plot = canvasElement.querySelector(`#${id} .el-chart__plot`) as HTMLElement;
      pointAt(plot, 5, 6);
      await waitFor(() => expect(canvasElement.querySelector(`#${id} .el-chart-tooltip`)).not.toBeNull());
      return canvasElement.querySelector(`#${id} .el-chart-tooltip`) as HTMLElement;
    };
    await expect((await open('dot')).querySelector('.el-chart-tooltip__swatch')).toHaveClass('el-chart-tooltip__swatch--dot');
    await expect((await open('line')).querySelector('.el-chart-tooltip__swatch')).toHaveClass('el-chart-tooltip__swatch--line');
    const dashed = await open('dashed');
    await expect(dashed.querySelector('.el-chart-tooltip__swatch')).toHaveClass('el-chart-tooltip__swatch--dashed');
    await expect(dashed.querySelector('.el-chart-tooltip__heading')).toBeNull();
    const plain = await open('plain');
    await expect(plain.querySelector('.el-chart-tooltip__swatch')).toBeNull();
    await expect(plain.querySelector('.el-chart-tooltip__heading')).toHaveTextContent('Jun');
    const custom = await open('custom');
    await expect(custom.querySelector('.story-card')).toHaveTextContent('34 signups in Jun');
    await expect(custom.querySelector('.story-index')).toHaveTextContent('Row 5');
    await expect(custom.querySelector('.el-chart-tooltip__rows')).toBeNull();
  },
};

const ordersBefore: ElChartDatum[] = [
  { quarter: 'Q1', orders: 20 },
  { quarter: 'Q2', orders: 30 },
  { quarter: 'Q3', orders: 25 },
];
const ordersAfter: ElChartDatum[] = [
  { quarter: 'Q1', orders: 80 },
  { quarter: 'Q2', orders: 45 },
  { quarter: 'Q3', orders: 60 },
];
const orderSeries: ElChartSeries[] = [{ key: 'orders', label: 'Orders' }];

/** Height of the first series' bars path: with yMax fixed, the tallest bar. */
const barHeight = (root: Element, id: string) =>
  (root.querySelector(`#${id} .el-chart__bar`) as SVGGraphicsElement).getBBox().height;

const frames = (n: number) =>
  new Promise<void>((done) => {
    const next = (left: number) => (left ? requestAnimationFrame(() => next(left - 1)) : done());
    next(n);
  });

const updateRender = () => ({
  props: { before: ordersBefore, after: ordersAfter, series: orderSeries, flip: false },
  moduleMetadata: { imports: [ElChart] },
  template: `<div style="max-width: 32rem; display: grid; gap: 1rem">
    <button type="button" (click)="flip = !flip">Change data</button>
    <el-chart id="moving" label="Orders per quarter" [data]="flip ? after : before" [series]="series"
      xKey="quarter" [yMax]="100" [legend]="false" />
    <el-chart id="still" label="Orders per quarter, drawn at once" [animate]="false"
      [data]="flip ? after : before" [series]="series" xKey="quarter" [yMax]="100" [legend]="false" />
  </div>`,
});

const enteredChart = async (root: HTMLElement) => {
  const host = root.querySelector('#moving') as HTMLElement;
  await waitFor(() => expect(host).not.toHaveClass('el-chart--pending'));
  await waitFor(() => expect(host).not.toHaveClass('el-chart--entering'), { timeout: 3000 });
  return host;
};

export const UpdateMoves: Story = {
  name: 'Update: bars move from the old values to the new',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'never' })] })],
  render: updateRender,
  play: async ({ canvasElement, userEvent }) => {
    await enteredChart(canvasElement);
    const before = barHeight(canvasElement, 'still');
    await expect(barHeight(canvasElement, 'moving')).toBeCloseTo(before, 0);
    await userEvent.click(canvasElement.querySelector('button') as HTMLElement);
    const after = barHeight(canvasElement, 'still');
    await expect(after).toBeGreaterThan(before * 2);
    // The table has the new values at once.
    const cells = Array.from(canvasElement.querySelectorAll('#moving td')).map((td) => td.textContent?.trim());
    await expect(cells).toContain('80');
    await frames(6);
    const mid = barHeight(canvasElement, 'moving');
    await expect(mid).toBeGreaterThan(before + 1);
    await expect(mid).toBeLessThan(after - 1);
    await waitFor(() => expect(barHeight(canvasElement, 'moving')).toBeCloseTo(after, 0), { timeout: 3000 });
  },
};

export const UpdateMidway: Story = {
  name: 'Update: a change mid-way starts from where the bars are',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'never' })] })],
  render: updateRender,
  play: async ({ canvasElement, userEvent }) => {
    await enteredChart(canvasElement);
    const button = canvasElement.querySelector('button') as HTMLElement;
    const low = barHeight(canvasElement, 'still');
    await userEvent.click(button);
    const high = barHeight(canvasElement, 'still');
    await frames(8);
    const mid = barHeight(canvasElement, 'moving');
    await expect(mid).toBeGreaterThan(low + 1);
    await userEvent.click(button);
    await frames(1);
    // Back towards the old values, from where the bar was: no jump to either end.
    const next = barHeight(canvasElement, 'moving');
    await expect(Math.abs(next - mid)).toBeLessThan((high - low) * 0.25);
    await waitFor(() => expect(barHeight(canvasElement, 'moving')).toBeCloseTo(low, 0), { timeout: 3000 });
  },
};

export const UpdateReducedMotion: Story = {
  name: 'Update: reduced motion draws the new values at once',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] })],
  render: updateRender,
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.click(canvasElement.querySelector('button') as HTMLElement);
    await frames(1);
    await expect(barHeight(canvasElement, 'moving')).toBeCloseTo(barHeight(canvasElement, 'still'), 0);
  },
};

const channels: ElChartDatum[] = [
  { month: 'Jan', web: 4200, app: 2600, partners: 900, retail: 1500, phone: 420, events: 180 },
  { month: 'Feb', web: 3900, app: 2800, partners: 1100, retail: 1400, phone: 380, events: 240 },
  { month: 'Mar', web: 4700, app: 3100, partners: 1000, retail: 1650, phone: 360, events: 610 },
  { month: 'Apr', web: 5100, app: 3300, partners: 1250, retail: 1500, phone: 340, events: 220 },
  { month: 'May', web: 5600, app: 3600, partners: 1300, retail: 1720, phone: 310, events: 260 },
  { month: 'Jun', web: 6000, app: 3900, partners: 1420, retail: 1810, phone: 300, events: 700 },
];
const channelSeries: ElChartSeries[] = [
  { key: 'web', label: 'Web' },
  { key: 'app', label: 'App' },
  { key: 'partners', label: 'Partners' },
  { key: 'retail', label: 'Retail' },
  { key: 'phone', label: 'Phone' },
  { key: 'events', label: 'Events' },
];

const legendTemplate = (attrs: string, width = '44rem', dir = 'ltr') => `<div dir="${dir}" style="max-width: ${width}">
  <el-chart label="Orders per channel, January to June" [data]="data" [series]="series"
    xKey="month" xLabel="Month" type="line" [valueFormat]="euro" [animate]="false"
    [(hiddenSeries)]="hidden" ${attrs} />
  <p data-testid="hidden">{{ hidden.join(',') || 'none' }}</p>
</div>`;

const legendRender = (attrs: string, width?: string, dir?: string) => () => ({
  props: { data: channels, series: channelSeries.slice(0, 3), euro, hidden: [] as string[] },
  moduleMetadata: { imports: [ElChart] },
  template: legendTemplate(attrs, width, dir),
});

const legendItem = (canvasElement: HTMLElement, name: string) =>
  Array.from(canvasElement.querySelectorAll<HTMLElement>('.el-chart-legend__toggle')).find(
    (b) => b.querySelector('.el-chart-legend__label')?.textContent?.trim() === name,
  ) as HTMLElement;

export const LegendRightWithValues: Story = {
  name: 'Legend: on the right, with live values and a total',
  render: legendRender('legendPosition="right" legendValues legendTotal="Total"'),
  play: async ({ canvasElement, step }) => {
    const legend = canvasElement.querySelector('.el-chart__legend') as HTMLElement;
    const plot = plotOf(canvasElement);
    await step('The legend sits beside the plot, not over it', async () => {
      const l = legend.getBoundingClientRect();
      const p = plot.getBoundingClientRect();
      await expect(l.left).toBeGreaterThanOrEqual(p.right);
      await expect(legend).toHaveClass('el-chart-legend--column');
    });
    await step('At rest each item shows the last value, and the total adds them up', async () => {
      await expect(legendItem(canvasElement, 'Web')).toHaveTextContent('€6,000');
      await expect(legendItem(canvasElement, 'App')).toHaveTextContent('€3,900');
      await expect(legend.querySelector('.el-chart-legend__total')).toHaveTextContent('Total€11,320');
    });
    await step('Under the crosshair the values follow the pointer, without a live region', async () => {
      pointAt(plot, 1, 6);
      await waitFor(() => expect(legendItem(canvasElement, 'Web')).toHaveTextContent('€3,900'));
      await expect(legend.querySelector('.el-chart-legend__total')).toHaveTextContent('€7,800');
      await expect(legend.querySelector('[aria-live]')).toBeNull();
      plot.dispatchEvent(new PointerEvent('pointerleave'));
      await waitFor(() => expect(legendItem(canvasElement, 'Web')).toHaveTextContent('€6,000'));
    });
  },
};

export const LegendIsolate: Story = {
  name: 'Legend: Alt+click, double-click and Alt+Enter show one series',
  render: legendRender('legendValues'),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const hidden = () => canvas.getByTestId('hidden').textContent?.trim();
    await step('Alt+click shows only that series and offers Show all', async () => {
      await userEvent.keyboard('{Alt>}');
      await userEvent.click(legendItem(canvasElement, 'App'));
      await userEvent.keyboard('{/Alt}');
      await expect(hidden()).toBe('web,partners');
      await expect(canvasElement.querySelectorAll('.el-chart__series')).toHaveLength(1);
      await expect(legendItem(canvasElement, 'App')).toHaveAttribute('aria-pressed', 'true');
      await expect(legendItem(canvasElement, 'Web')).toHaveAttribute('aria-pressed', 'false');
      await expect(canvas.queryByRole('columnheader', { name: 'Web' })).toBeNull();
    });
    await step('Show all brings every series back and moves focus to the first item', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Show all' }));
      await expect(hidden()).toBe('none');
      await expect(canvas.queryByRole('button', { name: 'Show all' })).toBeNull();
      await waitFor(() => expect(legendItem(canvasElement, 'Web')).toHaveFocus());
    });
    await step('Alt+Enter on a focused item does the same from the keyboard', async () => {
      legendItem(canvasElement, 'Partners').focus();
      await userEvent.keyboard('{Alt>}{Enter}{/Alt}');
      await expect(hidden()).toBe('web,app');
      // Again on the only series shown: every series comes back.
      await userEvent.keyboard('{Alt>}{Enter}{/Alt}');
      await expect(hidden()).toBe('none');
    });
    await step('A double-click shows only that series', async () => {
      await userEvent.dblClick(legendItem(canvasElement, 'Web'));
      await expect(hidden()).toBe('app,partners');
    });
  },
};

export const LegendMore: Story = {
  name: 'Legend: past legendMax, the rest go behind + N more',
  render: () => ({
    props: { data: channels, series: channelSeries, euro, hidden: [] as string[] },
    moduleMetadata: { imports: [ElChart] },
    template: legendTemplate('legendMax="3" legendValues'),
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const more = canvas.getByRole('button', { name: '+ 3 more' });
    await step('Three items, then a + 3 more button', async () => {
      await expect(canvasElement.querySelectorAll('.el-chart-legend__list > li')).toHaveLength(4);
      await expect(more).toHaveAttribute('aria-expanded', 'false');
    });
    await step('It opens a popover with the other toggles, focus inside', async () => {
      await userEvent.click(more);
      await expect(more).toHaveAttribute('aria-expanded', 'true');
      const panel = canvas.getByRole('group', { name: 'Legend, more' });
      await waitFor(() => expect(legendItem(canvasElement, 'Retail')).toHaveFocus());
      await expect(panel).toHaveTextContent('Phone');
      await userEvent.click(legendItem(canvasElement, 'Events'));
      await expect(canvas.getByTestId('hidden')).toHaveTextContent('events');
      await expect(more).toHaveAccessibleName('+ 3 more (1 off)');
      // The pointer still rests on the item it switched off: nothing is dimmed.
      await expect(canvasElement.querySelector('.el-chart__series--dim')).toBeNull();
    });
    await step('Escape closes it and returns focus to the button', async () => {
      legendItem(canvasElement, 'Retail').focus();
      await userEvent.keyboard('{Escape}');
      await expect(canvas.queryByRole('group', { name: 'Legend, more' })).toBeNull();
      await expect(more).toHaveFocus();
    });
    await step('A click outside closes it too', async () => {
      await userEvent.click(more);
      await expect(canvas.getByRole('group', { name: 'Legend, more' })).toBeTruthy();
      await userEvent.click(canvas.getByTestId('hidden'));
      await expect(canvas.queryByRole('group', { name: 'Legend, more' })).toBeNull();
    });
  },
};

export const LegendBottom: Story = {
  name: 'Legend: below the plot',
  render: legendRender('legendPosition="bottom"'),
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector('.el-chart__legend') as HTMLElement;
    await expect(legend.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      plotOf(canvasElement).getBoundingClientRect().bottom,
    );
  },
};

export const LegendNone: Story = {
  name: 'Legend: none',
  render: legendRender('legendPosition="none"'),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.el-chart__legend')).toBeNull();
  },
};

export const LegendRightNarrow: Story = {
  name: 'Legend: on the right moves under the plot at 320 px',
  render: legendRender('legendPosition="right" legendValues', '320px'),
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector('.el-chart__legend') as HTMLElement;
    await expect(legend.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      plotOf(canvasElement).getBoundingClientRect().bottom,
    );
  },
};

export const LegendRightToLeft: Story = {
  name: 'Legend: on the right sits at the inline end right to left',
  render: legendRender('legendPosition="right" legendValues', '44rem', 'rtl'),
  play: async ({ canvasElement }) => {
    const legend = canvasElement.querySelector('.el-chart__legend') as HTMLElement;
    await expect(legend.getBoundingClientRect().right).toBeLessThanOrEqual(
      plotOf(canvasElement).getBoundingClientRect().left,
    );
  },
};

export const LegendCustomTemplate: Story = {
  name: 'Legend: custom items with legendTemplate',
  render: () => ({
    props: { data: channels, series: channelSeries.slice(0, 3), euro, hidden: [] as string[] },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 44rem">
      <ng-template #item let-item let-i="index">
        <span class="custom-item" [style.color]="item.color" aria-hidden="true">●</span>
        <span>{{ i + 1 }}. {{ item.label }}</span>
        @if (!item.hidden) { <strong>{{ item.value }}</strong> }
      </ng-template>
      <el-chart label="Orders per channel, January to June" [data]="data" [series]="series"
        xKey="month" xLabel="Month" type="line" [valueFormat]="euro" [animate]="false"
        legendValues [legendTemplate]="item" [(hiddenSeries)]="hidden" />
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const web = canvas.getByRole('button', { name: '1. Web €6,000' });
    await expect(web).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(web);
    await expect(canvas.getByRole('button', { name: '1. Web' })).toHaveAttribute('aria-pressed', 'false');
  },
};

const onSelection = fn();

const selectionRender = (mode: 'single' | 'multiple', type: 'bar' | 'line' = 'bar') => () => ({
  props: { data: invoices.slice(0, 6), series: paidAndOverdue, euro, selected: [] as string[], onSelection, mode, type },
  moduleMetadata: { imports: [ElChart] },
  template: `<div style="max-width: 40rem">
    <el-chart label="Paid and overdue invoices, January to June" [data]="data" [series]="series"
      xKey="month" xLabel="Month" [type]="type" [valueFormat]="euro" [animate]="false"
      [selectable]="mode" [(selected)]="selected" (selectionChange)="onSelection($event)" />
    <p data-testid="selected">{{ selected.join(',') || 'none' }}</p>
  </div>`,
});

/** Moves the pointer to row `index` of `count` and clicks there. */
function clickBar(plot: HTMLElement, index: number, count: number): void {
  pointAt(plot, index, count);
  plot.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

export const SelectSingle: Story = {
  name: 'Selection: single',
  render: selectionRender('single'),
  play: async ({ canvas, canvasElement, step }) => {
    const plot = plotOf(canvasElement);
    const selected = () => canvas.getByTestId('selected').textContent?.trim();
    await step('A click selects the point, outlines it and dims the rest', async () => {
      clickBar(plot, 2, 6);
      await waitFor(() => expect(selected()).not.toBe('none'));
      await expect(selected()).toMatch(/^(paid|overdue):2$/);
      await expect(canvasElement.querySelector('.el-chart__bar--selected')).not.toBeNull();
      await expect(canvasElement.querySelectorAll('.el-chart__bar--dim')).toHaveLength(2);
      await expect(onSelection).toHaveBeenLastCalledWith(
        expect.objectContaining({ keys: [selected()], points: [expect.objectContaining({ index: 2, x: 'Mar' })] }),
      );
      await expect(liveText(canvasElement)).toMatch(/^Mar, (Paid|Overdue): selected\. 1 selected$/);
    });
    await step('Another click moves the selection; the same one again clears it', async () => {
      clickBar(plot, 4, 6);
      await waitFor(() => expect(selected()).toMatch(/:4$/));
      clickBar(plot, 4, 6);
      await waitFor(() => expect(selected()).toBe('none'));
      await expect(canvasElement.querySelector('.el-chart__bar--selected')).toBeNull();
      await expect(liveText(canvasElement)).toMatch(/not selected\. 0 selected$/);
    });
  },
};

export const SelectMultipleKeyboard: Story = {
  name: 'Selection: multiple with Space, Shift and Ctrl',
  render: selectionRender('multiple'),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const selected = () => canvas.getByTestId('selected').textContent?.trim();
    await tabToPlot(canvasElement, userEvent);
    await step('Space selects the focused point and announces the count', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard(' ');
      await expect(selected()).toBe('paid:0');
      await expect(liveText(canvasElement)).toBe('Jan, Paid: selected. 1 selected');
    });
    await step('Space on another point adds it', async () => {
      await userEvent.keyboard('{ArrowRight}{ArrowRight} ');
      await expect(selected()).toBe('paid:0,paid:2');
      await expect(liveText(canvasElement)).toBe('Mar, Paid: selected. 2 selected');
    });
    await step('Shift+Space selects the range from the last point', async () => {
      await userEvent.keyboard('{ArrowRight}{ArrowRight}{Shift>} {/Shift}');
      await expect(selected()).toBe('paid:2,paid:3,paid:4');
      await expect(liveText(canvasElement)).toBe('May, Paid: selected. 3 selected');
    });
    await step('Ctrl+click adds a point of the other series', async () => {
      const plot = plotOf(canvasElement);
      // Overdue bars are low: aim near the bottom of the plot so the closest series is Overdue.
      const rect = plot.getBoundingClientRect();
      const x = rect.left + (0.5 / 6) * rect.width;
      plot.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: x, clientY: rect.bottom - 4 }));
      plot.dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true, clientX: x, clientY: rect.bottom - 4 }));
      await waitFor(() => expect(selected()).toBe('paid:2,paid:3,paid:4,overdue:0'));
    });
    await step('Enter still emits pointClick without changing the selection', async () => {
      plotOf(canvasElement).focus();
      await userEvent.keyboard('{Enter}');
      await expect(selected()).toBe('paid:2,paid:3,paid:4,overdue:0');
    });
  },
};

export const SelectLine: Story = {
  name: 'Selection: points on a line get a ring',
  render: selectionRender('multiple', 'line'),
  play: async ({ canvasElement, userEvent }) => {
    await tabToPlot(canvasElement, userEvent);
    await userEvent.keyboard('{ArrowDown}{ArrowRight} ');
    await expect(canvasElement.querySelectorAll('.el-chart__dot--selected')).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('.el-chart__series--unselected')).toHaveLength(2);
    await expect(plotOf(canvasElement).getAttribute('aria-describedby') ?? '').toContain('el-chart-hint');
    const hint = canvasElement.querySelector('[id^="el-chart-hint"]');
    await expect(hint).toHaveTextContent('Space selects it.');
  },
};

export const SelectNone: Story = {
  name: 'Selection: off by default, Space emits pointClick',
  render: LegendToggles.render,
  play: async ({ canvasElement, userEvent }) => {
    onPoint.mockClear();
    await tabToPlot(canvasElement, userEvent);
    await userEvent.keyboard(' ');
    await expect(onPoint).toHaveBeenCalledTimes(1);
    await expect(canvasElement.querySelector('.el-chart__bar--selected')).toBeNull();
  },
};

const onReference = fn();

export const DraggableTarget: Story = {
  name: 'References: a draggable target line',
  render: () => ({
    props: {
      data: invoices.slice(0, 6),
      series: paid,
      euro,
      onReference,
      onPoint,
      references: [
        { kind: 'line', label: 'Monthly target', value: 5000, draggable: true, min: 0, max: 8000, step: 100, style: 'solid' },
      ] as ElChartReference[],
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Invoices paid, January to June" [data]="data" [series]="series" xKey="month"
        xLabel="Month" [valueFormat]="euro" [animate]="false" [references]="references" showTable
        (referenceValueChange)="onReference($event)" (pointClick)="onPoint($event)" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const slider = canvas.getByRole('slider', { name: 'Monthly target' });
    await step('The line has a slider with its value, min and max', async () => {
      await expect(slider).toHaveAttribute('aria-valuenow', '5000');
      await expect(slider).toHaveAttribute('aria-valuemin', '0');
      await expect(slider).toHaveAttribute('aria-valuemax', '8000');
      await expect(slider).toHaveAttribute('aria-valuetext', '€5,000');
      await expect(slider).toHaveTextContent('Monthly target €5,000');
      // The label sits on the handle instead of beside the line.
      await expect(canvasElement.querySelector('.el-chart__reference-label')).toBeNull();
      await expect(slider.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    });
    await step('Arrow keys move it by a step, Shift by ten', async () => {
      slider.focus();
      await userEvent.keyboard('{ArrowUp}');
      await expect(slider).toHaveAttribute('aria-valuenow', '5100');
      await expect(onReference).toHaveBeenLastCalledWith(
        expect.objectContaining({ index: 0, value: 5100, reference: expect.objectContaining({ value: 5100 }) }),
      );
      await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
      await expect(slider).toHaveAttribute('aria-valuenow', '4100');
      await expect(canvas.getByRole('cell', { name: '€4,100' })).toBeTruthy();
      // The plot's own keys did not run: no point was announced.
      await expect(liveText(canvasElement)).toBe('');
    });
    await step('Home and End go to min and max', async () => {
      await userEvent.keyboard('{End}');
      await expect(slider).toHaveAttribute('aria-valuenow', '8000');
      await userEvent.keyboard('{Home}');
      await expect(slider).toHaveAttribute('aria-valuenow', '0');
    });
    await step('Dragging the handle moves the line, and does not click a bar', async () => {
      onPoint.mockClear();
      const plot = plotOf(canvasElement);
      const rect = plot.getBoundingClientRect();
      const box = slider.getBoundingClientRect();
      const x = box.left + box.width / 2;
      slider.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7, clientX: x, clientY: box.top + box.height / 2 }));
      slider.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 7, clientX: x, clientY: rect.top + rect.height / 2 }));
      slider.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7, clientX: x, clientY: rect.top + rect.height / 2 }));
      slider.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      // Half way up an axis from 0 to 8,000.
      await waitFor(() => expect(Number(slider.getAttribute('aria-valuenow'))).toBeCloseTo(4000, -3));
      await expect(onPoint).not.toHaveBeenCalled();
    });
  },
};

export const DraggableHorizontal: Story = {
  name: 'References: a draggable line on horizontal bars',
  render: () => ({
    props: {
      data: regions,
      series: revenue,
      euroShort,
      references: [{ kind: 'line', label: 'Break-even', value: 30000, draggable: true, step: 1000 }] as ElChartReference[],
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem">
      <el-chart label="Revenue per region" [data]="data" [series]="series" xKey="region" orientation="horizontal"
        [valueFormat]="euroShort" [animate]="false" [references]="references" />
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider', { name: 'Break-even' });
    await expect(slider).toHaveAttribute('aria-orientation', 'horizontal');
    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(slider).toHaveAttribute('aria-valuenow', '31000');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(slider).toHaveAttribute('aria-valuenow', '29000');
  },
};

// Drill-down: sample revenue per region, then per city in that region.
const drillRegions: ElChartDatum[] = [
  { name: 'North', revenue: 42000 },
  { name: 'South', revenue: 36500 },
  { name: 'East', revenue: 28900 },
  { name: 'West', revenue: 31200 },
];
const drillCities: Record<string, ElChartDatum[]> = {
  North: [
    { name: 'Leeds', revenue: 16400 },
    { name: 'York', revenue: 9800 },
    { name: 'Hull', revenue: 15800 },
  ],
  South: [
    { name: 'Brighton', revenue: 14100 },
    { name: 'Dover', revenue: 22400 },
  ],
  East: [
    { name: 'Norwich', revenue: 12000 },
    { name: 'Ipswich', revenue: 10200 },
    { name: 'Colchester', revenue: 6700 },
  ],
  West: [
    { name: 'Bristol', revenue: 19900 },
    { name: 'Bath', revenue: 11300 },
  ],
};
const onDrill = fn();

const drillRender = (dir = 'ltr') => () => ({
  props: {
    regions: drillRegions,
    cities: drillCities,
    series: revenue,
    euroShort,
    path: [] as ElChartDrillLevel[],
    onDrill,
    dir,
  },
  moduleMetadata: { imports: [ElChart, ElChartDrill] },
  template: `<div [attr.dir]="dir" style="max-width: 40rem">
    <el-chart-drill rootLabel="All regions" [(path)]="path">
      <el-chart
        [label]="path.length ? 'Revenue in ' + path[0].label + ' by city' : 'Revenue by region'"
        [data]="path.length ? cities[path[0].label] : regions"
        [series]="series" xKey="name" [valueFormat]="euroShort" [animate]="false"
        [drillable]="path.length === 0" (drillDown)="onDrill($event)" />
    </el-chart-drill>
    <p data-testid="path">{{ path.length ? path[0].label + ':' + path[0].index : 'top' }}</p>
  </div>`,
});

/** The polite live region of the drill wrapper, not the chart's own. */
function drillLive(canvasElement: HTMLElement): string {
  return canvasElement.querySelector('.el-chart-drill__sr-only')?.textContent?.trim() ?? '';
}

export const DrillDown: Story = {
  name: 'Drill down: click a region, back with the breadcrumb',
  render: drillRender(),
  play: async ({ canvas, canvasElement, step }) => {
    onDrill.mockClear();
    const path = () => canvas.getByTestId('path').textContent?.trim();
    await step('At the top, the breadcrumb is one crumb and the hint says Enter opens', async () => {
      await expect(canvas.getByRole('navigation', { name: 'Chart level' })).toBeInTheDocument();
      await expect(canvas.queryAllByRole('button', { name: 'All regions' })).toHaveLength(0);
      await expect(canvas.getByText('All regions')).toHaveAttribute('aria-current', 'location');
      const hint = canvasElement.querySelector('[id^="el-chart-hint"]');
      await expect(hint).toHaveTextContent("Enter opens the point's breakdown.");
    });
    await step('A click on a bar opens the region and focus lands on the new chart', async () => {
      clickBar(plotOf(canvasElement), 2, 4);
      await waitFor(() => expect(path()).toBe('East:2'));
      await expect(onDrill).toHaveBeenLastCalledWith(expect.objectContaining({ index: 2, x: 'East', key: 'revenue' }));
      await waitFor(() => expect(plotOf(canvasElement)).toHaveFocus());
      await expect(plotOf(canvasElement)).toHaveAttribute('aria-label', 'Revenue in East by city');
      await expect(drillLive(canvasElement)).toBe('East opened, 3 rows.');
      await expect(canvas.getByText('East')).toHaveAttribute('aria-current', 'location');
    });
    await step('The city level cannot drill further', async () => {
      clickBar(plotOf(canvasElement), 0, 3);
      await expect(onDrill).toHaveBeenCalledTimes(1);
      await expect(path()).toBe('East:2');
    });
    await step('The first crumb goes back up and focus returns to East', async () => {
      canvas.getByRole('button', { name: 'All regions' }).click();
      await waitFor(() => expect(path()).toBe('top'));
      await waitFor(() => expect(plotOf(canvasElement)).toHaveFocus());
      await expect(drillLive(canvasElement)).toBe('Back to All regions. East focused.');
    });
  },
};

export const DrillDownKeyboard: Story = {
  name: 'Drill down: Enter opens, the breadcrumb works from the keyboard',
  render: drillRender(),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const path = () => canvas.getByTestId('path').textContent?.trim();
    await tabToPlot(canvasElement, userEvent);
    await step('Enter on the second region opens it', async () => {
      await userEvent.keyboard('{ArrowRight}{Enter}');
      await waitFor(() => expect(path()).toBe('South:1'));
      await waitFor(() => expect(plotOf(canvasElement)).toHaveFocus());
      await expect(drillLive(canvasElement)).toBe('South opened, 2 rows.');
    });
    await step('The arrow keys read the cities', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(liveTextOfChart(canvasElement)).toMatch(/^Dover: Revenue .*2 of 2$/);
    });
    await step('The crumb takes Enter, and focus goes back to South', async () => {
      const crumb = canvas.getByRole('button', { name: 'All regions' });
      crumb.focus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(path()).toBe('top'));
      await waitFor(() => expect(plotOf(canvasElement)).toHaveFocus());
      await expect(drillLive(canvasElement)).toBe('Back to All regions. South focused.');
      await userEvent.keyboard('{ArrowRight}');
      await expect(liveTextOfChart(canvasElement)).toMatch(/^East: Revenue .*3 of 4$/);
    });
  },
};

/** The chart's own live region, inside el-chart. */
function liveTextOfChart(canvasElement: HTMLElement): string {
  return canvasElement.querySelector('.el-chart [aria-live="polite"]')?.textContent?.trim() ?? '';
}

export const DrillDownMotion: Story = {
  name: 'Drill down: the level zooms in from the bar',
  render: drillRender(),
  play: async ({ canvasElement }) => {
    const drill = canvasElement.querySelector('.el-chart-drill') as HTMLElement;
    clickBar(plotOf(canvasElement), 3, 4);
    await waitFor(() => expect(drill.classList.contains('el-chart-drill--in')).toBe(true));
    await expect(drill.style.getPropertyValue('--el-chart-drill-origin')).toBe('87.5%');
    const stage = canvasElement.querySelector('.el-chart-drill__stage') as HTMLElement;
    await expect(getComputedStyle(stage).animationName).toContain('el-chart-drill-in');
    await waitFor(() => expect(drill.classList.contains('el-chart-drill--in')).toBe(false), { timeout: 3000 });
  },
};

export const DrillDownReducedMotion: Story = {
  name: 'Drill down: reduced motion swaps at once',
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  render: drillRender(),
  play: async ({ canvas, canvasElement }) => {
    const drill = canvasElement.querySelector('.el-chart-drill') as HTMLElement;
    clickBar(plotOf(canvasElement), 0, 4);
    await waitFor(() => expect(canvas.getByTestId('path').textContent?.trim()).toBe('North:0'));
    await waitFor(() => expect(plotOf(canvasElement)).toHaveFocus());
    await expect(drill.classList.contains('el-chart-drill--in')).toBe(false);
    await expect(getComputedStyle(canvasElement.querySelector('.el-chart-drill__stage') as HTMLElement).animationName).toBe('none');
  },
};

export const DrillDownRightToLeft: Story = {
  name: 'Drill down: right to left',
  render: drillRender('rtl'),
  play: async ({ canvas, canvasElement }) => {
    clickBar(plotOf(canvasElement), 1, 4);
    await waitFor(() => expect(canvas.getByTestId('path').textContent?.trim()).toBe('South:1'));
    await expect(canvas.getByRole('button', { name: 'All regions' })).toBeInTheDocument();
  },
};

// Notes pinned to points, and category labels as buttons.
const invoiceNotes: ElChartAnnotation[] = [
  { at: 'Mar', series: 'paid', title: 'Reminder emails', text: 'Automatic reminders started on 3 March.' },
  { at: 'May', title: 'Price change', text: 'Plans went up 10%.' },
];
const onNoteEdit = fn();
const onNoteDelete = fn();
const onAxisLabel = fn();

const notesRender = (dir = 'ltr', editable = true) => () => ({
  props: {
    data: invoices.slice(0, 6),
    series: paidAndOverdue,
    euro,
    notes: invoiceNotes,
    editable,
    onNoteEdit,
    onNoteDelete,
    onAxisLabel,
    dir,
  },
  moduleMetadata: { imports: [ElChart] },
  template: `<div [attr.dir]="dir" style="max-width: 40rem">
    <el-chart label="Paid and overdue invoices, January to June" [data]="data" [series]="series"
      xKey="month" xLabel="Month" [valueFormat]="euro" [animate]="false" [showTable]="true"
      [annotations]="notes" [annotationsEditable]="editable" axisLabelButtons
      (annotationEdit)="onNoteEdit($event)" (annotationDelete)="onNoteDelete($event)"
      (axisLabelClick)="onAxisLabel($event)" />
  </div>`,
});

export const Annotations: Story = {
  name: 'Annotations: numbered pins that open a note',
  render: notesRender(),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    onNoteEdit.mockClear();
    onNoteDelete.mockClear();
    const pin = () => canvas.getByRole('button', { name: 'Note 1: Reminder emails, Mar' });
    await step('Each note is a 24 px pin named by its title and where it is', async () => {
      await expect(pin()).toHaveAttribute('aria-expanded', 'false');
      await expect(canvas.getByRole('button', { name: 'Note 2: Price change, May' })).toBeInTheDocument();
      const box = pin().getBoundingClientRect();
      await expect(box.width).toBeGreaterThanOrEqual(24);
      await expect(box.height).toBeGreaterThanOrEqual(24);
    });
    await step('The notes are in the description and the data table', async () => {
      const plot = plotOf(canvasElement);
      const ids = (plot.getAttribute('aria-describedby') ?? '').split(' ');
      const notes = ids.map((id) => canvasElement.ownerDocument.getElementById(id)?.textContent ?? '').join(' ');
      await expect(notes).toContain(
        'Notes: 1. Reminder emails at Mar: Automatic reminders started on 3 March.; 2. Price change at May: Plans went up 10%..',
      );
      const table = canvas.getByRole('table', { name: /notes$/ });
      await expect(table).toHaveTextContent('1. Reminder emails');
      await expect(table).toHaveTextContent('Plans went up 10%.');
    });
    await step('A click opens the note', async () => {
      await userEvent.click(pin());
      await expect(pin()).toHaveAttribute('aria-expanded', 'true');
      await expect(canvas.getByRole('group', { name: 'Reminder emails' })).toHaveTextContent(
        'Automatic reminders started on 3 March.',
      );
    });
    await step('Edit emits the note; Escape closes it and returns to the pin', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
      await expect(onNoteEdit).toHaveBeenLastCalledWith({ index: 0, annotation: invoiceNotes[0] });
      await userEvent.keyboard('{Escape}');
      await expect(pin()).toHaveAttribute('aria-expanded', 'false');
      await expect(pin()).toHaveFocus();
    });
    await step('Delete emits the note and moves focus to the plot', async () => {
      await userEvent.keyboard('{Enter}');
      await userEvent.click(canvas.getByRole('button', { name: 'Delete' }));
      await expect(onNoteDelete).toHaveBeenLastCalledWith({ index: 0, annotation: invoiceNotes[0] });
      await expect(plotOf(canvasElement)).toHaveFocus();
    });
  },
};

export const AnnotationsReadOnly: Story = {
  name: 'Annotations: read only, right to left',
  render: notesRender('rtl', false),
  play: async ({ canvas, userEvent }) => {
    const pin = canvas.getByRole('button', { name: 'Note 2: Price change, May' });
    await userEvent.click(pin);
    await expect(canvas.getByRole('group', { name: 'Price change' })).toHaveTextContent('Plans went up 10%.');
    await expect(canvas.queryByRole('button', { name: 'Edit' })).toBeNull();
  },
};

export const AxisLabelButtons: Story = {
  name: 'Axis labels as buttons: one tab stop, arrow keys between them',
  render: notesRender(),
  play: async ({ canvas, userEvent, step }) => {
    onAxisLabel.mockClear();
    const group = canvas.getByRole('group', { name: 'Month' });
    const buttons = () => Array.from(group.querySelectorAll('button')) as HTMLElement[];
    await step('Only the first label is in the tab order', async () => {
      await expect(buttons()).toHaveLength(6);
      await expect(buttons().filter((b) => b.tabIndex === 0)).toHaveLength(1);
      await expect(buttons()[0]).toHaveAttribute('tabindex', '0');
    });
    await step('Arrow keys move along the axis, Enter presses the label', async () => {
      buttons()[0].focus();
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      await expect(canvas.getByRole('button', { name: 'Mar' })).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(onAxisLabel).toHaveBeenLastCalledWith({ index: 2, x: 'Mar' });
      await userEvent.keyboard('{End}');
      await expect(canvas.getByRole('button', { name: 'Jun' })).toHaveFocus();
      await expect(canvas.getByRole('button', { name: 'Jun' })).toHaveAttribute('tabindex', '0');
    });
    await step('The arrow keys start from the label that has focus', async () => {
      canvas.getByRole('button', { name: 'Mar' }).focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(canvas.getByRole('button', { name: 'Apr' })).toHaveFocus();
    });
    await step('A click works too, and the hit area is at least 24 px tall', async () => {
      const feb = canvas.getByRole('button', { name: 'Feb' });
      await userEvent.click(feb);
      await expect(onAxisLabel).toHaveBeenLastCalledWith({ index: 1, x: 'Feb' });
      const before = getComputedStyle(feb, '::before');
      const height = feb.getBoundingClientRect().height + 2 * Math.abs(parseFloat(before.top));
      await expect(height).toBeGreaterThanOrEqual(24);
    });
  },
};

// Synced charts: two charts with one syncId, and one without.
const syncRender = () => () => ({
  props: { data: invoices.slice(0, 6), paid, overdue: [{ key: 'overdue', label: 'Overdue' }], euro },
  moduleMetadata: { imports: [ElChart] },
  template: `<div style="max-width: 40rem; display: grid; gap: 1rem">
    <el-chart data-testid="paid" label="Invoices paid" [data]="data" [series]="paid" xKey="month"
      [valueFormat]="euro" [animate]="false" syncId="invoices" [height]="160" />
    <el-chart data-testid="overdue" type="line" label="Invoices overdue" [data]="data" [series]="overdue" xKey="month"
      [valueFormat]="euro" [animate]="false" syncId="invoices" [height]="160" />
    <el-chart data-testid="other" label="Invoices paid, not synced" [data]="data" [series]="paid" xKey="month"
      [valueFormat]="euro" [animate]="false" [height]="160" />
  </div>`,
});

function chartPart(canvasElement: HTMLElement, id: string, selector: string): HTMLElement | null {
  return canvasElement.querySelector(`[data-testid="${id}"] ${selector}`);
}

export const SyncedCrosshair: Story = {
  name: 'Synced charts: one crosshair, one announcement',
  render: syncRender(),
  play: async ({ canvasElement, userEvent, step }) => {
    const plot = (id: string) => chartPart(canvasElement, id, '.el-chart__plot') as HTMLElement;
    const tooltip = (id: string) => chartPart(canvasElement, id, 'el-chart-tooltip');
    const live = (id: string) => chartPart(canvasElement, id, '[aria-live="polite"]')?.textContent?.trim() ?? '';
    await step('The pointer on one chart shows the same month on the other', async () => {
      pointAt(plot('paid'), 2, 6);
      await waitFor(() => expect(tooltip('overdue')).not.toBeNull());
      await expect(tooltip('overdue')).toHaveTextContent('Mar');
      await expect(tooltip('paid')).toHaveTextContent('Mar');
      await expect(tooltip('other')).toBeNull();
    });
    await step('Leaving the chart clears both', async () => {
      plot('paid').dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
      await waitFor(() => expect(tooltip('overdue')).toBeNull());
    });
    await step('Arrow keys move the shared crosshair; only the focused chart announces', async () => {
      await tabToPlot(canvasElement, userEvent);
      await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
      await waitFor(() => expect(tooltip('overdue')).toHaveTextContent('Apr'));
      await expect(live('paid')).toMatch(/^Apr: Paid .*4 of 6$/);
      await expect(live('overdue')).toBe('');
      await expect(tooltip('other')).toBeNull();
    });
  },
};

export const SyncedZoom: Story = {
  name: 'Synced charts: the zoomed range is shared',
  render: () => ({
    props: { data: daily, series: [{ key: 'users', label: 'Active users' }] },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem; display: grid; gap: 1rem">
      <el-chart data-testid="a" type="line" label="Active users" [data]="data" [series]="series" xKey="day" xType="time"
        [animate]="false" zoom syncId="days" [height]="160" />
      <el-chart data-testid="b" type="area" label="Active users, area" [data]="data" [series]="series" xKey="day" xType="time"
        [animate]="false" syncId="days" [height]="160" />
    </div>`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    const dots = (id: string) => chartPart(canvasElement, id, '.el-chart__table tbody')?.querySelectorAll('tr').length ?? 0;
    const before = dots('b');
    const plot = chartPart(canvasElement, 'a', '.el-chart__plot') as HTMLElement;
    plot.focus();
    await userEvent.keyboard('+');
    await waitFor(() => expect(dots('b')).toBeLessThan(before));
    await expect(dots('b')).toBe(dots('a'));
  },
};

// A chart, a table, a sparkline and a list linked through one syncId.
@Component({
  selector: 'el-story-linked-views',
  imports: [ElChart, ElTable, ElTableColumn, ElSparkline, ElChartHighlight],
  template: `<div style="max-width: 40rem; display: grid; gap: 1rem">
    <el-chart data-testid="chart" label="Invoices paid" [data]="rows" [series]="series" xKey="month"
      [valueFormat]="euro" [animate]="false" syncId="linked" [height]="160" />
    <el-sparkline data-testid="spark" label="Invoices overdue" [data]="overdue" [keys]="months"
      syncId="linked" [height]="40" />
    <el-table data-testid="table" ariaLabel="Invoices per month" [data]="rows" track="month" size="sm"
      highlightRows [highlightedRow]="key()" (highlightedRowChange)="sync.highlight('linked', $event)">
      <el-table-column name="month" label="Month" />
      <el-table-column name="paid" label="Paid" />
      <el-table-column name="overdue" label="Overdue" />
    </el-table>
    <ul data-testid="list" style="display: flex; gap: 0.5rem; list-style: none; padding: 0; margin: 0">
      @for (row of rows; track row.month) {
        <li [elChartHighlight]="'linked'" [elChartHighlightKey]="row.month">
          <button type="button">{{ row.month }}</button>
        </li>
      }
    </ul>
  </div>`,
})
class StoryLinkedViews {
  protected readonly sync = inject(ElChartSync);
  protected readonly key = computed(() => this.sync.group('linked')().key);
  protected readonly rows = invoices.slice(0, 6);
  protected readonly months = this.rows.map((row) => row['month']);
  protected readonly overdue = this.rows.map((row) => row['overdue'] as number);
  protected readonly series = paid;
  protected readonly euro = euro;
}

export const LinkedTable: Story = {
  name: 'Linked table, sparkline and list',
  render: () => ({
    moduleMetadata: { imports: [StoryLinkedViews] },
    template: '<el-story-linked-views />',
  }),
  play: async ({ canvasElement, userEvent, step }) => {
    const tooltip = () => chartPart(canvasElement, 'chart', 'el-chart-tooltip');
    const plot = () => chartPart(canvasElement, 'chart', '.el-chart__plot') as HTMLElement;
    const bodyRow = (month: string) =>
      [...canvasElement.querySelectorAll<HTMLElement>('[data-testid="table"] tbody .el-table__row')].find(
        (row) => row.querySelector('td')?.textContent?.trim() === month,
      ) as HTMLElement;
    const item = (month: string) =>
      [...canvasElement.querySelectorAll<HTMLElement>('[data-testid="list"] li')].find(
        (li) => li.textContent?.trim() === month,
      ) as HTMLElement;
    const dot = () => canvasElement.querySelector('[data-testid="spark"] .el-sparkline__dot');

    await step('Hovering a table row points the chart and the sparkline at it', async () => {
      bodyRow('Apr').dispatchEvent(new PointerEvent('pointerenter'));
      await waitFor(() => expect(tooltip()).toHaveTextContent('Apr'));
      await expect(bodyRow('Apr')).toHaveClass('el-table__row--highlighted');
      await expect(dot()).not.toBeNull();
      await expect(item('Apr')).toHaveAttribute('data-highlighted');
    });
    await step('Leaving the row clears the crosshair', async () => {
      bodyRow('Apr').dispatchEvent(new PointerEvent('pointerleave'));
      await waitFor(() => expect(tooltip()).toBeNull());
      await expect(bodyRow('Apr')).not.toHaveClass('el-table__row--highlighted');
      await expect(dot()).toBeNull();
    });
    await step('Pointing at the chart marks the row and the list item', async () => {
      pointAt(plot(), 1, 6);
      await waitFor(() => expect(bodyRow('Feb')).toHaveClass('el-table__row--highlighted'));
      await expect(item('Feb')).toHaveClass('el-chart-highlight--active');
      await expect(item('Mar')).not.toHaveAttribute('data-highlighted');
      plot().dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
      await waitFor(() => expect(bodyRow('Feb')).not.toHaveClass('el-table__row--highlighted'));
    });
    await step('Focusing a list item moves the chart; Tab away clears it', async () => {
      const button = item('May').querySelector('button') as HTMLButtonElement;
      button.focus();
      await waitFor(() => expect(tooltip()).toHaveTextContent('May'));
      await userEvent.tab();
      await waitFor(() => expect(tooltip()).toHaveTextContent('Jun'));
      (item('Jun').querySelector('button') as HTMLButtonElement).blur();
      await waitFor(() => expect(tooltip()).toBeNull());
    });
    await step('The pointer on the sparkline moves the chart', async () => {
      const spark = canvasElement.querySelector('[data-testid="spark"]') as HTMLElement;
      const box = spark.getBoundingClientRect();
      spark.dispatchEvent(
        new PointerEvent('pointermove', { bubbles: true, clientX: box.left + box.width - 1, clientY: box.top + 4 }),
      );
      await waitFor(() => expect(tooltip()).toHaveTextContent('Jun'));
      spark.dispatchEvent(new PointerEvent('pointerleave'));
      await waitFor(() => expect(tooltip()).toBeNull());
    });
  },
};

const onLabelClick = fn();

/** `labelButtons`: value labels of bars and point labels of lines are buttons that emit `labelClick`. */
export const LabelButtons: Story = {
  name: 'Data labels as buttons',
  render: () => ({
    props: {
      data: invoices.slice(0, 6),
      paid,
      overdue: [{ key: 'overdue', label: 'Overdue' }],
      euro,
      onLabelClick,
    },
    moduleMetadata: { imports: [ElChart] },
    template: `<div style="max-width: 40rem; display: grid; gap: 1rem">
      <el-chart data-testid="bars" label="Invoices paid (sample data)" [data]="data" [series]="paid"
        xKey="month" [valueFormat]="euro" valueLabels="outside" labelButtons [animate]="false"
        (labelClick)="onLabelClick($event)" />
      <el-chart data-testid="line" label="Invoices overdue (sample data)" [data]="data" [series]="overdue"
        type="line" xKey="month" [valueFormat]="euro" pointLabels labelButtons [animate]="false" [height]="160"
        (labelClick)="onLabelClick($event)" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    onLabelClick.mockClear();
    const bars = canvasElement.querySelector('[data-testid="bars"]') as HTMLElement;

    await step('Each value label is a button named by series, month and value', async () => {
      const group = canvas.getByRole('group', { name: 'Invoices paid (sample data), value labels' });
      const buttons = within(group).getAllByRole('button');
      await expect(buttons).toHaveLength(6);
      await expect(buttons[2]).toHaveAccessibleName('Paid, Mar: €5,100');
      await expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    });

    await step('The hit area is at least 24 × 24 px', async () => {
      const button = canvas.getByRole('button', { name: 'Paid, Jan: €4,200' });
      const before = getComputedStyle(button, '::before');
      await expect(parseFloat(before.width)).toBeGreaterThanOrEqual(24);
      await expect(parseFloat(before.height)).toBeGreaterThanOrEqual(24);
    });

    await step('Tab from the plot reaches the labels; arrow keys move between them', async () => {
      (bars.querySelector('.el-chart__plot') as HTMLElement).focus();
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Paid, Jan: €4,200' })).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}{ArrowRight}');
      await expect(canvas.getByRole('button', { name: 'Paid, Mar: €5,100' })).toHaveFocus();
      await userEvent.keyboard('{End}');
      await expect(canvas.getByRole('button', { name: 'Paid, Jun: €6,100' })).toHaveFocus();
    });

    await step('Enter emits labelClick with the point and the text, and keeps the tab stop', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(onLabelClick).toHaveBeenLastCalledWith({
        key: 'paid',
        index: 5,
        x: 'Jun',
        value: 6100,
        text: '€6,100',
        total: false,
      });
      await expect(canvas.getByRole('button', { name: 'Paid, Jun: €6,100' })).toHaveAttribute('tabindex', '0');
    });

    await step('A click on a point label emits it too, and the plot does not take the click', async () => {
      const group = canvas.getByRole('group', { name: 'Invoices overdue (sample data), point labels' });
      const last = within(group).getAllByRole('button').at(-1) as HTMLElement;
      await expect(last).toHaveAccessibleName('Overdue, Jun: €510');
      await userEvent.click(last);
      await expect(onLabelClick).toHaveBeenLastCalledWith(
        expect.objectContaining({ key: 'overdue', x: 'Jun', value: 510, text: '€510' }),
      );
    });

    await step('With labelButtons no label set is hidden from screen readers', async () => {
      await expect(
        canvasElement.querySelectorAll('.el-chart__labels[aria-hidden="true"]'),
      ).toHaveLength(0);
    });
  },
};
