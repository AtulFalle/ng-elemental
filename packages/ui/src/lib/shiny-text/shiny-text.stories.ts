import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElShinyText } from './shiny-text';

const meta: Meta<ElShinyText> = {
  title: 'Motion/Shiny Text',
  component: ElShinyText,
  argTypes: {
    variant: { control: 'select', options: ['shine', 'gradient'] },
    speed: { control: { type: 'range', min: 1, max: 12, step: 0.5 } },
  },
  args: {
    variant: 'shine',
    speed: 3,
    colors: ['info', 'success', 'warning'],
    disabled: false,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElShinyText] },
    template: `<p style="margin:0;font:600 2rem/1.3 var(--el-font-sans)"><el-shiny-text [variant]="variant" [speed]="speed" [colors]="colors" [disabled]="disabled">Ship faster with fewer files</el-shiny-text></p>`,
  }),
};

export default meta;
type Story = StoryObj<ElShinyText>;

const host = (root: Element) =>
  root.querySelector('el-shiny-text') as HTMLElement;

/** Rendered colour of a CSS colour expression, as rgb(). */
function resolve(root: Element, value: string): string {
  const probe = document.createElement('span');
  probe.style.color = value;
  root.appendChild(probe);
  const out = getComputedStyle(probe).color;
  probe.remove();
  return out;
}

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

export const Shine: Story = {
  play: async ({ canvasElement }) => {
    const style = getComputedStyle(host(canvasElement));
    await expect(style.animationName).toMatch(/el-shiny-text-sweep$/);
    await expect(style.animationDuration).toBe('3s');
    await expect(style.backgroundClip).toBe('text');
    await expect(style.backgroundImage).toContain('linear-gradient');
    // Real text, read once.
    await expect(host(canvasElement).textContent).toBe(
      'Ship faster with fewer files',
    );
    // The band moves: the animated position changes between two frames.
    const x1 = style.getPropertyValue('--el-shiny-text-x');
    await waitFor(() =>
      expect(
        getComputedStyle(host(canvasElement)).getPropertyValue(
          '--el-shiny-text-x',
        ),
      ).not.toBe(x1),
    );
  },
};

export const Gradient: Story = {
  args: { variant: 'gradient', speed: 6 },
  play: async ({ canvasElement }) => {
    const el = host(canvasElement);
    await expect(el.style.getPropertyValue('--el-shiny-text-colors')).toBe(
      'var(--el-color-info), var(--el-color-success), var(--el-color-warning), var(--el-color-info)',
    );
    const style = getComputedStyle(el);
    await expect(style.animationDuration).toBe('6s');
    await expect(style.backgroundImage).toMatch(/linear-gradient\(90deg/);
  },
};

/** Unknown role names are ignored; fewer than two falls back to the default colours. */
export const GradientCustomColors: Story = {
  args: { variant: 'gradient', colors: ['primary', 'error'] },
  play: async ({ canvasElement }) => {
    await expect(
      host(canvasElement).style.getPropertyValue('--el-shiny-text-colors'),
    ).toBe(
      'var(--el-color-primary), var(--el-color-error), var(--el-color-primary)',
    );
  },
};

/** Both variants in a badge-style pill and a heading, light and dark side by side. */
export const InContext: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElShinyText] },
    template: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
      @for (theme of ['light', 'dark']; track theme) {
        <section [attr.data-el-theme]="theme" [attr.data-case]="theme" style="display:grid;gap:1rem;padding:1.5rem;border-radius:0.75rem;background:var(--el-color-surface);color:var(--el-color-on-surface);border:1px solid var(--el-color-outline-variant)">
          <span style="justify-self:start;padding:0.125rem 0.625rem;border-radius:999px;border:1px solid var(--el-color-outline-variant);background:var(--el-color-surface-container-low);font:600 0.75rem/1.5 var(--el-font-sans)"><el-shiny-text>New in 1.3</el-shiny-text></span>
          <h2 style="margin:0;font:700 1.75rem/1.2 var(--el-font-sans)"><el-shiny-text variant="gradient" [speed]="6">Theme anything</el-shiny-text></h2>
          <p style="margin:0;font:500 1rem/1.5 var(--el-font-sans)"><el-shiny-text [speed]="2.5">Generating summary…</el-shiny-text></p>
        </section>
      }
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    // The shine base colour meets 4.5:1 on the surface in both themes.
    for (const theme of ['light', 'dark']) {
      const section = canvasElement.querySelector(
        `[data-case="${theme}"]`,
      ) as HTMLElement;
      const base = resolve(section, 'var(--el-color-on-surface-variant)');
      const surface = getComputedStyle(section).backgroundColor;
      await expect(contrast(base, surface)).toBeGreaterThanOrEqual(4.5);
    }
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(host(canvasElement)).toHaveClass('el-shiny-text--still');
    await expect(getComputedStyle(host(canvasElement)).animationName).toBe(
      'none',
    );
  },
};

