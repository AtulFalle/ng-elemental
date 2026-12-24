import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { ElGauge } from './gauge';

interface GaugeArgs {
  value: number;
  min: number;
  max: number;
  thickness: number;
}

const percent = (v: number) => `${v}%`;

const meta: Meta<GaugeArgs> = {
  title: 'Components/Chart/Gauge',
  argTypes: {
    value: { control: { type: 'number', step: 1 } },
    min: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    thickness: { control: { type: 'range', min: 0.1, max: 0.5, step: 0.05 } },
  },
  args: { value: 72, min: 0, max: 100, thickness: 0.2 },
  render: (args) => ({
    props: { ...args, percent },
    moduleMetadata: { imports: [ElGauge] },
    template: `<el-gauge label="Storage used" [value]="value" [min]="min"
      [max]="max" [thickness]="thickness" [valueFormat]="percent" />`,
  }),
};

export default meta;
type Story = StoryObj<GaugeArgs>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const meter = canvas.getByRole('meter', { name: 'Storage used' });
    await expect(meter).toHaveAttribute('aria-valuenow', '72');
    await expect(meter).toHaveAttribute('aria-valuemin', '0');
    await expect(meter).toHaveAttribute('aria-valuemax', '100');
    await expect(meter).toHaveAttribute('aria-valuetext', '72% of 100%');
    await expect(canvas.getByText('72%')).toBeVisible();
    await expect(canvas.getByText('Storage used')).toBeVisible();
    const fill = canvasElement.querySelector('.el-gauge__fill');
    await expect(fill?.getAttribute('stroke-dasharray')).toBe('72 100');
  },
};

export const CustomRange: Story = {
  name: 'A range that does not start at zero',
  render: () => ({
    props: { score: (v: number) => String(v) },
    moduleMetadata: { imports: [ElGauge] },
    template: `<el-gauge label="Credit score" [value]="720" [min]="300" [max]="850"
      [valueFormat]="score" color="var(--el-color-success)" />`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const meter = canvas.getByRole('meter', { name: 'Credit score' });
    await expect(meter).toHaveAttribute('aria-valuetext', '720 of 850');
    await expect(canvas.getByText('300')).toBeVisible();
    await expect(canvas.getByText('850')).toBeVisible();
    const fill = canvasElement.querySelector('.el-gauge__fill');
    const share = Number(fill?.getAttribute('stroke-dasharray')?.split(' ')[0]);
    await expect(share).toBeCloseTo((420 / 550) * 100, 3);
    await expect(meter.style.color).toBe('var(--el-color-success)');
  },
};

export const OutOfRangeAndEmpty: Story = {
  name: 'Out of range and no data',
  render: () => ({
    props: { percent },
    moduleMetadata: { imports: [ElGauge] },
    template: `<div style="display: flex; flex-wrap: wrap; gap: 2rem">
      <el-gauge label="Budget spent" [value]="118" [valueFormat]="percent" [size]="160" />
      <el-gauge label="Uptime" [value]="null" [size]="160" />
      <el-gauge label="Seats used" [value]="0" [size]="160" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const over = canvas.getByRole('meter', { name: 'Budget spent' });
    // The arc stops at the end; the text keeps the real value.
    await expect(over).toHaveAttribute('aria-valuenow', '100');
    await expect(over).toHaveAttribute('aria-valuetext', '118% of 100%');
    await expect(canvas.getByText('118%')).toBeVisible();

    const empty = canvas.getByRole('meter', { name: 'Uptime' });
    await expect(empty).not.toHaveAttribute('aria-valuenow');
    await expect(empty).toHaveAttribute('aria-valuetext', 'No data');

    const fills = canvasElement.querySelectorAll('.el-gauge__fill');
    // Only the first gauge draws a filled arc.
    await expect(fills).toHaveLength(1);
  },
};

export const HiddenLabel: Story = {
  name: 'Label in a heading instead',
  render: () => ({
    props: { percent },
    moduleMetadata: { imports: [ElGauge] },
    template: `<section style="display: grid; gap: 0.5rem; justify-items: start">
      <h3 id="cpu" style="margin: 0; font: inherit; font-weight: 600">CPU load</h3>
      <el-gauge label="CPU load" hideLabel [value]="41" [valueFormat]="percent" [size]="160" />
    </section>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('meter', { name: 'CPU load' })).toBeVisible();
    await expect(canvasElement.querySelector('.el-gauge__label')).toBeNull();
  },
};

export const Narrow: Story = {
  name: 'At 320 px',
  render: () => ({
    props: { percent },
    moduleMetadata: { imports: [ElGauge] },
    template: `<div style="width: 200px">
      <el-gauge label="Storage used" [value]="72" [valueFormat]="percent" [size]="320" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-gauge') as HTMLElement;
    await expect(host.getBoundingClientRect().width).toBeLessThanOrEqual(200);
  },
};

export const RightToLeft: Story = {
  render: () => ({
    props: { percent },
    moduleMetadata: { imports: [ElGauge] },
    template: `<div dir="rtl">
      <el-gauge label="Storage used" [value]="72" [valueFormat]="percent" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('.el-gauge__svg') as SVGElement;
    await expect(getComputedStyle(svg).transform).not.toBe('none');
  },
};
