import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElButton } from '../button/button';
import { ElCard } from '../card/card';
import { ElGrid } from '../grid/grid';
import { ElMasonry } from '../masonry/masonry';
import { provideElMotion } from '../motion/motion';
import { ElSpotlight, ElSpotlightGroup } from './spotlight';

const meta: Meta<ElSpotlight> = {
  title: 'Motion/Spotlight',
  component: ElSpotlight,
};

export default meta;
type Story = StoryObj<ElSpotlight>;

const imports = [
  ElSpotlight,
  ElSpotlightGroup,
  ElCard,
  ElGrid,
  ElMasonry,
  ElButton,
];

const INTEGRATIONS = [
  ['GitHub', 'Open a deploy preview for every pull request.'],
  ['Slack', 'Post failed builds to #releases with the commit author.'],
  ['Linear', 'Move the issue to Done when its pull request merges.'],
  ['Sentry', 'Link new errors to the release that introduced them.'],
  ['Stripe', 'Sync invoices and failed payments to the billing page.'],
  ['PagerDuty', 'Page the on-call engineer when error rate passes 2%.'],
];

const cards = INTEGRATIONS.map(
  ([name, text]) => `<el-card elSpotlight>
    <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">${name}</h3>
    <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">${text}</p>
  </el-card>`,
).join('\n');

function layerOf(host: Element): HTMLElement {
  const layer = host.querySelector<HTMLElement>(':scope > .el-spotlight');
  if (!layer) {
    throw new Error('missing spotlight layer');
  }
  return layer;
}

/** Moves the mouse to a point relative to an element's top-left corner. */
function pointAt(
  target: Element,
  x: number,
  y: number,
  type = 'pointermove',
): void {
  const rect = target.getBoundingClientRect();
  target.dispatchEvent(
    new PointerEvent(type, {
      clientX: rect.left + x,
      clientY: rect.top + y,
      pointerType: 'mouse',
      bubbles: type === 'pointermove',
    }),
  );
}

const px = (layer: HTMLElement, name: string) =>
  parseFloat(layer.style.getPropertyValue(name));

const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

export const SingleCard: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width:22rem;padding:2rem">
      <el-card elSpotlight data-testid="card">
        <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">Team plan</h3>
        <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">$12 per seat each month. Unlimited projects, SSO and audit logs.</p>
        <div elCardFooter style="padding:0 1rem 1rem"><el-button>Choose plan</el-button></div>
      </el-card>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>(
      '[data-testid="card"]',
    );
    if (!card) {
      throw new Error('missing card');
    }
    await waitFor(() => layerOf(card));
    const layer = layerOf(card);
    await expect(layer).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(card).position).toBe('relative');
    await expect(getComputedStyle(layer).pointerEvents).toBe('none');
    await expect(layer).not.toHaveClass('el-spotlight--on');

    pointAt(card, 40, 30, 'pointerenter');
    pointAt(card, 40, 30);
    await frame();
    await expect(layer).toHaveClass('el-spotlight--on');
    await expect(px(layer, '--el-spot-x')).toBeCloseTo(40, 0);
    await expect(px(layer, '--el-spot-y')).toBeCloseTo(30, 0);

    pointAt(card, 120, 60);
    await frame();
    await expect(px(layer, '--el-spot-x')).toBeCloseTo(120, 0);
    await expect(px(layer, '--el-spot-y')).toBeCloseTo(60, 0);

    pointAt(card, 120, 60, 'pointerleave');
    await expect(layer).not.toHaveClass('el-spotlight--on');
  },
};

export const KeyboardFocus: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width:22rem;padding:2rem">
      <el-card elSpotlight data-testid="card">
        <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">Usage this month</h3>
        <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">41,200 of 50,000 build minutes used. Resets on 1 January.</p>
        <div elCardFooter style="padding:0 1rem 1rem"><el-button data-testid="action">Raise limit</el-button></div>
      </el-card>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>(
      '[data-testid="card"]',
    );
    const button = canvasElement.querySelector<HTMLElement>(
      '[data-testid="action"] button',
    );
    if (!card || !button) {
      throw new Error('missing card or button');
    }
    await waitFor(() => layerOf(card));
    const layer = layerOf(card);
    button.focus();
    await expect(layer).toHaveClass('el-spotlight--on');
    const box = card.getBoundingClientRect();
    await expect(px(layer, '--el-spot-x')).toBeCloseTo(box.width / 2, 0);
    await expect(px(layer, '--el-spot-y')).toBeCloseTo(box.height / 2, 0);
    button.blur();
    await expect(layer).not.toHaveClass('el-spotlight--on');
  },
};

