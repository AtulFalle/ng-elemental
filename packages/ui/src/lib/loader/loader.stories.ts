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
    variant: {
      control: 'select',
      options: [
        'ring',
        'dots',
        'bars',
        'grid',
        'orbit',
        'infinity',
        'hourglass',
        'cradle',
        'cards',
        'halftone',
      ],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    state: {
      control: 'inline-radio',
      options: ['loading', 'success', 'error'],
    },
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
    state: 'loading',
    showLabel: false,
    decorative: false,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElLoader] },
    template: `<el-loader [variant]="variant" [size]="size" [color]="color" [speed]="speed" [label]="label" [state]="state" [showLabel]="showLabel" [decorative]="decorative" />`,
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

/** Two bodies circle a still centre on tilted paths, passing behind it. */
export const Orbit: Story = {
  args: { variant: 'orbit', size: 'lg' },
  play: async ({ canvasElement }) => {
    const centre = part(canvasElement, '.el-loader__centre');
    const body = part(canvasElement, '.el-loader__body--wide');
    await expect(getComputedStyle(body).offsetPath).toContain('path(');
    const [animation] = body.getAnimations();
    await expect(animation).toBeDefined();
    animation.pause();
    const duration = Number(animation.effect?.getTiming().duration);
    const zAt = (share: number) => {
      animation.currentTime = duration * share;
      return Number(getComputedStyle(body).zIndex);
    };
    const centreZ = Number(getComputedStyle(centre).zIndex);
    // Behind the centre on the far half of the lap, in front on the near half.
    await expect(zAt(0.25)).toBeLessThan(centreZ);
    await expect(zAt(0.75)).toBeGreaterThan(centreZ);
  },
};

/** At 16 px one larger body stays, so the look still reads. */
export const OrbitSmall: Story = {
  args: { variant: 'orbit', size: 'sm' },
  play: async ({ canvasElement }) => {
    await expect(
      getComputedStyle(part(canvasElement, '.el-loader__body--steep')).display,
    ).toBe('none');
    await expect(loader(canvasElement).getBoundingClientRect().width).toBe(16);
  },
};

/** A head with a fading tail runs along a figure of eight. */
export const InfinityLook: Story = {
  args: { variant: 'infinity', size: 'lg' },
  play: async ({ canvasElement }) => {
    const sparks =
      canvasElement.querySelectorAll<HTMLElement>('.el-loader__spark');
    await expect(sparks.length).toBe(12);
    const head = getComputedStyle(sparks[0]);
    const tip = getComputedStyle(sparks[11]);
    await expect(head.animationName).toMatch(/el-loader-trace$/);
    await expect(head.animationTimingFunction).toBe('linear');
    await expect(Number(head.opacity)).toBeGreaterThan(Number(tip.opacity));
    // The head and the lane share one path.
    const lane = part(canvasElement, '.el-loader__lane path').getAttribute('d');
    await expect(head.offsetPath).toContain(lane as string);
    // It moves.
    const first = sparks[0].getBoundingClientRect();
    await waitFor(() =>
      expect(sparks[0].getBoundingClientRect().x).not.toBe(first.x),
    );
  },
};

/** Pause every animation inside the canvas at the same share of its cycle. */
const seek = (root: Element, share: number) => {
  for (const animation of root.getAnimations({ subtree: true })) {
    const duration = Number(animation.effect?.getTiming().duration);
    animation.pause();
    animation.currentTime = duration * share;
  }
};

const box = (el: Element) => {
  const { x, y, width, height } = el.getBoundingClientRect();
  return [x, y, width, height].map((n) => Math.round(n * 10) / 10);
};

/** Sand runs into the bottom bulb, then the glass turns over and starts again. */
export const Hourglass: Story = {
  args: { variant: 'hourglass', size: 'lg' },
  play: async ({ canvasElement }) => {
    const top = part(canvasElement, '.el-loader__sand--top');
    const bottom = part(canvasElement, '.el-loader__sand--bottom');
    const glass = part(canvasElement, '.el-loader__glass');
    await expect(getComputedStyle(glass).animationName).toMatch(
      /el-loader-turn-over$/,
    );
    // Start of a cycle: the top bulb is full.
    seek(canvasElement, 0);
    const full = box(top);
    await expect(full[3]).toBeGreaterThan(10);
    await expect(bottom.getBoundingClientRect().height).toBeLessThan(0.5);
    // Half way: sand in both bulbs.
    seek(canvasElement, 0.4);
    await expect(top.getBoundingClientRect().height).toBeGreaterThan(1);
    await expect(top.getBoundingClientRect().height).toBeLessThan(full[3]);
    await expect(bottom.getBoundingClientRect().height).toBeGreaterThan(1);
    // End of a cycle, after the turn: the full bottom pile sits exactly where
    // the full top sand starts the next cycle.
    seek(canvasElement, 0.9999);
    await expect(top.getBoundingClientRect().height).toBeLessThan(0.5);
    const turned = box(bottom);
    for (let i = 0; i < 4; i++) {
      await expect(Math.abs(turned[i] - full[i])).toBeLessThan(0.6);
    }
  },
};

