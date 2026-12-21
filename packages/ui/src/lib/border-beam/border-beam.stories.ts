import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElButton } from '../button/button';
import { ElCard } from '../card/card';
import { ElInput } from '../input/input';
import { provideElMotion } from '../motion/motion';
import { ElBorderBeam } from './border-beam';

const meta: Meta<ElBorderBeam> = {
  title: 'Motion/Border Beam',
  component: ElBorderBeam,
  argTypes: {
    beamVariant: { control: 'select', options: ['beam', 'conic', 'pulse'] },
    beamDuration: { control: { type: 'range', min: 1, max: 12, step: 0.5 } },
    beamWidth: { control: { type: 'range', min: 1, max: 4, step: 0.5 } },
  },
  args: {
    beamVariant: 'beam',
    beamDuration: 6,
    beamColors: ['info'],
    beamWidth: 1.5,
    beamActive: true,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElBorderBeam, ElCard, ElButton] },
    template: `<div style="max-width:20rem;padding:2rem">
      <el-card elBorderBeam data-testid="host" [beamVariant]="beamVariant" [beamDuration]="beamDuration" [beamColors]="beamColors" [beamWidth]="beamWidth" [beamActive]="beamActive">
        <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">Team plan</h3>
        <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">$12 per seat each month. SSO, audit logs and unlimited projects.</p>
        <div elCardFooter style="padding:0 1rem 1rem"><el-button>Choose Team</el-button></div>
      </el-card>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElBorderBeam>;

function hostOf(root: HTMLElement, id = 'host'): HTMLElement {
  const host = root.querySelector<HTMLElement>(`[data-testid="${id}"]`);
  if (!host) {
    throw new Error(`missing ${id}`);
  }
  return host;
}

function layerOf(host: Element): HTMLElement {
  const layer = host.querySelector<HTMLElement>(':scope > .el-border-beam');
  if (!layer) {
    throw new Error('missing border beam layer');
  }
  return layer;
}

/** Layer box matches the element that draws the border, within a pixel. */
async function expectSameBox(layer: HTMLElement, target: Element) {
  const a = layer.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  await expect(Math.abs(a.left - b.left)).toBeLessThan(1);
  await expect(Math.abs(a.top - b.top)).toBeLessThan(1);
  await expect(Math.abs(a.width - b.width)).toBeLessThan(1);
  await expect(Math.abs(a.height - b.height)).toBeLessThan(1);
}

/** A beam with an info tail travels around a pricing card. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const host = hostOf(canvasElement);
    await waitFor(() => layerOf(host));
    const layer = layerOf(host);
    const style = getComputedStyle(layer);
    await expect(layer).toHaveAttribute('aria-hidden', 'true');
    await expect(layer).toHaveClass('el-border-beam--beam');
    await expect(style.pointerEvents).toBe('none');
    await expect(style.animationName).not.toBe('none');
    await expect(style.animationDuration).toBe('6s');
    await expect(style.paddingTop).toBe('1.5px');
    await expect(getComputedStyle(host).position).toBe('relative');
    // el-card draws its border on the inner .el-card: same box, same corners.
    const card = host.querySelector('.el-card') as HTMLElement;
    await expectSameBox(layer, card);
    await expect(style.borderTopLeftRadius).toBe(
      getComputedStyle(card).borderTopLeftRadius,
    );
    await waitFor(() =>
      expect(layer).not.toHaveClass('el-border-beam--paused'),
    );
  },
};

/** The angle advances between two frames. */
export const Turning: Story = {
  args: { beamDuration: 2 },
  play: async ({ canvasElement }) => {
    const host = hostOf(canvasElement);
    await waitFor(() => layerOf(host));
    const layer = layerOf(host);
    const angle = () =>
      parseFloat(getComputedStyle(layer).getPropertyValue('--el-beam-angle'));
    const first = angle();
    await new Promise((r) => setTimeout(r, 300));
    await expect(angle()).not.toBe(first);
  },
};

export const Conic: Story = {
  args: {
    beamVariant: 'conic',
    beamColors: ['info', 'success', 'warning'],
    beamWidth: 2,
  },
  play: async ({ canvasElement }) => {
    const host = hostOf(canvasElement);
    await waitFor(() => layerOf(host));
    const layer = layerOf(host);
    await expect(layer).toHaveClass('el-border-beam--conic');
    await expect(layer.style.getPropertyValue('--el-beam-stops')).toBe(
      'var(--el-color-info), var(--el-color-success), var(--el-color-warning), var(--el-color-info)',
    );
    await expect(getComputedStyle(layer).paddingTop).toBe('2px');
  },
};

export const Pulse: Story = {
  args: { beamVariant: 'pulse', beamColors: ['success'], beamDuration: 3 },
  play: async ({ canvasElement }) => {
    const host = hostOf(canvasElement);
    await waitFor(() => layerOf(host));
    const style = getComputedStyle(layerOf(host));
    await expect(style.animationDuration).toBe('1.5s');
    await expect(style.animationDirection).toBe('alternate');
  },
};

/** Each variant on a card, an input wrapper and a button. */
export const Variants: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElBorderBeam, ElCard, ElButton, ElInput] },
    template: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(15rem,1fr));gap:2rem;padding:2rem;max-width:56rem">
      @for (v of variants; track v.variant) {
        <div style="display:grid;gap:1rem;align-content:start">
          <p style="margin:0;font:600 0.8125rem/1.4 var(--el-font-sans);color:var(--el-color-on-surface-variant)">{{ v.variant }}</p>
          <el-card elBorderBeam [beamVariant]="v.variant" [beamColors]="v.colors" [attr.data-testid]="'card-' + v.variant">
            <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">{{ v.title }}</h3>
            <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">{{ v.text }}</p>
          </el-card>
          <div elBorderBeam [beamVariant]="v.variant" [beamColors]="v.colors" style="border-radius:var(--el-radius-xs)" [attr.data-testid]="'input-' + v.variant">
            <el-input placeholder="Ask about this invoice" ariaLabel="Ask about this invoice" />
          </div>
          <div><el-button elBorderBeam [beamVariant]="v.variant" [beamColors]="v.colors" variant="outline" [attr.data-testid]="'button-' + v.variant">Upgrade</el-button></div>
        </div>
      }
    </div>`,
    props: {
      variants: [
        {
          variant: 'beam',
          colors: ['info'],
          title: 'Pro plan',
          text: 'Recommended for teams of 5 to 50.',
        },
        {
          variant: 'conic',
          colors: ['info', 'success', 'warning'],
          title: 'Uploading 3 files',
          text: 'Q4-invoices.zip, 42 of 118 MB',
        },
        {
          variant: 'pulse',
          colors: ['success'],
          title: 'Deploy running',
          text: 'Build 1482 on main, step 3 of 5',
        },
      ],
    },
  }),
  play: async ({ canvasElement }) => {
    for (const variant of ['beam', 'conic', 'pulse']) {
      for (const kind of ['card', 'input', 'button']) {
        const host = hostOf(canvasElement, `${kind}-${variant}`);
        await waitFor(() => layerOf(host));
        await expect(layerOf(host)).toHaveClass(`el-border-beam--${variant}`);
      }
    }
    // el-button is inline: the ring follows the inner <button>, not the line box.
    const button = hostOf(canvasElement, 'button-beam');
    await expect(getComputedStyle(button).display).toBe('inline-block');
    await expectSameBox(
      layerOf(button),
      button.querySelector('button') as HTMLElement,
    );
  },
};

