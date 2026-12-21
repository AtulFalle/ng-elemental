import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElBackground } from './background';

const section = `min-height:18rem;display:grid;place-content:center;text-align:center;border:1px solid var(--el-color-outline-variant);border-radius:0.75rem;background:var(--el-color-surface);color:var(--el-color-on-surface);font-family:var(--el-font-sans)`;

const meta: Meta<ElBackground> = {
  title: 'Motion/Background',
  component: ElBackground,
  argTypes: {
    preset: {
      control: 'select',
      options: ['dots', 'grid', 'aurora', 'particles'],
    },
    color: {
      control: 'select',
      options: ['primary', 'info', 'success', 'warning', 'error'],
    },
    fade: { control: 'select', options: ['none', 'radial', 'bottom'] },
    density: { control: { type: 'range', min: 0.25, max: 3, step: 0.25 } },
    speed: { control: { type: 'range', min: 0, max: 4, step: 0.5 } },
  },
  args: {
    preset: 'dots',
    color: 'info',
    density: 1,
    speed: 1,
    interactive: false,
    fade: 'none',
    links: true,
    paused: false,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElBackground] },
    template: `<section style="${section}">
      <el-background [preset]="preset" [color]="color" [density]="density" [speed]="speed" [interactive]="interactive" [fade]="fade" [links]="links" [paused]="paused" />
      <h2 style="margin:0">No invoices yet</h2>
      <p style="margin:0.5rem 0 0">Create one, or import them from a CSV file.</p>
    </section>`,
  }),
};

export default meta;
type Story = StoryObj<ElBackground>;

const host = (root: Element) =>
  root.querySelector('el-background') as HTMLElement;
const part = (root: Element, name: string) =>
  root.querySelector(`.el-background__${name}`) as HTMLElement;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Cheap fingerprint of what is on the canvas. */
function picture(root: Element): string {
  return (part(root, 'canvas') as HTMLCanvasElement).toDataURL();
}

function movePointer(root: Element, x: number, y: number): void {
  const area = root.querySelector('section') as HTMLElement;
  const box = area.getBoundingClientRect();
  area.dispatchEvent(
    new PointerEvent('pointermove', {
      bubbles: true,
      pointerType: 'mouse',
      clientX: box.left + x,
      clientY: box.top + y,
    }),
  );
}

export const Dots: Story = {
  play: async ({ canvas, canvasElement }) => {
    const el = host(canvasElement);
    await expect(el).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(el).pointerEvents).toBe('none');
    await waitFor(() => {
      const pattern = getComputedStyle(part(canvasElement, 'pattern'));
      expect(pattern.animationName).toMatch(/el-background-drift$/);
      expect(pattern.animationPlayState).toBe('running');
    });
    // Behind the plain heading, inside the section.
    const area = canvasElement.querySelector('section') as HTMLElement;
    await expect(getComputedStyle(area).isolation).toBe('isolate');
    await expect(getComputedStyle(area).position).toBe('relative');
    const heading = canvas.getByRole('heading', { name: 'No invoices yet' });
    const box = heading.getBoundingClientRect();
    await expect(document.elementFromPoint(box.left + 5, box.top + 5)).toBe(
      heading,
    );
    await expect(el.clientWidth).toBe(area.clientWidth);
    await expect(el.clientHeight).toBe(area.clientHeight);
  },
};

export const DotsInteractive: Story = {
  args: { interactive: true },
  play: async ({ canvasElement }) => {
    const light = part(canvasElement, 'light');
    await expect(getComputedStyle(light).opacity).toBe('0');
    await wait(50);
    movePointer(canvasElement, 120, 60);
    await waitFor(() => expect(getComputedStyle(light).opacity).toBe('1'));
    await expect(
      parseFloat(
        host(canvasElement).style.getPropertyValue('--el-background-x'),
      ),
    ).toBeCloseTo(119, -1);
    canvasElement
      .querySelector('section')
      ?.dispatchEvent(new PointerEvent('pointerleave'));
    await waitFor(() => expect(getComputedStyle(light).opacity).toBe('0'));
  },
};

