import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { provideElMotion } from '../../motion/motion';
import { ElRadialBarChart, type ElRadialBar } from './radial-bar-chart';

const targets: ElRadialBar[] = [
  { label: 'Revenue', value: 82 },
  { label: 'New accounts', value: 64 },
  { label: 'Renewals', value: 41 },
];

interface RadialArgs {
  size: number;
  max: number;
  centreLabel: string;
}

const meta: Meta<RadialArgs> = {
  title: 'Components/Chart/Radial Bar Chart',
  argTypes: {
    size: { control: { type: 'number', min: 96, step: 16 } },
    max: { control: { type: 'number', min: 1 } },
    centreLabel: { control: 'text' },
  },
  args: { size: 180, max: 100, centreLabel: 'of goal' },
  render: (args) => ({
    props: { ...args, data: targets },
    moduleMetadata: { imports: [ElRadialBarChart] },
    template: `<div style="max-width: 24rem">
      <el-radial-bar-chart label="Quarter targets, sample data" [data]="data"
        [size]="size" [max]="max" [centreLabel]="centreLabel" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<RadialArgs>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const figure = canvas.getByRole('figure', {
      name: 'Quarter targets, sample data',
    });
    // The first bar's value is written in the middle.
    const centre = canvasElement.querySelector(
      '.el-radial-bar-chart__centre',
    ) as HTMLElement;
    await expect(centre).toHaveTextContent('82%');
    await expect(centre).toHaveTextContent('of goal');

    const items = within(figure).getAllByRole('listitem');
    await expect(items).toHaveLength(3);
    await expect(items[0]).toHaveTextContent('Revenue');
    await expect(items[0]).toHaveTextContent('82%');
    await expect(items[2]).toHaveTextContent('41%');

    const svg = canvasElement.querySelector('.el-radial-bar-chart__svg');
    await expect(svg).toHaveAttribute('aria-hidden', 'true');
    const fills = Array.from(
      canvasElement.querySelectorAll('.el-radial-bar-chart__fill'),
    ) as SVGCircleElement[];
    await expect(fills).toHaveLength(3);
    await expect(
      canvasElement.querySelectorAll('.el-radial-bar-chart__track'),
    ).toHaveLength(3);
    // The first bar is the outermost; each next one sits inside it.
    const radii = fills.map((fill) => Number(fill.getAttribute('r')));
    await expect(radii[0]).toBeGreaterThan(radii[1]);
    await expect(radii[1]).toBeGreaterThan(radii[2]);
    // Round ends are taken off the dash, so 82% still ends at 82%.
    const dash = Number(
      fills[0].getAttribute('stroke-dasharray')?.split(' ')[0],
    );
    await expect(dash).toBeLessThan(82);
    await expect(dash).toBeGreaterThan(75);
  },
};

export const Keyboard: Story = {
  name: 'Keyboard: arrow keys step through the bars',
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole('group', {
      name: 'Quarter targets, sample data',
    });
    await expect(group).toHaveAccessibleDescription(
      'Arrow keys move between bars.',
    );
    await userEvent.tab();
    await expect(group).toHaveFocus();
    const live = canvasElement.querySelector('[aria-live="polite"]');
    await expect(live).toHaveTextContent('Revenue, 82 of 100, 82%. 1 of 3.');
    await userEvent.keyboard('{ArrowDown}');
    await expect(live).toHaveTextContent(
      'New accounts, 64 of 100, 64%. 2 of 3.',
    );
    const bars = canvasElement.querySelectorAll('.el-radial-bar-chart__bar');
    await expect(bars[1]).toHaveClass('el-radial-bar-chart__bar--active');
    await expect(group).toHaveClass('el-radial-bar-chart__ring--has-active');
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    await expect(live).toHaveTextContent('Renewals, 41 of 100, 41%. 3 of 3.');
    await userEvent.keyboard('{Escape}');
    await expect(
      canvasElement.querySelector('.el-radial-bar-chart__bar--active'),
    ).toBeNull();
  },
};

export const MaxAndFormat: Story = {
  name: 'Own max, format and centre',
  render: () => ({
    props: {
      data: [
        { label: 'Seats used', value: 38 },
        { label: 'Invites sent', value: 46 },
        { label: 'Over the plan', value: 0 },
      ],
      seats: (value: number, max: number) => `${value} / ${max}`,
    },
    moduleMetadata: { imports: [ElRadialBarChart] },
    template: `<div style="max-width: 24rem">
      <el-radial-bar-chart label="Seats on the Team plan, sample data" [data]="data"
        [max]="40" [valueFormat]="seats" centre="38" centreLabel="seats" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const items = canvas.getAllByRole('listitem');
    await expect(items[0]).toHaveTextContent('38 / 40');
    await expect(items[1]).toHaveTextContent('46 / 40');
    const centre = canvasElement.querySelector(
      '.el-radial-bar-chart__centre',
    ) as HTMLElement;
    await expect(centre).toHaveTextContent('38');
    await expect(centre).toHaveTextContent('seats');
    // A value above the max fills the ring; a zero draws only the track.
    const fills = canvasElement.querySelectorAll('.el-radial-bar-chart__fill');
    await expect(fills).toHaveLength(2);
    const full = Number(
      fills[1].getAttribute('stroke-dasharray')?.split(' ')[0],
    );
    await expect(full).toBeGreaterThan(90);
    await expect(full).toBeLessThanOrEqual(100);
  },
};

export const NoLegendAndEmpty: Story = {
  name: 'Hidden legend and no data',
  render: () => ({
    props: { data: targets, none: [] },
    moduleMetadata: { imports: [ElRadialBarChart] },
    template: `<div style="display: grid; gap: 1.5rem; max-width: 24rem">
      <el-radial-bar-chart label="Quarter targets" [data]="data" [legend]="false" [size]="120" />
      <el-radial-bar-chart label="Last quarter" [data]="none" [size]="120" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    const chart = canvas.getByRole('figure', { name: 'Quarter targets' });
    const list = within(chart).getByRole('list');
    await expect(list).toHaveClass('el-radial-bar-chart__legend--hidden');
    await expect(within(list).getAllByRole('listitem')).toHaveLength(3);

    const empty = canvas.getByRole('figure', { name: 'Last quarter' });
    await expect(within(empty).getByText('No data')).toBeVisible();
    await expect(within(empty).queryByRole('group')).toBeNull();
  },
};

export const Narrow: Story = {
  name: 'At 320 px, right to left',
  render: () => ({
    props: { data: targets },
    moduleMetadata: { imports: [ElRadialBarChart] },
    template: `<div dir="rtl" style="width: 288px">
      <el-radial-bar-chart label="Quarter targets" [data]="data" [size]="400" centreLabel="of goal" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const ring = canvasElement.querySelector(
      '.el-radial-bar-chart__ring',
    ) as HTMLElement;
    await expect(ring.getBoundingClientRect().width).toBeLessThanOrEqual(288);
    const svg = canvasElement.querySelector(
      '.el-radial-bar-chart__svg',
    ) as SVGElement;
    // Bars run anticlockwise from the top.
    await expect(getComputedStyle(svg).transform).not.toBe(
      'matrix(0, -1, 1, 0, 0, 0)',
    );
  },
};

const targetsLater: ElRadialBar[] = [
  { label: 'Revenue', value: 30 },
  { label: 'New accounts', value: 70 },
  { label: 'Renewals', value: 58 },
];

/** The drawn length of a bar right now, from its computed dash (mid-animation too). */
const drawnLength = (bar: Element) => parseFloat(getComputedStyle(bar).strokeDasharray);

const motionRender = () => ({
  props: { before: targets, after: targetsLater, flip: false },
  moduleMetadata: { imports: [ElRadialBarChart] },
  template: `<div style="max-width: 24rem">
    <button type="button" (click)="flip = !flip">Change week</button>
    <el-radial-bar-chart label="Quarter targets, sample data" [data]="flip ? after : before" />
  </div>`,
});

export const EnterSweep: Story = {
  name: 'Enter: bars sweep in clockwise, once',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'never' })] })],
  render: motionRender,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-radial-bar-chart') as HTMLElement;
    await waitFor(() => expect(host).toHaveClass('el-radial-bar-chart--entering'));
    const fill = canvasElement.querySelector('.el-radial-bar-chart__fill') as Element;
    await expect(getComputedStyle(fill).animationName).toMatch(/el-radial-bar-chart-sweep$/);
    await waitFor(() => expect(host).not.toHaveClass('el-radial-bar-chart--entering'), {
      timeout: 3000,
    });
    await expect(getComputedStyle(fill).animationName).toBe('none');
    await expect(host).toHaveClass('el-radial-bar-chart--moves');
  },
};

