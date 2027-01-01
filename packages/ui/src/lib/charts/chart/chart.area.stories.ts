import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElChart, type ElChartDatum } from './chart';
import {
  invoices,
  paid,
  type ChartArgs,
  plotOf,
  liveText,
  tabToPlot,
  signups,
  plans,
  daily,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Area and time',
};

export default meta;
type Story = StoryObj<ChartArgs>;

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
