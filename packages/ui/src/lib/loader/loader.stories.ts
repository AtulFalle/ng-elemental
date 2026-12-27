import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElLoader } from './loader';

const meta: Meta<ElLoader> = {
  title: 'Motion/Loader',
  component: ElLoader,
  argTypes: {
    variant: { control: 'select', options: ['ring', 'dots', 'bars', 'grid'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    color: {
      control: 'select',
      options: [undefined, 'primary', 'info', 'success', 'warning', 'error'],
    },
    speed: { control: { type: 'range', min: 0.25, max: 3, step: 0.25 } },
  },
  args: {
    variant: 'ring',
    size: 'md',
    color: undefined,
    speed: 1,
    label: 'Loading',
    showLabel: false,
    decorative: false,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElLoader] },
    template: `<el-loader [variant]="variant" [size]="size" [color]="color" [speed]="speed" [label]="label" [showLabel]="showLabel" [decorative]="decorative" />`,
  }),
};

export default meta;
type Story = StoryObj<ElLoader>;

const loader = (root: Element, index = 0) =>
  root.querySelectorAll('el-loader')[index] as HTMLElement;
const part = (root: Element, selector: string) =>
  root.querySelector(selector) as HTMLElement;

/** The default: a turning arc, announced as "Loading". */
export const Ring: Story = {
  play: async ({ canvasElement }) => {
    const host = loader(canvasElement);
    await expect(host.getAttribute('role')).toBe('status');
    await expect(host.textContent?.trim()).toBe('Loading');
    await expect(
      part(canvasElement, '.el-loader__drawing').getAttribute('aria-hidden'),
    ).toBe('true');
    await expect(host.getBoundingClientRect().width).toBe(32);
    const arc = getComputedStyle(part(canvasElement, '.el-loader__arc'));
    await expect(arc.animationName).toMatch(/el-loader-turn$/);
    await expect(arc.animationTimingFunction).toBe('linear');
    await expect(arc.animationIterationCount).toBe('infinite');
    // The arc turns: its transform changes between two frames.
    const first = arc.transform;
    await waitFor(() =>
      expect(
        getComputedStyle(part(canvasElement, '.el-loader__arc')).transform,
      ).not.toBe(first),
    );
  },
};

/** Three dots jump one after another. */
export const Dots: Story = {
  args: { variant: 'dots' },
  play: async ({ canvasElement }) => {
    const dots = canvasElement.querySelectorAll<HTMLElement>('.el-loader__dot');
    await expect(dots.length).toBe(3);
    const delays = [...dots].map((dot) => getComputedStyle(dot).animationDelay);
    await expect(new Set(delays).size).toBe(3);
    await expect(getComputedStyle(dots[0]).animationName).toMatch(
      /el-loader-jump$/,
    );
  },
};

/** Five bars swell in a wave from the start side. */
export const Bars: Story = {
  args: { variant: 'bars' },
  play: async ({ canvasElement }) => {
    const bars = canvasElement.querySelectorAll<HTMLElement>('.el-loader__bar');
    await expect(bars.length).toBe(5);
    await expect(getComputedStyle(bars[0]).animationName).toMatch(
      /el-loader-swell$/,
    );
    // Each bar starts later in the wave than the one before it.
    const delays = [...bars].map((bar) =>
      parseFloat(getComputedStyle(bar).animationDelay),
    );
    for (let i = 1; i < delays.length; i++) {
      await expect(delays[i]).toBeGreaterThan(delays[i - 1]);
    }
  },
};

/** A 5 × 5 grid lights up in rings from the centre. */
export const Grid: Story = {
  args: { variant: 'grid', size: 'lg' },
  play: async ({ canvasElement }) => {
    const cells =
      canvasElement.querySelectorAll<HTMLElement>('.el-loader__cell');
    await expect(cells.length).toBe(25);
    const ring = (i: number) =>
      cells[i].style.getPropertyValue('--el-loader-i');
    // Centre, its neighbour, a corner.
    await expect(ring(12)).toBe('0');
    await expect(ring(13)).toBe('1');
    await expect(ring(0)).toBe('2');
    await expect(loader(canvasElement).getBoundingClientRect().width).toBe(56);
  },
};

/** 16, 32 and 56 px. The small one sits in a line of text. */
export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElLoader] },
    template: `
      <div style="display:flex;gap:2rem;align-items:center">
        <el-loader size="sm" />
        <el-loader size="md" />
        <el-loader size="lg" />
      </div>
      <p style="font:1rem/1.5 var(--el-font-sans)">Syncing 3 calendars <el-loader size="sm" label="Syncing calendars" /></p>`,
  }),
  play: async ({ canvasElement }) => {
    const widths = [0, 1, 2].map(
      (i) => loader(canvasElement, i).getBoundingClientRect().width,
    );
    await expect(widths).toEqual([16, 32, 56]);
  },
};

