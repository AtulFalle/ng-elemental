import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElButton } from '../button/button';
import { provideElMotion } from '../motion/motion';
import { ElClickSpark } from './click-spark';

const meta: Meta<ElClickSpark> = {
  title: 'Motion/Click Spark',
  component: ElClickSpark,
};

export default meta;
type Story = StoryObj<ElClickSpark>;

function byTestId(root: HTMLElement, id: string): HTMLElement {
  const el = root.querySelector<HTMLElement>(`[data-testid="${id}"]`);
  if (!el) {
    throw new Error(`missing ${id}`);
  }
  return el;
}

/** Clicks at a point relative to the element's top-left corner. */
function clickAt(el: HTMLElement, x: number, y: number): void {
  const rect = el.getBoundingClientRect();
  el.dispatchEvent(
    new MouseEvent('click', {
      clientX: rect.left + x,
      clientY: rect.top + y,
      detail: 1,
      bubbles: true,
    }),
  );
}

const canvasOf = (el: HTMLElement) =>
  el.querySelector<HTMLCanvasElement>('canvas.el-click-spark__canvas');

export const Buttons: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElClickSpark, ElButton] },
    template: `<div style="display:flex;gap:1.5rem;align-items:center;padding:3rem">
      <el-button elClickSpark data-testid="save">Save draft</el-button>
      <el-button elClickSpark sparkColor="success" variant="outline">Mark as paid</el-button>
      <el-button elClickSpark sparkColor="error" [sparkCount]="12" [sparkRadius]="24" variant="icon" iconStart="heart" ariaLabel="Add to favourites" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const button = byTestId(canvasElement, 'save');
    await expect(button).toHaveClass('el-click-spark');
    // Idle: no canvas in the DOM.
    await expect(canvasOf(button)).toBeNull();
    // The canvas is placed inside the host, so the host needs a box.
    await expect(getComputedStyle(button).display).not.toBe('inline');

    clickAt(button, 12, 10);
    const canvas = canvasOf(button);
    await expect(canvas).not.toBeNull();
    await expect(canvas).toHaveAttribute('aria-hidden', 'true');
    await expect(
      getComputedStyle(canvas as HTMLCanvasElement).pointerEvents,
    ).toBe('none');
    // Covers the host plus the reach of the sparks (18 + 10 + 2 px each side).
    await expect((canvas as HTMLCanvasElement).style.left).toBe('-30px');
    await expect(getComputedStyle(button).position).toBe('relative');

    // Removed after the 400ms burst, and the host's position is restored.
    await waitFor(() => expect(canvasOf(button)).toBeNull(), { timeout: 2000 });
    await expect(button.style.position).toBe('');
  },
};

export const CopyCode: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElClickSpark, ElButton] },
    props: { copied: false },
    template: `<div style="padding:3rem;max-width:28rem">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:0.75rem 0.75rem 0.75rem 1rem;border:1px solid var(--el-color-outline-variant);border-radius:var(--el-radius-sm);background:var(--el-color-surface-container-low);font:0.875rem/1.4 var(--el-font-mono)">
        <code>npx @ng-elemental/cli add click-spark</code>
        <el-button elClickSpark sparkColor="primary" [sparkCount]="6" [sparkRadius]="14" size="sm" variant="ghost" data-testid="copy" (click)="copied = true">{{ copied ? 'Copied' : 'Copy' }}</el-button>
      </div>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const copy = byTestId(canvasElement, 'copy');
    const button = copy.querySelector('button') as HTMLButtonElement;
    // Keyboard activation bursts from the centre of the host.
    button.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(copy).toHaveTextContent('Copied'));
    await waitFor(() => expect(canvasOf(copy)).not.toBeNull());
    await waitFor(() => expect(canvasOf(copy)).toBeNull(), { timeout: 2000 });
  },
};

export const RapidClicks: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElClickSpark] },
    template: `<div style="padding:3rem">
      <div elClickSpark sparkColor="tertiary" [sparkDuration]="600" data-testid="area" style="display:grid;place-items:center;width:16rem;height:8rem;border:1px dashed var(--el-color-outline);border-radius:var(--el-radius-md);color:var(--el-color-on-surface-variant);font:0.875rem var(--el-font-sans);user-select:none">Click anywhere in this box</div>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const area = byTestId(canvasElement, 'area');
    clickAt(area, 30, 30);
    clickAt(area, 200, 90);
    clickAt(area, 120, 60);
    // One canvas for every burst.
    await expect(area.querySelectorAll('canvas')).toHaveLength(1);
    await waitFor(() => expect(canvasOf(area)).toBeNull(), { timeout: 3000 });
  },
};

export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElClickSpark, ElButton] },
    props: { clicks: 0 },
    template: `<p style="padding:3rem">
      <el-button elClickSpark data-testid="reduced" (click)="clicks = clicks + 1">Save draft</el-button>
      Saved <span data-testid="count">{{ clicks }}</span> times
    </p>`,
  }),
  play: async ({ canvasElement }) => {
    const button = byTestId(canvasElement, 'reduced');
    await userEvent.click(button.querySelector('button') as HTMLButtonElement);
    // The click still works; there are no sparks.
    await waitFor(() =>
      expect(byTestId(canvasElement, 'count')).toHaveTextContent('1'),
    );
    await expect(canvasOf(button)).toBeNull();
    // In normal flow the custom-element host is inline; it is given a box.
    await expect(getComputedStyle(button).display).toBe('inline-block');
  },
};
