// Sample data, helpers and the default render shared by the el-chart story files.
import { type Meta } from '@storybook/angular-vite';
import { expect, fn } from 'storybook/test';
import { ElChart, type ElChartDatum, type ElChartSeries } from './chart';

export const invoices: ElChartDatum[] = [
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

export const paid: ElChartSeries[] = [{ key: 'paid', label: 'Paid' }];
export const paidAndOverdue: ElChartSeries[] = [
  { key: 'paid', label: 'Paid' },
  { key: 'overdue', label: 'Overdue' },
];

export const euro = (value: number) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);

export interface ChartArgs {
  label: string;
  type: 'bar' | 'line' | 'area';
  height: number;
  showTable: boolean;
  legend: boolean;
  grid: boolean;
}

export function plotOf(canvasElement: HTMLElement): HTMLElement {
  return canvasElement.querySelector('.el-chart__plot') as HTMLElement;
}

export function liveText(canvasElement: HTMLElement): string {
  return (
    canvasElement.querySelector('[aria-live="polite"]')?.textContent?.trim() ??
    ''
  );
}

/** Presses Tab until the plot has focus: legend buttons come first. */
export async function tabToPlot(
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
export function pointAt(plot: HTMLElement, index: number, count: number): void {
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

export const signups: ElChartDatum[] = [
  { month: 'Jan', free: 320, team: 120, business: 40 },
  { month: 'Feb', free: 360, team: 140, business: 46 },
  { month: 'Mar', free: 410, team: 150, business: 52 },
  { month: 'Apr', free: 390, team: 170, business: 61 },
  { month: 'May', free: 450, team: 190, business: 70 },
  { month: 'Jun', free: 520, team: 210, business: 74 },
];

export const plans: ElChartSeries[] = [
  { key: 'free', label: 'Free' },
  { key: 'team', label: 'Team' },
  { key: 'business', label: 'Business' },
];

/** Daily active users for March, with one day missing: the axis still spaces days by date. */
export const daily: ElChartDatum[] = Array.from({ length: 31 }, (_, i) => ({
  day: new Date(2026, 2, i + 1),
  users: 1200 + Math.round(Math.sin(i / 3) * 180) + i * 12,
})).filter((_, i) => i !== 14);

/** Active users per month (sample data), the series of the curve and label stories. */
export const activeUsers: ElChartDatum[] = [
  { month: 'Jan', users: 18 },
  { month: 'Feb', users: 24 },
  { month: 'Mar', users: 21 },
  { month: 'Apr', users: 30 },
  { month: 'May', users: 38 },
  { month: 'Jun', users: 34 },
  { month: 'Jul', users: 45 },
  { month: 'Aug', users: 52 },
];
export const users: ElChartSeries[] = [{ key: 'users', label: 'Active users (thousands)' }];

export const devices: ElChartDatum[] = [
  { month: 'Jan', desktop: 620, mobile: 380 },
  { month: 'Feb', desktop: 640, mobile: 410 },
  { month: 'Mar', desktop: 560, mobile: 470 },
  { month: 'Apr', desktop: 700, mobile: 380 },
  { month: 'May', desktop: 660, mobile: 400 },
  { month: 'Jun', desktop: 590, mobile: 460 },
];
export const deviceSeries: ElChartSeries[] = [
  { key: 'desktop', label: 'Desktop' },
  { key: 'mobile', label: 'Mobile' },
];

export const regions: ElChartDatum[] = [
  { region: 'Nordics', revenue: 42000 },
  { region: 'DACH', revenue: 35000 },
  { region: 'Benelux', revenue: 28000 },
  { region: 'United Kingdom and Ireland', revenue: 22000 },
  { region: 'Southern Europe and the Mediterranean', revenue: 14000 },
];
export const revenue: ElChartSeries[] = [{ key: 'revenue', label: 'Revenue' }];

export const euroShort = (value: number) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'EUR',
    notation: 'compact',
  }).format(value);

export const onLegend = fn();
export const onPoint = fn();

/** Moves the pointer to row `index` of `count` and clicks there. */
export function clickBar(plot: HTMLElement, index: number, count: number): void {
  pointAt(plot, index, count);
  plot.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

/** Controls and the default render shared by every chart story file. */
export const chartMeta: Meta<ChartArgs> = {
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
