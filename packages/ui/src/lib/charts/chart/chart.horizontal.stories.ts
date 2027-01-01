import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElChart, type ElChartDatum } from './chart';
import { provideElMotion } from '../../motion/motion';
import {
  invoices,
  paid,
  paidAndOverdue,
  euro,
  type ChartArgs,
  plotOf,
  liveText,
  signups,
  plans,
  devices,
  deviceSeries,
  regions,
  revenue,
  euroShort,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Horizontal bars',
};

export default meta;
type Story = StoryObj<ChartArgs>;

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
