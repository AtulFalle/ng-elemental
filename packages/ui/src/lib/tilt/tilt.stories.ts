import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElButton } from '../button/button';
import { ElCard } from '../card/card';
import { ElImage } from '../image/image';
import { provideElMotion } from '../motion/motion';
import { ElTilt } from './tilt';

const meta: Meta<ElTilt> = {
  title: 'Motion/Tilt',
  component: ElTilt,
};

export default meta;
type Story = StoryObj<ElTilt>;

const imports = [ElTilt, ElCard, ElImage, ElButton];

const SNEAKER = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#e2e8f0"/><ellipse cx="400" cy="470" rx="260" ry="28" fill="#cbd5e1"/><path d="M170 420 C200 300 300 260 380 300 C440 330 520 330 600 360 C660 382 650 440 600 445 L200 450 C175 450 165 435 170 420 Z" fill="#0f172a"/><path d="M200 440 L610 440" stroke="#f8fafc" stroke-width="14"/><text x="40" y="70" font-family="sans-serif" font-size="34" fill="#0f172a">Trail runner, size 42</text></svg>`,
)}`;

/** Moves the mouse to a point relative to an element's centre. */
function pointAt(el: Element, dx: number, dy: number): void {
  const rect = el.getBoundingClientRect();
  el.dispatchEvent(
    new PointerEvent('pointermove', {
      clientX: rect.left + rect.width / 2 + dx,
      clientY: rect.top + rect.height / 2 + dy,
      pointerType: 'mouse',
      bubbles: true,
    }),
  );
}

function leave(el: Element): void {
  el.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
}

const deg = (el: HTMLElement, name: string) =>
  parseFloat(el.style.getPropertyValue(name)) || 0;

const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

function byTestId(root: HTMLElement, id: string): HTMLElement {
  const el = root.querySelector<HTMLElement>(`[data-testid="${id}"]`);
  if (!el) {
    throw new Error(`missing ${id}`);
  }
  return el;
}

export const Card: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width:22rem;padding:3rem">
      <el-card elTilt data-testid="card">
        <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">Pro plan</h3>
        <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">$24 per seat each month. Everything in Team, plus SAML, audit log export and a 99.9% uptime SLA.</p>
        <div elCardFooter style="padding:0 1rem 1rem"><el-button>Start trial</el-button></div>
      </el-card>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const card = byTestId(canvasElement, 'card');
    await expect(card).toHaveClass('el-tilt');
    await expect(card.style.transform).toBe('');

    // Pointer at the right edge, vertically centred: full turn on Y only.
    await waitFor(async () => {
      pointAt(card, card.offsetWidth / 2, 0);
      await frame();
      expect(deg(card, '--el-tilt-y')).toBeCloseTo(8, 1);
    });
    await expect(deg(card, '--el-tilt-x')).toBeCloseTo(0, 1);
    await expect(card.style.transform).toContain('perspective(');
    await expect(getComputedStyle(card).transform).not.toBe('none');

    // Pointer at the top-left quarter: the top tips away, the left turns away.
    pointAt(card, -card.offsetWidth / 4, -card.offsetHeight / 4);
    await frame();
    await expect(deg(card, '--el-tilt-x')).toBeCloseTo(4, 0);
    await expect(deg(card, '--el-tilt-y')).toBeCloseTo(-4, 0);

    // Far outside: capped at tiltMax.
    pointAt(card, 2000, 0);
    await frame();
    await expect(deg(card, '--el-tilt-y')).toBeCloseTo(8, 1);

    leave(card);
    await expect(deg(card, '--el-tilt-x')).toBe(0);
    await expect(deg(card, '--el-tilt-y')).toBe(0);
    await expect(card.style.transition).toContain('transform');
  },
};

export const ProductImage: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width:24rem;padding:3rem">
      <el-image elTilt [tiltMax]="12" [tiltScale]="1.04" tiltGlare data-testid="image"
        src="${SNEAKER}" alt="Black trail running shoe on a grey background" ratio="4/3" loading="eager" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const image = byTestId(canvasElement, 'image');
    await waitFor(() =>
      expect(image.querySelector('.el-tilt-glare')).not.toBeNull(),
    );
    const glare = image.querySelector<HTMLElement>('.el-tilt-glare');
    if (!glare) {
      throw new Error('missing glare');
    }
    await expect(glare).toHaveAttribute('aria-hidden', 'true');

    await waitFor(async () => {
      pointAt(image, image.offsetWidth / 2, -image.offsetHeight / 2);
      await frame();
      expect(image.style.getPropertyValue('--el-tilt-scale')).toBe('1.04');
    });
    await expect(deg(image, '--el-tilt-y')).toBeCloseTo(12, 1);
    await expect(deg(image, '--el-tilt-x')).toBeCloseTo(12, 1);
    await expect(glare).toHaveClass('el-tilt-glare--on');
    // Top-right corner: the gradient runs away from it, toward the bottom left.
    await expect(deg(glare, '--el-tilt-glare-angle')).toBeCloseTo(-135, 0);
    await expect(
      Number(glare.style.getPropertyValue('--el-tilt-glare-opacity')),
    ).toBe(1);

    leave(image);
    await expect(glare).not.toHaveClass('el-tilt-glare--on');
    await expect(image.style.getPropertyValue('--el-tilt-scale')).toBe('1');
  },
};

export const GlareOff: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width:24rem;padding:3rem">
      <el-image elTilt data-testid="image" src="${SNEAKER}" alt="Black trail running shoe on a grey background" ratio="4/3" loading="eager" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const image = byTestId(canvasElement, 'image');
    await waitFor(async () => {
      pointAt(image, 40, 0);
      await frame();
      expect(deg(image, '--el-tilt-y')).toBeGreaterThan(0);
    });
    await expect(image.querySelector('.el-tilt-glare')).toBeNull();
  },
};

export const KeepTilt: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width:22rem;padding:3rem">
      <el-card elTilt [tiltReset]="false" data-testid="card">
        <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">Conference badge</h3>
        <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">Priya Raman · Platform team · Hall B, 14:30</p>
      </el-card>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const card = byTestId(canvasElement, 'card');
    await waitFor(async () => {
      pointAt(card, -card.offsetWidth / 2, 0);
      await frame();
      expect(deg(card, '--el-tilt-y')).toBeCloseTo(-8, 1);
    });
    leave(card);
    await expect(deg(card, '--el-tilt-y')).toBeCloseTo(-8, 1);
  },
};

export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width:24rem;padding:3rem">
      <el-image elTilt tiltGlare data-testid="image" src="${SNEAKER}" alt="Black trail running shoe on a grey background" ratio="4/3" loading="eager" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const image = byTestId(canvasElement, 'image');
    for (let i = 0; i < 3; i++) {
      pointAt(image, 60, -40);
      await frame();
    }
    await expect(image.style.transform).toBe('');
    await expect(image.style.getPropertyValue('--el-tilt-y')).toBe('');
    await expect(getComputedStyle(image).transform).toBe('none');
    // Glare is off under reduced motion.
    await expect(image.querySelector('.el-tilt-glare')).toBeNull();
  },
};
