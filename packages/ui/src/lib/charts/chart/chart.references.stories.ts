import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElChart, type ElChartDatum, type ElChartReference, type ElChartSeries } from './chart';
import {
  invoices,
  paid,
  euro,
  type ChartArgs,
  plotOf,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/References',
};

export default meta;
type Story = StoryObj<ChartArgs>;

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