/** Five balls; the outer ones swing out in turn like pendulums. */
export const Cradle: Story = {
  args: { variant: 'cradle', size: 'lg' },
  play: async ({ canvasElement }) => {
    const pendulums = canvasElement.querySelectorAll<HTMLElement>(
      '.el-loader__pendulum',
    );
    await expect(pendulums.length).toBe(5);
    // The middle three have no animation.
    for (const i of [1, 2, 3]) {
      await expect(getComputedStyle(pendulums[i]).animationName).toBe('none');
    }
    const angle = (el: HTMLElement) => {
      const m = new DOMMatrix(getComputedStyle(el).transform);
      return Math.abs((Math.atan2(m.b, m.a) * 180) / Math.PI);
    };
    // The last ball swings up in the first quarter of the cycle. Like a
    // pendulum it is fastest at the bottom: half the time covers far more
    // than half the angle.
    seek(canvasElement, 0.25);
    const peak = angle(pendulums[4]);
    await expect(peak).toBeGreaterThan(15);
    seek(canvasElement, 0.125);
    await expect(angle(pendulums[4])).toBeGreaterThan(peak * 0.6);
    // And slowest at the top: the last tenth of the rise covers little.
    seek(canvasElement, 0.225);
    await expect(angle(pendulums[4])).toBeGreaterThan(peak * 0.95);
    // The first ball waits while the last is out, then takes its turn.
    seek(canvasElement, 0.25);
    await expect(angle(pendulums[0])).toBe(0);
    seek(canvasElement, 0.75);
    await expect(angle(pendulums[0])).toBeGreaterThan(15);
    await expect(angle(pendulums[4])).toBe(0);
  },
};

/** A stack of three cards: the front one moves to the back. */
export const Cards: Story = {
  args: { variant: 'cards', size: 'lg' },
  play: async ({ canvasElement }) => {
    const cards =
      canvasElement.querySelectorAll<HTMLElement>('.el-loader__card');
    await expect(cards.length).toBe(3);
    const front = () =>
      [...cards].reduce((a, b) =>
        Number(getComputedStyle(b).zIndex) > Number(getComputedStyle(a).zIndex)
          ? b
          : a,
      );
    // Between moves the stack has one card per place, front card on top.
    seek(canvasElement, 0.1);
    const zs = [...cards].map((c) => Number(getComputedStyle(c).zIndex));
    await expect(new Set(zs).size).toBe(3);
    const first = front();
    // One third later the next card is in front and the first is at the back.
    seek(canvasElement, 0.1 + 1 / 3);
    await expect(front()).not.toBe(first);
    await expect(Number(getComputedStyle(first).zIndex)).toBe(Math.min(...zs));
  },
};

const inked = (canvas: HTMLCanvasElement) => {
  const context = canvas.getContext('2d') as CanvasRenderingContext2D;
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  let count = 0;
  let r = 0;
  let g = 0;
  let b = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 200) {
      count++;
      r = data[i - 3];
      g = data[i - 2];
      b = data[i - 1];
    }
  }
  return { count, rgb: `rgb(${r}, ${g}, ${b})`, data: [...data] };
};

/**
 * A blob drawn as a grid of dots whose size follows its shape. Canvas, with
 * an SVG still frame underneath for the server and reduced motion.
 */
export const Halftone: Story = {
  args: { variant: 'halftone', size: 'lg' },
  play: async ({ canvasElement }) => {
    const still = part(canvasElement, '.el-loader-halftone__still');
    const circles = still.querySelectorAll('circle');
    await expect(circles.length).toBeGreaterThan(20);
    // Different sizes: the dots follow the blob.
    const radii = new Set([...circles].map((c) => c.getAttribute('r')));
    await expect(radii.size).toBeGreaterThan(5);
    const canvas = part(
      canvasElement,
      '.el-loader-halftone__canvas',
    ) as HTMLCanvasElement;
    // Sized for the device pixel ratio.
    await expect(canvas.width).toBe(
      Math.round(56 * Math.min(devicePixelRatio || 1, 3)),
    );
    // Once the canvas has drawn, the still frame under it hides.
    await waitFor(() =>
      expect(getComputedStyle(still).visibility).toBe('hidden'),
    );
    await expect(inked(canvas).count).toBeGreaterThan(50);
    // The blob moves.
    const first = inked(canvas).data;
    await waitFor(() =>
      expect(inked(canvas).data.some((v, i) => v !== first[i])).toBe(true),
    );
  },
};