export const Grid: Story = { args: { preset: 'grid', fade: 'radial' } };

export const GridInteractive: Story = {
  args: { preset: 'grid', interactive: true },
};

export const Aurora: Story = {
  args: { preset: 'aurora', fade: 'bottom' },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelectorAll('.el-background__band'),
    ).toHaveLength(3);
    await waitFor(() =>
      expect(
        getComputedStyle(part(canvasElement, 'band')).animationPlayState,
      ).toBe('running'),
    );
  },
};

export const Particles: Story = {
  args: { preset: 'particles' },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const before = picture(canvasElement);
      return wait(60).then(() =>
        expect(picture(canvasElement)).not.toBe(before),
      );
    });
  },
};

export const ParticlesInteractive: Story = {
  args: { preset: 'particles', interactive: true },
};

/** Scrolled out of view, nothing is drawn or animated. */
export const PausedOffScreen: Story = {
  args: { preset: 'particles' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElBackground] },
    template: `<div data-testid="scroller" style="height:20rem;overflow:auto">
      <section style="${section}"><el-background [preset]="preset" [color]="color" /><h2>No invoices yet</h2></section>
      <div style="height:60rem"></div>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const scroller = canvas.getByTestId('scroller');
    await waitFor(() =>
      expect(host(canvasElement)).not.toHaveClass('el-background--halted'),
    );
    scroller.scrollTop = 600;
    await waitFor(() =>
      expect(host(canvasElement)).toHaveClass('el-background--halted'),
    );
    await wait(50);
    const still = picture(canvasElement);
    await wait(150);
    await expect(picture(canvasElement)).toBe(still);
    scroller.scrollTop = 0;
    await waitFor(() => expect(picture(canvasElement)).not.toBe(still));
  },
};

export const Paused: Story = {
  args: { preset: 'dots', paused: true },
  play: async ({ canvasElement }) => {
    await expect(
      getComputedStyle(part(canvasElement, 'pattern')).animationPlayState,
    ).toBe('paused');
  },
};

export const DarkMode: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElBackground] },
    props: { presets: ['dots', 'grid', 'aurora', 'particles'] },
    template: `<div style="color-scheme:dark;display:grid;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr));gap:1rem;padding:1rem;background:var(--el-color-surface)">
      @for (preset of presets; track preset) {
        <section style="${section}"><el-background [preset]="preset" color="info" /><h2>{{ preset }}</h2></section>
      }
    </div>`,
  }),
};

const reduced = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

/** Drawn once: no frame loop, and the pointer does nothing. */
export const ReducedMotion: Story = {
  args: { preset: 'particles', interactive: true },
  decorators: [reduced],
  play: async ({ canvasElement }) => {
    const canvas = part(canvasElement, 'canvas') as HTMLCanvasElement;
    await waitFor(() =>
      expect(canvas.clientHeight * Math.min(devicePixelRatio, 2)).toBe(
        canvas.height,
      ),
    );
    const drawn = picture(canvasElement);
    const blank = document.createElement('canvas');
    blank.width = canvas.width;
    blank.height = canvas.height;
    await expect(drawn).not.toBe(blank.toDataURL());

    // Count frames asked for while it should be idle. A loop would ask for a
    // dozen; Angular's own scheduler may use one or two.
    const original = window.requestAnimationFrame;
    let frames = 0;
    window.requestAnimationFrame = (callback) => {
      frames++;
      return original.call(window, callback);
    };
    movePointer(canvasElement, 100, 100);
    await wait(200);
    window.requestAnimationFrame = original;
    await expect(frames).toBeLessThan(5);
    await expect(
      host(canvasElement).style.getPropertyValue('--el-background-x'),
    ).toBe('');
    await expect(picture(canvasElement)).toBe(drawn);
  },
};

export const ReducedMotionAurora: Story = {
  args: { preset: 'aurora' },
  decorators: [reduced],
  play: async ({ canvasElement }) => {
    await expect(
      getComputedStyle(part(canvasElement, 'band')).animationName,
    ).toBe('none');
  },
};
