import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElButton } from '../button/button';
import { provideElMotion } from '../motion/motion';
import { ElMagnet } from './magnet';

const meta: Meta<ElMagnet> = {
  title: 'Motion/Magnet',
  component: ElMagnet,
};

export default meta;
type Story = StoryObj<ElMagnet>;

/** Moves the mouse to a point relative to an element's centre. */
function pointAt(el: Element, dx: number, dy: number): void {
  const rect = el.getBoundingClientRect();
  document.dispatchEvent(
    new PointerEvent('pointermove', {
      clientX: rect.left + rect.width / 2 + dx,
      clientY: rect.top + rect.height / 2 + dy,
      pointerType: 'mouse',
      bubbles: true,
    }),
  );
}

function offset(el: HTMLElement): [number, number] {
  const [x = '0', y = '0'] = el.style.translate.split(' ');
  return [parseFloat(x) || 0, parseFloat(y) || 0];
}

const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

export const Buttons: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElMagnet, ElButton] },
    template: `<div style="display:flex;gap:2rem;align-items:center;padding:4rem">
      <el-button elMagnet data-testid="primary">Start free trial</el-button>
      <el-button elMagnet variant="outline" data-testid="secondary">Book a demo</el-button>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const button = canvasElement.querySelector<HTMLElement>(
      '[data-testid="primary"]',
    );
    if (!button) {
      throw new Error('missing button');
    }
    await expect(button).toHaveClass('el-magnet');
    // translate needs a box; an inline host is made inline-block.
    await expect(getComputedStyle(button).display).not.toBe('inline');

    // Pointer 20px right and 10px below the centre: 0.25 of that.
    await waitFor(async () => {
      pointAt(button, 20, 10);
      await frame();
      const [x, y] = offset(button);
      expect(x).toBeCloseTo(5, 0);
      expect(y).toBeCloseTo(2.5, 0);
    });

    // Far away inside the radius: capped at 12px.
    pointAt(button, 200, 0);
    await frame();
    await expect(offset(button)[0]).toBe(0);

    pointAt(button, 90, 0);
    await frame();
    const [cx, cy] = offset(button);
    await expect(Math.hypot(cx, cy)).toBeLessThanOrEqual(12.01);

    // Leaving the radius springs back to the resting place.
    pointAt(button, 400, 400);
    await frame();
    await expect(button.style.translate).toBe('');
  },
};

export const IconToolbar: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElMagnet, ElButton] },
    template: `<div role="toolbar" aria-label="Formatting" style="display:flex;gap:0.75rem;padding:3rem">
      <el-button elMagnet [magnetStrength]="0.4" [magnetRadius]="32" variant="icon" iconStart="bold" ariaLabel="Bold" />
      <el-button elMagnet [magnetStrength]="0.4" [magnetRadius]="32" variant="icon" iconStart="italic" ariaLabel="Italic" />
      <el-button elMagnet [magnetStrength]="0.4" [magnetRadius]="32" variant="icon" iconStart="underline" ariaLabel="Underline" />
      <el-button elMagnet [magnetStrength]="0.4" [magnetRadius]="32" variant="icon" iconStart="link" ariaLabel="Insert link" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const icons = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('.el-magnet'),
    );
    await expect(icons).toHaveLength(4);
    // Only the icons near the pointer move.
    await waitFor(async () => {
      pointAt(icons[0], 6, 0);
      await frame();
      expect(offset(icons[0])[0]).toBeGreaterThan(0);
    });
    await expect(icons[3].style.translate).toBe('');
  },
};

export const OnPlainElement: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElMagnet] },
    template: `<div style="padding:4rem">
      <a elMagnet href="#pricing" data-testid="link" style="display:inline-block;padding:0.75rem 1.25rem;border-radius:999px;background:var(--el-color-primary);color:var(--el-color-on-primary);font:600 0.875rem/1 var(--el-font-sans);text-decoration:none;transition:background-color 150ms ease">See pricing</a>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const link = canvasElement.querySelector<HTMLElement>(
      '[data-testid="link"]',
    );
    if (!link) {
      throw new Error('missing link');
    }
    await waitFor(async () => {
      pointAt(link, -16, 0);
      await frame();
      expect(offset(link)[0]).toBeLessThan(0);
    });
    // The element's own transition is kept next to the magnet's.
    await expect(link.style.transition).toContain('background-color');
    await expect(link.style.transition).toContain('translate');
  },
};

export const Disabled: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElMagnet, ElButton] },
    template: `<div style="padding:4rem">
      <el-button elMagnet magnetDisabled data-testid="off">Upgrade plan</el-button>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const button = canvasElement.querySelector<HTMLElement>(
      '[data-testid="off"]',
    );
    if (!button) {
      throw new Error('missing button');
    }
    // In normal flow the custom-element host is inline; translate needs a box.
    await waitFor(() =>
      expect(getComputedStyle(button).display).toBe('inline-block'),
    );
    for (let i = 0; i < 3; i++) {
      pointAt(button, 20, 0);
      await frame();
    }
    await expect(button.style.translate).toBe('');
  },
};

export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElMagnet, ElButton] },
    template: `<div style="padding:4rem">
      <el-button elMagnet data-testid="reduced">Start free trial</el-button>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const button = canvasElement.querySelector<HTMLElement>(
      '[data-testid="reduced"]',
    );
    if (!button) {
      throw new Error('missing button');
    }
    for (let i = 0; i < 3; i++) {
      pointAt(button, 20, 10);
      await frame();
    }
    await expect(button.style.translate).toBe('');
    await expect(getComputedStyle(button).translate).toBe('none');
  },
};