/** The canvas follows a colour change, such as a theme switch, without a reload. */
export const HalftoneColor: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElLoader] },
    template: `<div id="ink" style="color: rgb(0, 0, 0)"><el-loader variant="halftone" size="lg" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = part(
      canvasElement,
      '.el-loader-halftone__canvas',
    ) as HTMLCanvasElement;
    await waitFor(() => expect(inked(canvas).rgb).toBe('rgb(0, 0, 0)'));
    part(canvasElement, '#ink').style.color = 'rgb(255, 0, 0)';
    await waitFor(() => expect(inked(canvas).rgb).toBe('rgb(255, 0, 0)'));
  },
};

/** Four at the large size on one page each draw their own blob. */
export const HalftoneFour: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElLoader] },
    template: `
      <div style="display:flex;gap:2rem">
        <el-loader variant="halftone" size="lg" />
        <el-loader variant="halftone" size="lg" color="primary" />
        <el-loader variant="halftone" size="lg" [speed]="2" />
        <el-loader variant="halftone" size="lg" color="success" />
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvases = canvasElement.querySelectorAll<HTMLCanvasElement>(
      '.el-loader-halftone__canvas',
    );
    await expect(canvases.length).toBe(4);
    for (const canvas of canvases) {
      await waitFor(() => expect(inked(canvas).count).toBeGreaterThan(50));
    }
  },
};

const offset = (el: Element) =>
  Number(getComputedStyle(el).strokeDashoffset.replace('px', ''));

/**
 * `state="success"`: the ring runs on to a full circle and a check draws in;
 * the label changes to `successLabel` in the same status region.
 */
export const Success: Story = {
  render: () => {
    const state = signal<'loading' | 'success' | 'error'>('loading');
    return {
      props: {
        state,
        set: (next: 'loading' | 'success' | 'error') => state.set(next),
      },
      moduleMetadata: { imports: [ElLoader] },
      template: `
        <div style="display:flex;gap:1rem;align-items:center;font:1rem/1.5 var(--el-font-sans)">
          <el-loader size="lg" showLabel label="Saving" successLabel="Saved" errorLabel="Not saved" [state]="state()" />
          <button type="button" (click)="set('success')">Succeed</button>
          <button type="button" (click)="set('error')">Fail</button>
          <button type="button" (click)="set('loading')">Again</button>
        </div>`,
    };
  },
  play: async ({ canvasElement }) => {
    const host = loader(canvasElement);
    const label = part(canvasElement, '.el-loader__label');
    const check = part(canvasElement, '.el-loader__mark-check');
    const cross = part(canvasElement, '.el-loader__mark-cross');
    const ring = part(canvasElement, '.el-loader__mark-ring');
    const button = (name: string) =>
      [...canvasElement.querySelectorAll('button')].find(
        (b) => b.textContent?.trim() === name,
      ) as HTMLButtonElement;
    await expect(offset(check)).toBe(1);
    const records: MutationRecord[] = [];
    const observer = new MutationObserver((list) => records.push(...list));
    observer.observe(label, {
      subtree: true,
      childList: true,
      characterData: true,
    });

    button('Succeed').click();
    await waitFor(() => expect(label.textContent?.trim()).toBe('Saved'));
    await expect(host.classList).toContain('el-loader--success');
    await expect(host.getAttribute('role')).toBe('status');
    // The ring closes, then the check draws; the cross stays hidden.
    await waitFor(() => expect(offset(ring)).toBe(0), { timeout: 2000 });
    await waitFor(() => expect(offset(check)).toBe(0), { timeout: 2000 });
    await expect(offset(cross)).toBe(1);
    // The loop under the mark is paused.
    await expect(
      getComputedStyle(part(canvasElement, '.el-loader__arc'))
        .animationPlayState,
    ).toBe('paused');
    // One change, one text update.
    await expect(records.length).toBe(1);

    // Back to loading in the middle of the error transition.
    button('Fail').click();
    await waitFor(() => expect(label.textContent?.trim()).toBe('Not saved'));
    button('Again').click();
    await waitFor(() => expect(label.textContent?.trim()).toBe('Saving'));
    await waitFor(() => expect(offset(cross)).toBe(1), { timeout: 2000 });
    await waitFor(() => expect(offset(check)).toBe(1), { timeout: 2000 });
    await expect(
      getComputedStyle(part(canvasElement, '.el-loader__arc'))
        .animationPlayState,
    ).toBe('running');
    await expect(records.length).toBe(3);
    observer.disconnect();
  },
};

