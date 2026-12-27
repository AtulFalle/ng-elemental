import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElButton } from '../button/button';
import { ElInput } from '../input/input';
import { provideElMotion } from '../motion/motion';
import { ElSkeleton, ElSkeletonDirective, ElSkeletonGroup } from './skeleton';

const meta: Meta<ElSkeleton> = {
  title: 'Components/Skeleton',
  component: ElSkeleton,
  argTypes: {
    variant: {
      control: 'select',
      options: ['text', 'circular', 'rectangular'],
    },
    animation: { control: 'boolean' },
    lines: { control: { type: 'number', min: 1, max: 8 } },
    width: { control: 'text' },
    height: { control: 'text' },
  },
  args: {
    variant: 'text',
    animation: true,
    lines: 1,
    width: '',
    height: '',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: {
      imports: [ElSkeleton],
    },
    template: `<el-skeleton
      [variant]="variant"
      [animation]="animation"
      [lines]="lines"
      [width]="width"
      [height]="height"
      style="max-width: 20rem"
    />`,
  }),
};

export default meta;
type Story = StoryObj<ElSkeleton>;

export const Text: Story = {};

export const Multiline: Story = {
  args: { lines: 3 },
};

export const Circular: Story = {
  args: { variant: 'circular' },
};

export const Rectangular: Story = {
  args: { variant: 'rectangular', height: '8rem' },
};

export const NoAnimation: Story = {
  args: { lines: 3, animation: false },
};

export const ProfileCard: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElSkeleton] },
    template: `
      <div style="display: flex; gap: 1rem; max-width: 20rem; align-items: flex-start;">
        <el-skeleton variant="circular" width="2.5rem" height="2.5rem" />
        <div style="flex: 1; display: flex; flex-direction: column; gap: 0.5rem;">
          <el-skeleton [lines]="2" />
          <el-skeleton variant="rectangular" height="4rem" />
        </div>
      </div>
    `,
  }),
};

