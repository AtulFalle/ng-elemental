import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { ElStat } from '../../stat/stat';
import { ElSparkline } from './sparkline';

const signups = [61, 58, 70, 74, 69, 81, 88, 84, 92, 97, 95, 104, 109, 112];

interface SparklineArgs {
  type: 'line' | 'area' | 'bar';
  height: number;
}

const meta: Meta<SparklineArgs> = {
  title: 'Components/Chart/Sparkline',
  argTypes: {
    type: { control: 'select', options: ['line', 'area', 'bar'] },
    height: { control: { type: 'number', min: 16, step: 4 } },
  },
  args: { type: 'line', height: 32 },
  render: (args) => ({
    props: { ...args, data: signups },
    moduleMetadata: { imports: [ElSparkline] },
    template: `<div style="width: 12rem">
      <el-sparkline label="Daily sign-ups, last 14 days" [data]="data"
        [type]="type" [height]="height" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<SparklineArgs>;

export const Line: Story = {
  play: async ({ canvas, canvasElement }) => {
    const img = canvas.getByRole('img', {
      name: 'Daily sign-ups, last 14 days: from 61 to 112, low 58, high 112, 14 values',
    });
    await expect(img).toHaveStyle({ height: '32px' });
    await expect(
      canvasElement.querySelector('.el-sparkline__line'),
    ).not.toBeNull();
    await expect(
      canvasElement.querySelector('.el-sparkline__svg'),
    ).toHaveAttribute('aria-hidden', 'true');
  },
};

export const Area: Story = {
  args: { type: 'area' },
  play: async ({ canvasElement }) => {
    const area = canvasElement.querySelector('.el-sparkline__area');
    await expect(area?.getAttribute('d')).toMatch(/Z$/);
  },
};

export const Bars: Story = {
  args: { type: 'bar' },
  play: async ({ canvasElement }) => {
    const bars = canvasElement.querySelector('.el-sparkline__bar');
    await expect(bars?.getAttribute('d')?.match(/M/g)).toHaveLength(14);
  },
};

export const GapsAndFlat: Story = {
  name: 'Gaps and a flat line',
  render: () => ({
    props: { gaps: [4, 6, null, 5, 7], flat: [3, 3, 3], none: [] },
    moduleMetadata: { imports: [ElSparkline] },
    template: `<div style="display:grid;gap:1rem;width:12rem">
      <el-sparkline label="Orders per hour" [data]="gaps" />
      <el-sparkline label="Open tickets" [data]="flat" />
      <el-sparkline label="Refunds" [data]="none" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const lines = canvasElement.querySelectorAll('.el-sparkline__line');
    // A null breaks the line into two pieces.
    await expect(lines[0].getAttribute('d')?.match(/M/g)).toHaveLength(2);
    // A flat line sits in the middle, not on an edge.
    await expect(lines[1].getAttribute('d')).toBe('M0,16L50,16L100,16');
    await expect(
      canvas.getByRole('img', { name: 'Refunds: no data' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('img', { name: /^Orders per hour: from 4 to 7/ }),
    ).toBeVisible();
  },
};

export const InStat: Story = {
  name: 'In el-stat',
  render: () => ({
    props: { data: signups },
    moduleMetadata: { imports: [ElStat, ElSparkline] },
    template: `<div style="max-width: 18rem">
      <el-stat label="Sign-ups" value="112" delta="+84%" trend="up">
        <el-sparkline elStatChart type="area" label="Daily sign-ups, last 14 days"
          [data]="data" />
      </el-stat>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const img = canvas.getByRole('img', { name: /^Daily sign-ups/ });
    const slot = canvasElement.querySelector('.el-stat__chart');
    await expect(slot?.contains(img)).toBe(true);
    await expect(img.getBoundingClientRect().width).toBeGreaterThan(100);
  },
};

export const RightToLeft: Story = {
  render: (args) => ({
    props: { ...args, data: signups },
    moduleMetadata: { imports: [ElSparkline] },
    template: `<div dir="rtl" style="width: 12rem">
      <el-sparkline label="Daily sign-ups" [data]="data" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('.el-sparkline__svg') as SVGElement;
    await expect(getComputedStyle(svg).transform).not.toBe('none');
  },
};