/** The error mark is a cross, so the state does not rest on colour alone. */
export const ErrorState: Story = {
  args: { variant: 'dots', state: 'error', showLabel: true, label: 'Sending' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElLoader] },
    template: `<el-loader [variant]="variant" [state]="state" [showLabel]="showLabel" [label]="label" errorLabel="Not sent" />`,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(offset(part(canvasElement, '.el-loader__mark-cross'))).toBe(0),
    );
    await expect(offset(part(canvasElement, '.el-loader__mark-check'))).toBe(1);
    await expect(
      part(canvasElement, '.el-loader__label').textContent?.trim(),
    ).toBe('Not sent');
    // Other looks cross-fade: the dots are hidden behind the mark.
    await waitFor(() =>
      expect(
        getComputedStyle(part(canvasElement, '.el-loader__dot')).opacity,
      ).toBe('0'),
    );
  },
};

/** Reduced motion: the mark appears at once, with a fade under 150 ms. */
export const ReducedMotionResult: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  args: { state: 'success', size: 'lg' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElLoader] },
    template: `<el-loader [state]="state" [size]="size" />`,
  }),
  play: async ({ canvasElement }) => {
    const check = part(canvasElement, '.el-loader__mark-check');
    await expect(getComputedStyle(check).transitionProperty).toBe('none');
    await expect(offset(check)).toBe(0);
    const mark = getComputedStyle(part(canvasElement, '.el-loader__mark'));
    await expect(parseFloat(mark.transitionDuration)).toBeLessThan(0.15);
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
      variants: [
        'ring',
        'dots',
        'bars',
        'grid',
        'orbit',
        'infinity',
        'hourglass',
        'cradle',
        'cards',
        'halftone',
      ],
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
    await expect(canvasElement.querySelectorAll('el-loader').length).toBe(30);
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
    props: {
      variants: [
        'ring',
        'dots',
        'bars',
        'grid',
        'orbit',
        'infinity',
        'hourglass',
        'cradle',
        'cards',
        'halftone',
      ],
    },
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
      '.el-loader__body',
      '.el-loader__spark',
      '.el-loader__glass',
      '.el-loader__sand--top',
      '.el-loader__pendulum--start',
      '.el-loader__card',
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
    // One orbit body rests in front of the centre and one behind it.
    const centre = Number(
      getComputedStyle(part(canvasElement, '.el-loader__centre')).zIndex,
    );
    const z = (selector: string) =>
      Number(getComputedStyle(part(canvasElement, selector)).zIndex);
    await expect(z('.el-loader__body--wide')).toBeGreaterThan(centre);
    await expect(z('.el-loader__body--steep')).toBeLessThan(centre);
    // The hourglass rests half run through, upright, with sand falling.
    const top = part(canvasElement, '.el-loader__sand--top');
    const bottom = part(canvasElement, '.el-loader__sand--bottom');
    await expect(top.getBoundingClientRect().height).toBeGreaterThan(0);
    await expect(bottom.getBoundingClientRect().height).toBeGreaterThan(0);
    await expect(
      getComputedStyle(part(canvasElement, '.el-loader__stream')).opacity,
    ).toBe('1');
    // The cradle holds its first ball out; the rest hang straight.
    const pendulums = canvasElement.querySelectorAll<HTMLElement>(
      '.el-loader__pendulum',
    );
    await expect(getComputedStyle(pendulums[0]).transform).not.toBe('none');
    await expect(getComputedStyle(pendulums[4]).transform).toBe('none');
    // The cards rest as a stack: front card on top and fully opaque.
    const cards =
      canvasElement.querySelectorAll<HTMLElement>('.el-loader__card');
    await expect(Number(getComputedStyle(cards[0]).zIndex)).toBeGreaterThan(
      Number(getComputedStyle(cards[2]).zIndex),
    );
    await expect(Number(getComputedStyle(cards[0]).opacity)).toBe(1);
    // The halftone shows its SVG still frame and no canvas.
    await expect(
      canvasElement.querySelector('.el-loader-halftone__canvas'),
    ).toBeNull();
    const still = part(canvasElement, '.el-loader-halftone__still');
    await expect(getComputedStyle(still).visibility).toBe('visible');
    await expect(still.querySelectorAll('circle').length).toBeGreaterThan(5);
  },
};
