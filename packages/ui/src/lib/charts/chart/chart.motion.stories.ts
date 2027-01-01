import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElChart, type ElChartDatum, type ElChartSeries } from './chart';
import { provideElMotion } from '../../motion/motion';
import {
  type ChartArgs,
  pointAt,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Motion and tooltips',
};

export default meta;
type Story = StoryObj<ChartArgs>;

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
