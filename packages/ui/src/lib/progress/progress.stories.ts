import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElProgress } from './progress';
import { ElProgressCircle } from './progress-circle';

const meta: Meta<ElProgress> = {
  title: 'Components/Progress',
  component: ElProgress,
  argTypes: {
    value: { control: { type: 'number', min: 0, max: 100 } },
    max: { control: { type: 'number', min: 1 } },
    indeterminate: { control: 'boolean' },
    showValue: { control: 'boolean' },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  args: {
    value: 42,
    max: 100,
    indeterminate: false,
    showValue: false,
    size: 'md',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: {
      imports: [ElProgress],
    },
    template: `<el-progress
      [value]="value"
      [max]="max"
      [indeterminate]="indeterminate"
      [showValue]="showValue"
      [size]="size"
      style="max-width: 20rem"
    />`,
  }),
};

export default meta;
type Story = StoryObj<ElProgress>;

export const Line: Story = {};

export const LineWithValue: Story = {
  args: { showValue: true, value: 68 },
};

export const LineIndeterminate: Story = {
  args: { indeterminate: true },
};

export const LineSizes: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElProgress] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 20rem">
        <el-progress size="sm" [value]="40" showValue />
        <el-progress size="md" [value]="60" showValue />
        <el-progress size="lg" [value]="80" showValue />
      </div>
    `,
  }),
};

export const Circle: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElProgressCircle] },
    template: `<el-progress-circle
      [value]="value"
      [max]="max"
      [indeterminate]="indeterminate"
      [showValue]="showValue"
      [size]="size"
    />`,
  }),
  args: { value: 72, showValue: true },
};

export const CircleIndeterminate: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElProgressCircle] },
    template: `<el-progress-circle indeterminate size="lg" />`,
  }),
};

export const CircleSizes: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElProgressCircle] },
    template: `
      <div style="display: flex; align-items: center; gap: 1.5rem">
        <el-progress-circle size="sm" [value]="40" showValue />
        <el-progress-circle size="md" [value]="60" showValue />
        <el-progress-circle size="lg" [value]="80" showValue />
      </div>
    `,
  }),
};

function luminance(rgb: string): number {
  const [r, g, b] = (rgb.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
    const c = Number(v) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Background the circle sits on: the first ancestor with a solid colour. */
function backdrop(element: Element): string {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const color = getComputedStyle(node).backgroundColor;
    if (!/rgba\(.*, 0\)$/.test(color) && color !== 'transparent') {
      return color;
    }
  }
  return 'rgb(255, 255, 255)';
}

const circles = (root: Element) =>
  [...root.querySelectorAll('el-progress-circle')] as HTMLElement[];
const liquidOf = (host: Element) =>
  host.querySelector('.el-progress-circle__liquid') as HTMLElement;
const vesselOf = (host: Element) =>
  host.querySelector('.el-progress-circle__vessel') as HTMLElement;

/** variant="liquid": the circle fills up to the value, with a slow wave. */
export const CircleLiquid: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElProgressCircle] },
    template: `
      <div style="display: flex; align-items: center; gap: 1.5rem; padding: 1rem; background: var(--el-color-surface)">
        <el-progress-circle variant="liquid" size="sm" [value]="30" showValue />
        <el-progress-circle variant="liquid" [value]="50" showValue />
        <el-progress-circle variant="liquid" size="lg" [value]="72" showValue />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const [, md, lg] = circles(canvasElement);
    // Same role and values as the ring.
    await expect(lg.getAttribute('role')).toBe('progressbar');
    await expect(lg.getAttribute('aria-valuenow')).toBe('72');
    await expect(lg.querySelector('svg')).toBeNull();
    // The wave turns.
    const liquid = getComputedStyle(liquidOf(lg));
    await expect(liquid.animationName).toMatch(/el-progress-circle-wave$/);
    // The surface sits at the value: half full puts the liquid's top edge at
    // the vertical middle of the circle, give or take the wave.
    const vessel = vesselOf(md).getBoundingClientRect();
    const top = liquidOf(md).getBoundingClientRect().top;
    const middle = vessel.top + vessel.height / 2;
    await expect(Math.abs(top - middle)).toBeLessThan(vessel.height * 0.2);
    // The number keeps 4.5:1 above and below the surface.
    const [above, below] = [
      ...lg.querySelectorAll<HTMLElement>('.el-progress-circle__label'),
    ];
    await expect(below.getAttribute('class')).toContain('--on-liquid');
    await expect(
      contrast(getComputedStyle(above).color, backdrop(lg)),
    ).toBeGreaterThanOrEqual(4.5);
    await expect(
      contrast(getComputedStyle(below).color, liquid.backgroundColor),
    ).toBeGreaterThanOrEqual(4.5);
    // The whole drawing, both numbers included, is hidden from screen readers.
    await expect(vesselOf(lg).getAttribute('aria-hidden')).toBe('true');
  },
};