export const UpdateMoves: Story = {
  name: 'Update: bars move to their new length, from where they are',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'never' })] })],
  render: motionRender,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-radial-bar-chart') as HTMLElement;
    await waitFor(() => expect(host).toHaveClass('el-radial-bar-chart--moves'), { timeout: 3000 });
    const revenue = canvasElement.querySelector('.el-radial-bar-chart__fill') as SVGCircleElement;
    const before = drawnLength(revenue);
    const button = canvasElement.querySelector('button') as HTMLElement;
    await userEvent.click(button);
    const after = parseFloat(revenue.getAttribute('stroke-dasharray') ?? '');
    await expect(after).toBeLessThan(before - 20);
    await new Promise((done) => setTimeout(done, 150));
    const mid = drawnLength(revenue);
    await expect(mid).toBeLessThan(before - 0.5);
    await expect(mid).toBeGreaterThan(after + 0.5);
    await userEvent.click(button);
    await expect(Math.abs(drawnLength(revenue) - mid)).toBeLessThan((before - after) * 0.3);
    await waitFor(() => expect(drawnLength(revenue)).toBeCloseTo(before, 0), { timeout: 3000 });
  },
};

export const MotionReduced: Story = {
  name: 'Enter and update: reduced motion draws the bars at once',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] })],
  render: motionRender,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-radial-bar-chart') as HTMLElement;
    const fill = canvasElement.querySelector('.el-radial-bar-chart__fill') as SVGCircleElement;
    await expect(host).not.toHaveClass('el-radial-bar-chart--pending');
    await expect(host).not.toHaveClass('el-radial-bar-chart--entering');
    await expect(getComputedStyle(fill).animationName).toBe('none');
    await userEvent.click(canvasElement.querySelector('button') as HTMLElement);
    await expect(drawnLength(fill)).toBeCloseTo(parseFloat(fill.getAttribute('stroke-dasharray') ?? ''), 0);
  },
};

export const AnimateOff: Story = {
  name: 'Enter: animate off',
  decorators: [applicationConfig({ providers: [provideElMotion({ reducedMotion: 'never' })] })],
  render: () => ({
    props: { data: targets },
    moduleMetadata: { imports: [ElRadialBarChart] },
    template: `<div style="max-width: 24rem">
      <el-radial-bar-chart label="Quarter targets, sample data" [data]="data" [animate]="false" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-radial-bar-chart') as HTMLElement;
    await new Promise((done) => setTimeout(done, 200));
    await expect(host).not.toHaveClass('el-radial-bar-chart--pending');
    await expect(host).not.toHaveClass('el-radial-bar-chart--entering');
  },
};