export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElShinyText] },
    template: `<p style="margin:0 0 1rem;font:600 2rem/1.3 var(--el-font-sans)"><el-shiny-text>New in 1.3</el-shiny-text></p>
    <p style="margin:0;font:600 2rem/1.3 var(--el-font-sans)"><el-shiny-text variant="gradient">Theme anything</el-shiny-text></p>`,
  }),
  play: async ({ canvasElement }) => {
    for (const el of Array.from(
      canvasElement.querySelectorAll('el-shiny-text'),
    )) {
      await expect(el).toHaveClass('el-shiny-text--still');
      await expect(getComputedStyle(el).animationName).toBe('none');
    }
  },
};

/** Three dots that appear in turn, for the wait before a reply starts. */
export const Thinking: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElShinyText] },
    template: `<p style="margin:0;font:500 1rem/1.5 var(--el-font-sans)">
      <el-shiny-text thinking>Checking the order history</el-shiny-text>
    </p>
    <p style="margin:0;font:500 1rem/1.5 var(--el-font-sans)">
      <el-shiny-text data-testid="plain">Checking the order history</el-shiny-text>
    </p>`,
  }),
  play: async ({ canvasElement, canvas }) => {
    const thinking = host(canvasElement);
    const dots = thinking.querySelector('.el-shiny-text__dots') as HTMLElement;
    await expect(dots).toHaveAttribute('aria-hidden', 'true');
    await expect(dots.querySelectorAll('.el-shiny-text__dot')).toHaveLength(3);
    // The accessible text is the label alone.
    await expect(thinking.textContent?.trim()).toBe('Checking the order history');
    // The dots reserve their width: it does not change while they fade.
    const width = dots.getBoundingClientRect().width;
    await expect(width).toBeGreaterThan(0);
    await new Promise((resolve) => setTimeout(resolve, 500));
    await expect(dots.getBoundingClientRect().width).toBe(width);
    // Without thinking, nothing is added.
    await expect(canvas.getByTestId('plain').querySelector('.el-shiny-text__dots')).toBeNull();
    // The dots fade in turn unless motion is reduced.
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delays = [...dots.children].map((dot) => getComputedStyle(dot).animationDelay);
    if (!still) {
      await expect(delays).toEqual(['0s', '0.2s', '0.4s']);
    }
  },
};

/** Reduced motion: the dots stand still, all three shown. */
export const ThinkingReducedMotion: Story = {
  name: 'Thinking, reduced motion',
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElShinyText] },
    template: `<el-shiny-text thinking>Thinking</el-shiny-text>`,
  }),
  play: async ({ canvasElement }) => {
    const dots = canvasElement.querySelectorAll('.el-shiny-text__dot');
    for (const dot of dots) {
      await expect(getComputedStyle(dot).animationName).toBe('none');
      await expect(getComputedStyle(dot).opacity).toBe('1');
    }
  },
};