export const GridGroup: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="padding:2rem">
      <el-grid elSpotlightGroup [columns]="3" data-testid="group">${cards}</el-grid>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector<HTMLElement>(
      '[data-testid="group"]',
    );
    if (!group) {
      throw new Error('missing group');
    }
    const hosts = Array.from(
      group.querySelectorAll<HTMLElement>('.el-spotlight-host'),
    );
    await expect(hosts).toHaveLength(6);
    await waitFor(() => hosts.forEach(layerOf));
    const [first, second] = hosts;

    // Pointer over the first card: the second card gets coordinates relative
    // to its own corner, left of its box, so its near border lights up.
    const a = first.getBoundingClientRect();
    const b = second.getBoundingClientRect();
    group.dispatchEvent(
      new PointerEvent('pointermove', {
        clientX: a.right - 10,
        clientY: a.top + 20,
        pointerType: 'mouse',
        bubbles: true,
      }),
    );
    await frame();
    await expect(layerOf(first)).toHaveClass('el-spotlight--on');
    await expect(layerOf(second)).toHaveClass('el-spotlight--on');
    await expect(px(layerOf(first), '--el-spot-x')).toBeCloseTo(
      a.width - 10,
      0,
    );
    await expect(px(layerOf(second), '--el-spot-x')).toBeCloseTo(
      a.right - 10 - b.left,
      0,
    );
    await expect(px(layerOf(second), '--el-spot-x')).toBeLessThan(0);

    group.dispatchEvent(
      new PointerEvent('pointerleave', { pointerType: 'mouse' }),
    );
    for (const host of hosts) {
      await expect(layerOf(host)).not.toHaveClass('el-spotlight--on');
    }
  },
};

export const Masonry: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="padding:2rem">
      <el-masonry elSpotlightGroup [columns]="3" data-testid="group">
        <div>
          <el-card elSpotlight spotlightColor="info">
          <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">Release 4.2</h3>
          <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">Bulk-edit invoices, CSV export for the ledger and a faster search index. Rolled out to all workspaces on 12 December.</p>
        </el-card></div>
        <div>
          <el-card elSpotlight spotlightColor="info">
          <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">Status</h3>
          <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">All systems normal.</p>
        </el-card></div>
        <div>
          <el-card elSpotlight spotlightColor="info">
          <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">Known issue</h3>
          <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">PDF receipts for EUR invoices show the wrong VAT label. A fix ships in 4.2.1.</p>
        </el-card></div>
        <div>
          <el-card elSpotlight spotlightColor="info">
          <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">Roadmap</h3>
          <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">Multi-currency payouts are in beta for EU accounts. Approval flows for refunds over $500 start in January. Read-only seats are planned for Q1.</p>
        </el-card></div>
      </el-masonry>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const hosts = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('.el-spotlight-host'),
    );
    await expect(hosts).toHaveLength(4);
    await waitFor(() => hosts.forEach(layerOf));
    await expect(
      layerOf(hosts[0]).style.getPropertyValue('--el-spot-color'),
    ).toBe('var(--el-color-info)');
  },
};

export const DarkMode: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div data-el-theme="dark" style="color-scheme:dark;padding:2rem;background:var(--el-color-surface);color:var(--el-color-on-surface)">
      <el-grid elSpotlightGroup [columns]="3">${cards}</el-grid>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector<HTMLElement>('.el-spotlight-host');
    if (!host) {
      throw new Error('missing card');
    }
    await waitFor(() => layerOf(host));
    // The light takes the role colour, which follows the colour scheme.
    pointAt(host, 30, 30, 'pointerenter');
    await expect(layerOf(host)).toHaveClass('el-spotlight--on');
  },
};

export const NoBorder: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width:22rem;padding:2rem">
      <el-card elSpotlight [spotlightBorder]="false" [spotlightSize]="200" data-testid="card">
        <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">Invite your team</h3>
        <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">Seats are billed from the day each person accepts.</p>
      </el-card>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>(
      '[data-testid="card"]',
    );
    if (!card) {
      throw new Error('missing card');
    }
    await waitFor(() => layerOf(card));
    const layer = layerOf(card);
    await expect(layer).toHaveClass('el-spotlight--borderless');
    await expect(layer.style.getPropertyValue('--el-spot-size')).toBe('200px');
    await expect(getComputedStyle(layer, '::after').display).toBe('none');
  },
};

export const Disabled: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="max-width:22rem;padding:2rem">
      <el-card elSpotlight spotlightDisabled data-testid="card">
        <h3 elCardHeader style="margin:0;font:600 1rem/1.4 var(--el-font-sans)">Enterprise</h3>
        <p elCardContent style="margin:0;color:var(--el-color-on-surface-variant)">Not available in your region yet.</p>
      </el-card>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>(
      '[data-testid="card"]',
    );
    if (!card) {
      throw new Error('missing card');
    }
    await waitFor(() => layerOf(card));
    pointAt(card, 40, 40, 'pointerenter');
    pointAt(card, 40, 40);
    await frame();
    await expect(layerOf(card)).not.toHaveClass('el-spotlight--on');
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
    template: `<div style="padding:2rem">
      <el-grid elSpotlightGroup [columns]="3" data-testid="group">${cards}</el-grid>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector<HTMLElement>(
      '[data-testid="group"]',
    );
    const hosts = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('.el-spotlight-host'),
    );
    if (!group) {
      throw new Error('missing group');
    }
    await waitFor(() => hosts.forEach(layerOf));
    const [first, second] = hosts;

    // The group does not track; neighbours stay dark.
    pointAt(group, 20, 20);
    pointAt(first, 20, 20, 'pointerenter');
    pointAt(first, 20, 20);
    await frame();
    const layer = layerOf(first);
    await expect(layer).toHaveClass('el-spotlight--static');
    await expect(layer).toHaveClass('el-spotlight--on');
    await expect(layer.style.getPropertyValue('--el-spot-x')).toBe('');
    await expect(layerOf(second)).not.toHaveClass('el-spotlight--on');
  },
};