/** 0 is empty and 100 is full; neither shows a wave. */
export const CircleLiquidEnds: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElProgressCircle] },
    template: `
      <div style="display: flex; align-items: center; gap: 1.5rem">
        <el-progress-circle variant="liquid" size="lg" [value]="0" showValue />
        <el-progress-circle variant="liquid" size="lg" [value]="100" showValue />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const [empty, full] = circles(canvasElement);
    for (const host of [empty, full]) {
      await expect(getComputedStyle(liquidOf(host)).animationName).toBe('none');
    }
    const box = (host: HTMLElement) => vesselOf(host).getBoundingClientRect();
    // Empty: the surface is below the circle. Full: above it.
    await expect(liquidOf(empty).getBoundingClientRect().top).toBeGreaterThan(
      box(empty).bottom,
    );
    await expect(liquidOf(full).getBoundingClientRect().top).toBeLessThan(
      box(full).top,
    );
  },
};

/** A new value moves the level with a short glide. */
export const CircleLiquidValueChange: Story = {
  render: () => {
    const value = signal(20);
    return {
      props: { value, fill: () => value.set(80) },
      moduleMetadata: { imports: [ElProgressCircle] },
      template: `
        <div style="display: flex; align-items: center; gap: 1.5rem">
          <el-progress-circle variant="liquid" size="lg" [value]="value()" showValue />
          <button type="button" (click)="fill()">Upload more</button>
        </div>
      `,
    };
  },
  play: async ({ canvasElement }) => {
    const [host] = circles(canvasElement);
    const liquid = liquidOf(host);
    await expect(getComputedStyle(liquid).transitionProperty).toBe('translate');
    const before = liquid.getBoundingClientRect().top;
    (canvasElement.querySelector('button') as HTMLElement).click();
    await waitFor(() => expect(host.getAttribute('aria-valuenow')).toBe('80'));
    await waitFor(() =>
      expect(
        liquid.getAnimations().some((a) => a instanceof CSSTransition),
      ).toBe(true),
    );
    await waitFor(
      () =>
        expect(liquid.getBoundingClientRect().top).toBeLessThan(before - 10),
      { timeout: 2000 },
    );
  },
};

/** Reduced motion: a flat surface, and a new value jumps into place. */
export const CircleLiquidReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElProgressCircle] },
    template: `<el-progress-circle variant="liquid" size="lg" [value]="64" showValue />`,
  }),
  play: async ({ canvasElement }) => {
    const style = getComputedStyle(liquidOf(circles(canvasElement)[0]));
    await expect(style.animationName).toBe('none');
    await expect(style.transitionDuration).toBe('0s');
    // Not turned, so the top edge is the square's flat side.
    await expect(style.rotate).toMatch(/^(none|0deg)$/);
  },
};

/** The ring stays the default, and indeterminate ignores liquid. */
export const CircleRingUnchanged: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElProgressCircle] },
    template: `
      <el-progress-circle [value]="40" showValue />
      <el-progress-circle variant="liquid" indeterminate />
    `,
  }),
  play: async ({ canvasElement }) => {
    const [ring, busy] = circles(canvasElement);
    await expect(ring.querySelector('svg')).not.toBeNull();
    await expect(ring.querySelector('.el-progress-circle__vessel')).toBeNull();
    await expect(busy.querySelector('svg')).not.toBeNull();
    await expect(busy.hasAttribute('aria-valuenow')).toBe(false);
  },
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    moduleMetadata: { imports: [ElProgress, ElProgressCircle] },
    template: `<div style="display: flex; flex-direction: column; gap: 1rem; max-width: 20rem">
      <el-progress [value]="68" showValue />
      <el-progress indeterminate />
      <el-progress-circle [value]="72" showValue />
    </div>`,
  }),
  play: async ({ canvas, step }) => {
    await step('Determinate line exposes values', async () => {
      const bars = canvas.getAllByRole('progressbar');
      const line = bars[0];
      await expect(line).toHaveAttribute('aria-valuenow', '68');
      await expect(line).toHaveAttribute('aria-valuemax', '100');
    });

    await step('Indeterminate omits value', async () => {
      const indeterminate = canvas.getAllByRole('progressbar')[1];
      await expect(indeterminate).not.toHaveAttribute('aria-valuenow');
    });

    await step('Circle exposes values', async () => {
      const circle = canvas.getAllByRole('progressbar')[2];
      await expect(circle).toHaveAttribute('aria-valuenow', '72');
    });
  },
};