export const OnHost: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [ElSkeletonDirective, ElButton, ElInput],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 20rem;">
        <el-button elSkeleton>Save changes</el-button>
        <el-input elSkeleton placeholder="Email" />
        <input
          elSkeleton
          type="text"
          placeholder="Native input"
          style="padding: 0.5rem 0.75rem; border-radius: 0.375rem; font: inherit;"
        />
        <button
          elSkeleton
          type="button"
          style="padding: 0.5rem 0.875rem; border-radius: 0.375rem;"
        >
          Native button
        </button>
        <div
          elSkeleton
          style="height: 4rem; border-radius: 0.5rem; padding: 0.75rem;"
        >
          Card body that will load
        </div>
      </div>
    `,
  }),
};

const groupCard = (attrs = '') => `
  <el-skeleton-group ${attrs} data-testid="group" style="max-width: 22rem;">
    <div style="display: flex; gap: 1rem; align-items: flex-start;">
      <el-skeleton variant="circular" width="2.5rem" height="2.5rem" />
      <div style="flex: 1; display: flex; flex-direction: column; gap: 0.5rem;">
        <el-skeleton [lines]="2" />
        <el-skeleton variant="rectangular" height="5rem" />
      </div>
    </div>
  </el-skeleton-group>
  <el-skeleton data-testid="single" style="display:block;max-width: 22rem;margin-top:1rem" />`;

/** Where the shared band starts, in group coordinates, as seen from one bar. */
const bandStart = (bar: Element) =>
  parseFloat(getComputedStyle(bar).backgroundPositionX) +
  parseFloat(getComputedStyle(bar).getPropertyValue('--el-skeleton-offset'));

/** One band crosses the avatar, the lines and the image in step. */
export const GroupSweep: Story = {
  name: 'Group sweep',
  render: () => ({
    moduleMetadata: { imports: [ElSkeleton, ElSkeletonGroup] },
    template: groupCard(),
  }),
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByTestId('group');
    const bars = [...group.querySelectorAll('.el-skeleton__bar')];
    await expect(bars).toHaveLength(4);
    await waitFor(() =>
      expect(getComputedStyle(bars[0]).getPropertyValue('--el-skeleton-offset')).not.toBe(''),
    );
    // Freeze the sweep mid-way so every bar reads the same moment.
    group.style.animationPlayState = 'paused';
    group.style.setProperty('animation-delay', '-0.8s');
    const starts = bars.map(bandStart);
    for (const start of starts) {
      await expect(start).toBeCloseTo(starts[0], 0);
    }
    // Each offset is the bar's distance from the group's left edge.
    const left = group.getBoundingClientRect().left;
    for (const bar of bars) {
      const offset = parseFloat(getComputedStyle(bar).getPropertyValue('--el-skeleton-offset'));
      await expect(offset).toBeCloseTo(bar.getBoundingClientRect().left - left, 0);
    }
    // Grouped skeletons drop their own shimmer; a single one keeps it.
    await expect(group.querySelector('.el-skeleton--animated')).toBeNull();
    const single = canvas.getByTestId('single').querySelector('.el-skeleton') as HTMLElement;
    await expect(single).toHaveClass('el-skeleton--animated');
    await expect(single).not.toHaveClass('el-skeleton--grouped');
    void canvasElement;
  },
};

/** Offsets are measured again after the group resizes. */
export const GroupSweepResize: Story = {
  name: 'Group sweep, resize',
  render: () => ({
    moduleMetadata: { imports: [ElSkeleton, ElSkeletonGroup] },
    template: groupCard(),
  }),
  play: async ({ canvas }) => {
    const group = canvas.getByTestId('group');
    const image = group.querySelectorAll('.el-skeleton__bar')[3] as HTMLElement;
    const offset = () =>
      parseFloat(getComputedStyle(image).getPropertyValue('--el-skeleton-offset'));
    await waitFor(() => expect(offset()).toBeGreaterThan(0));
    group.style.maxWidth = '14rem';
    group.style.paddingInlineStart = '2rem';
    await waitFor(() =>
      expect(offset()).toBeCloseTo(
        image.getBoundingClientRect().left - group.getBoundingClientRect().left,
        0,
      ),
    );
    await expect(getComputedStyle(group).getPropertyValue('--el-skeleton-group-width')).toBe(
      `${group.getBoundingClientRect().width}px`,
    );
  },
};

/** Right to left: the band travels from the right edge. */
export const GroupSweepRtl: Story = {
  name: 'Group sweep, right to left',
  render: () => ({
    moduleMetadata: { imports: [ElSkeleton, ElSkeletonGroup] },
    template: `<div dir="rtl">${groupCard()}</div>`,
  }),
  play: async ({ canvas }) => {
    const group = canvas.getByTestId('group');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!still) {
      await expect(getComputedStyle(group).animationDirection).toBe('reverse');
    }
  },
};

/** Reduced motion: flat bars, no sweep. */
export const GroupSweepReducedMotion: Story = {
  name: 'Group sweep, reduced motion',
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElSkeleton, ElSkeletonGroup] },
    template: groupCard(),
  }),
  play: async ({ canvas }) => {
    const group = canvas.getByTestId('group');
    await expect(group).toHaveClass('el-skeleton-group--still');
    await expect(getComputedStyle(group).animationName).toBe('none');
  },
};

/** `sweep` off: each skeleton keeps its own shimmer, as without a group. */
export const GroupWithoutSweep: Story = {
  name: 'Group without sweep',
  render: () => ({
    moduleMetadata: { imports: [ElSkeleton, ElSkeletonGroup] },
    template: groupCard('[sweep]="false"'),
  }),
  play: async ({ canvas }) => {
    const group = canvas.getByTestId('group');
    await expect(group.querySelector('.el-skeleton--grouped')).toBeNull();
    await expect(group.querySelectorAll('.el-skeleton--animated')).toHaveLength(3);
  },
};
