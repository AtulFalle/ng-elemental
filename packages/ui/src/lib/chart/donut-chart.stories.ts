import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';
import { ElDonutChart, type ElDonutSlice } from './donut-chart';

const payments: ElDonutSlice[] = [
  { label: 'Card', value: 1240 },
  { label: 'Bank transfer', value: 460 },
  { label: 'PayPal', value: 210 },
  { label: 'Invoice', value: 90 },
];

interface DonutArgs {
  size: number;
  thickness: number;
  totalLabel: string;
}

const meta: Meta<DonutArgs> = {
  title: 'Components/Chart/Donut Chart',
  argTypes: {
    size: { control: { type: 'number', min: 96, step: 16 } },
    thickness: { control: { type: 'range', min: 0.1, max: 0.6, step: 0.05 } },
    totalLabel: { control: 'text' },
  },
  args: { size: 160, thickness: 0.3, totalLabel: 'payments' },
  render: (args) => ({
    props: { ...args, data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 28rem">
      <el-donut-chart label="Payments by method, March" [data]="data"
        [size]="size" [thickness]="thickness" [totalLabel]="totalLabel" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<DonutArgs>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const figure = canvas.getByRole('figure', {
      name: 'Payments by method, March',
    });
    await expect(within(figure).getByText('2,000')).toBeVisible();
    await expect(within(figure).getByText('payments')).toBeVisible();

    const items = within(figure).getAllByRole('listitem');
    await expect(items).toHaveLength(4);
    await expect(items[0]).toHaveTextContent('Card');
    await expect(items[0]).toHaveTextContent('1,240');
    await expect(items[0]).toHaveTextContent('62%');
    await expect(items[3]).toHaveTextContent('4.5%');

    const svg = canvasElement.querySelector('.el-donut-chart__svg');
    await expect(svg).toHaveAttribute('aria-hidden', 'true');
    const slices = canvasElement.querySelectorAll('.el-donut-chart__slice');
    await expect(slices).toHaveLength(4);
    // The second slice starts where the first one ends.
    await expect(slices[1].getAttribute('stroke-dashoffset')).toBe('-62');
  },
};

export const CustomFormatAndColours: Story = {
  name: 'Custom format and colours',
  render: () => ({
    props: {
      data: [
        { label: 'Used', value: 38.4, color: 'var(--el-color-primary)' },
        {
          label: 'Free',
          value: 21.6,
          color: 'var(--el-color-outline-variant)',
        },
      ],
      gb: (v: number) => `${v} GB`,
    },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="max-width: 24rem">
      <el-donut-chart label="Storage" totalLabel="" [data]="data"
        [valueFormat]="gb" [size]="120" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('60 GB')).toBeVisible();
    await expect(canvas.getByText('38.4 GB')).toBeVisible();
    await expect(
      canvasElement.querySelector('.el-donut-chart__total-label'),
    ).toBeNull();
    const first = canvasElement.querySelector(
      '.el-donut-chart__slice',
    ) as SVGElement;
    await expect(first.style.stroke).toBe('var(--el-color-primary)');
  },
};

export const OneSliceAndEmpty: Story = {
  name: 'One slice, zeros and no data',
  render: () => ({
    props: {
      one: [
        { label: 'Card', value: 300 },
        { label: 'Cash', value: 0 },
      ],
      none: [],
    },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="display: grid; gap: 1.5rem; max-width: 24rem">
      <el-donut-chart label="Payments today" [data]="one" [size]="112" />
      <el-donut-chart label="Refunds today" [data]="none" [size]="112" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    const one = canvas.getByRole('figure', { name: 'Payments today' });
    // A zero slice is left out; a single slice is a full ring with no gap.
    await expect(within(one).getAllByRole('listitem')).toHaveLength(1);
    await expect(within(one).getByText('100%')).toBeVisible();
    const slice = one.querySelector('.el-donut-chart__slice');
    await expect(slice?.getAttribute('stroke-dasharray')).toBe('100 0');

    const empty = canvas.getByRole('figure', { name: 'Refunds today' });
    await expect(within(empty).getByText('No data')).toBeVisible();
    await expect(within(empty).queryByRole('list')).toBeNull();
  },
};

export const Narrow: Story = {
  name: 'At 320 px',
  render: () => ({
    props: { data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div style="width: 288px">
      <el-donut-chart label="Payments by method, March" [data]="data" [size]="400" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const ring = canvasElement.querySelector(
      '.el-donut-chart__ring',
    ) as HTMLElement;
    // A ring larger than its container shrinks to fit.
    await expect(ring.getBoundingClientRect().width).toBeLessThanOrEqual(288);
    const host = canvasElement.querySelector('el-donut-chart') as HTMLElement;
    await expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth);
  },
};

export const RightToLeft: Story = {
  render: () => ({
    props: { data: payments },
    moduleMetadata: { imports: [ElDonutChart] },
    template: `<div dir="rtl" style="max-width: 28rem">
      <el-donut-chart label="Payments by method" [data]="data" />
    </div>
    <div dir="ltr" style="position: absolute; visibility: hidden"><el-donut-chart label="Reference" [data]="data" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const [rtl, ltr] = Array.from(
      canvasElement.querySelectorAll('.el-donut-chart__svg'),
    ) as SVGElement[];
    // Slices run counter-clockwise from the top.
    await expect(getComputedStyle(rtl).transform).not.toBe(
      getComputedStyle(ltr).transform,
    );
    const legend = canvasElement.querySelector(
      '.el-donut-chart__legend',
    ) as HTMLElement;
    const ring = canvasElement.querySelector(
      '.el-donut-chart__ring',
    ) as HTMLElement;
    // The ring comes first, on the right.
    await expect(legend.getBoundingClientRect().right).toBeLessThanOrEqual(
      ring.getBoundingClientRect().left + 1,
    );
  },
};