/** A host with its own border: the ring sits on that border, square corners stay square. */
export const SquareHost: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElBorderBeam] },
    template: `<div style="padding:2rem">
      <div elBorderBeam [beamColors]="['warning']" data-testid="host" style="width:16rem;padding:1rem;border:2px solid var(--el-color-outline);font:0.875rem/1.5 var(--el-font-sans)">
        3 invoices are waiting for approval.
      </div>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = hostOf(canvasElement);
    await waitFor(() => layerOf(host));
    const layer = layerOf(host);
    await expect(getComputedStyle(layer).borderTopLeftRadius).toBe('0px');
    await expectSameBox(layer, host);
  },
};

/** `beamActive` false removes the ring; true brings it back. */
export const Toggle: Story = {
  render: () => ({
    props: { active: true },
    moduleMetadata: { imports: [ElBorderBeam, ElCard, ElButton] },
    template: `<div style="display:grid;gap:1rem;max-width:20rem;padding:2rem">
      <el-card elBorderBeam [beamActive]="active" [beamColors]="['info']" data-testid="host">
        <p elCardContent style="margin:0">report-2026-q4.pdf, uploading</p>
      </el-card>
      <el-button (click)="active = !active" data-testid="toggle">{{ active ? 'Finish upload' : 'Start upload' }}</el-button>
    </div>`,
  }),
  play: async ({ canvasElement, userEvent }) => {
    const host = hostOf(canvasElement);
    const toggle = hostOf(canvasElement, 'toggle').querySelector('button')!;
    await waitFor(() => layerOf(host));
    await userEvent.click(toggle);
    await waitFor(() =>
      expect(host.querySelector('.el-border-beam')).toBeNull(),
    );
    await userEvent.click(toggle);
    await waitFor(() => layerOf(host));
  },
};

/** Off-screen hosts pause the animation. */
export const PausedOffScreen: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElBorderBeam, ElCard] },
    template: `<div style="height:300vh"></div>
    <el-card elBorderBeam data-testid="host" style="max-width:20rem">
      <p elCardContent style="margin:0">Below the fold</p>
    </el-card>`,
  }),
  play: async ({ canvasElement }) => {
    const host = hostOf(canvasElement);
    await waitFor(() => layerOf(host));
    await waitFor(() =>
      expect(layerOf(host)).toHaveClass('el-border-beam--paused'),
    );
    await expect(getComputedStyle(layerOf(host)).animationPlayState).toBe(
      'paused',
    );
  },
};

export const DarkMode: Story = {
  globals: { theme: 'dark' },
  render: Variants.render,
  play: async ({ canvasElement }) => {
    const host = hostOf(canvasElement, 'card-beam');
    await waitFor(() => layerOf(host));
    await expect(document.documentElement.getAttribute('data-el-theme')).toBe(
      'dark',
    );
  },
};

/** Reduced motion: a still gradient border, nothing turns or pulses. */
export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: Variants.render,
  play: async ({ canvasElement }) => {
    for (const variant of ['beam', 'conic', 'pulse']) {
      const host = hostOf(canvasElement, `card-${variant}`);
      await waitFor(() => layerOf(host));
      const layer = layerOf(host);
      await expect(layer).toHaveClass('el-border-beam--static');
      const style = getComputedStyle(layer);
      await expect(style.animationName).toBe('none');
      if (variant === 'pulse') {
        await expect(style.opacity).toBe('1');
      } else {
        await expect(style.backgroundImage).toContain('gradient');
      }
    }
  },
};