/** Every look at each size, for a quick visual check. */
export const AllLooks: Story = {
  render: () => ({
    props: {
      variants: ['ring', 'dots', 'bars', 'grid'],
      sizes: ['sm', 'md', 'lg'],
    },
    moduleMetadata: { imports: [ElLoader] },
    template: `
      <div style="display:grid;grid-template-columns:repeat(3,auto);gap:2rem 3rem;align-items:center;justify-content:start">
        @for (variant of variants; track variant) {
          @for (size of sizes; track size) {
            <el-loader [variant]="variant" [size]="size" />
          }
        }
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('el-loader').length).toBe(12);
  },
};

/** showLabel shows the text: beside the small size, under the others. */
export const WithLabel: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElLoader] },
    template: `
      <div style="display:flex;gap:3rem;align-items:center;font:1rem/1.5 var(--el-font-sans)">
        <el-loader size="sm" showLabel label="Saving draft" />
        <el-loader variant="dots" showLabel label="Loading invoices" />
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const small = loader(canvasElement, 0);
    const medium = loader(canvasElement, 1);
    await expect(getComputedStyle(small).flexDirection).toBe('row');
    await expect(getComputedStyle(medium).flexDirection).toBe('column');
    const label = medium.querySelector('.el-loader__label') as HTMLElement;
    await expect(label.getBoundingClientRect().width).toBeGreaterThan(50);
    await expect(label.textContent?.trim()).toBe('Loading invoices');
  },
};

/** Colour roles; unset follows the text colour. */
export const Colors: Story = {
  render: () => ({
    props: { colors: ['primary', 'info', 'success', 'warning', 'error'] },
    moduleMetadata: { imports: [ElLoader] },
    template: `
      <div style="display:flex;gap:1.5rem;align-items:center;color:var(--el-color-on-surface)">
        <el-loader />
        @for (color of colors; track color) {
          <el-loader [color]="color" />
        }
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const plain = loader(canvasElement, 0);
    const primary = loader(canvasElement, 1);
    await expect(plain.style.getPropertyValue('--el-loader-color')).toBe('');
    await expect(primary.style.getPropertyValue('--el-loader-color')).toBe(
      'var(--el-color-primary)',
    );
    await expect(getComputedStyle(primary).color).not.toBe(
      getComputedStyle(plain).color,
    );
  },
};

/** Inside a control that announces itself: no status role, no label. */
export const Decorative: Story = {
  args: { decorative: true, size: 'sm' },
  play: async ({ canvasElement }) => {
    const host = loader(canvasElement);
    await expect(host.hasAttribute('role')).toBe(false);
    await expect(host.getAttribute('aria-hidden')).toBe('true');
    await expect(host.querySelector('.el-loader__label')).toBeNull();
  },
};

/**
 * Changing `label` changes the text of the status region once; the drawing
 * never adds text, so the loop is not announced.
 */
export const ChangingLabel: Story = {
  render: () => {
    const label = signal('Uploading 3 files');
    return {
      props: { label, next: () => label.set('Checking for viruses') },
      moduleMetadata: { imports: [ElLoader] },
      template: `
        <div style="display:flex;gap:1rem;align-items:center">
          <el-loader showLabel [label]="label()" />
          <button type="button" (click)="next()">Next step</button>
        </div>`,
    };
  },
  play: async ({ canvasElement }) => {
    const host = loader(canvasElement);
    const status = host.querySelector('.el-loader__label') as HTMLElement;
    const records: MutationRecord[] = [];
    const observer = new MutationObserver((list) => records.push(...list));
    observer.observe(host, {
      subtree: true,
      childList: true,
      characterData: true,
    });
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(records.length).toBe(0);
    part(canvasElement, 'button').click();
    await waitFor(() =>
      expect(status.textContent?.trim()).toBe('Checking for viruses'),
    );
    // The same node is updated, so the region is not re-created.
    await expect(host.querySelector('.el-loader__label')).toBe(status);
    observer.disconnect();
  },
};

/** Several on one page keep their own speed and colour. */
export const SeveralOnOnePage: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElLoader] },
    template: `
      <div style="display:flex;gap:2rem;align-items:center">
        <el-loader color="info" />
        <el-loader color="warning" [speed]="2" />
        <el-loader variant="bars" color="success" [speed]="0.5" />
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const duration = (i: number) =>
      getComputedStyle(
        loader(canvasElement, i).querySelector(
          '.el-loader__arc, .el-loader__bar',
        ) as HTMLElement,
      ).animationDuration;
    await expect(duration(0)).toBe('0.9s');
    await expect(duration(1)).toBe('0.45s');
    await expect(duration(2)).toBe('2s');
  },
};

/** Reduced motion: no loop, one still frame, the label still there. */
export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    props: { variants: ['ring', 'dots', 'bars', 'grid'] },
    moduleMetadata: { imports: [ElLoader] },
    template: `
      <div style="display:flex;gap:2rem;align-items:center">
        @for (variant of variants; track variant) {
          <el-loader [variant]="variant" />
        }
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    for (const host of canvasElement.querySelectorAll('el-loader')) {
      await expect(host.classList).toContain('el-loader--still');
      await expect(host.getAttribute('role')).toBe('status');
      await expect(host.textContent?.trim()).toBe('Loading');
    }
    for (const selector of [
      '.el-loader__arc',
      '.el-loader__dot',
      '.el-loader__bar',
      '.el-loader__cell',
    ]) {
      await expect(
        getComputedStyle(part(canvasElement, selector)).animationName,
      ).toBe('none');
    }
    // The still dots fade from the first to the last, so they read as "…".
    const dots = canvasElement.querySelectorAll<HTMLElement>('.el-loader__dot');
    await expect(Number(getComputedStyle(dots[0]).opacity)).toBeGreaterThan(
      Number(getComputedStyle(dots[2]).opacity),
    );
  },
};
