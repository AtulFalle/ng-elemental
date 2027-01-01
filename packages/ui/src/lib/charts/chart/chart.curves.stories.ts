import { type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { ElChart } from './chart';
import {
  invoices,
  paidAndOverdue,
  euro,
  type ChartArgs,
  liveText,
  tabToPlot,
  activeUsers,
  users,
  devices,
  deviceSeries,
  chartMeta,
} from './chart.story-shared';

const meta: Meta<ChartArgs> = {
  ...chartMeta,
  title: 'Components/Chart/Curves and labels',
};

export default meta;
type Story = StoryObj<ChartArgs>;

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
