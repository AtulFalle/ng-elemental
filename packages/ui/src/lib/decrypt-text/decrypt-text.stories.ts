import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElDecryptText } from './decrypt-text';

const TEXT = 'ACCESS GRANTED';

const meta: Meta<ElDecryptText> = {
  title: 'Motion/Decrypt Text',
  component: ElDecryptText,
  argTypes: {
    trigger: { control: 'select', options: ['mount', 'in-view', 'hover'] },
    order: { control: 'select', options: ['start', 'end', 'center', 'random'] },
    charset: {
      control: 'select',
      options: ['alphanumeric', 'hex', 'symbols'],
    },
    speed: { control: { type: 'range', min: 10, max: 200, step: 5 } },
  },
  args: {
    text: TEXT,
    trigger: 'mount',
    order: 'start',
    speed: 40,
    // Symbols never match a letter, so a letter on screen means "resolved".
    charset: 'symbols',
    monospace: true,
  },
  render: (args) => ({
    props: { ...args, done: 0 },
    moduleMetadata: { imports: [ElDecryptText] },
    template: `<p style="margin:0;font:600 1.5rem/1.4 var(--el-font-sans);color:var(--el-color-on-surface)"><el-decrypt-text [text]="text" [trigger]="trigger" [order]="order" [speed]="speed" [charset]="charset" [monospace]="monospace" (decrypted)="done = done + 1" /></p>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
};

export default meta;
type Story = StoryObj<ElDecryptText>;

const host = (root: Element) =>
  root.querySelector('el-decrypt-text') as HTMLElement;
const scramble = (root: Element) =>
  host(root).querySelector('.el-decrypt-text__scramble') as HTMLElement;

/**
 * Records every scrambled frame and the host width at that moment, until the
 * text has resolved.
 */
async function recordRun(root: Element, done: () => HTMLElement) {
  const frames: string[] = [];
  const widths = new Set<number>();
  const observer = new MutationObserver(() => {
    const frame = scramble(root).textContent ?? '';
    if (frame) {
      frames.push(frame);
      widths.add(Math.round(host(root).getBoundingClientRect().width));
    }
  });
  observer.observe(scramble(root), {
    childList: true,
    characterData: true,
    subtree: true,
  });
  await waitFor(() => expect(done()).toHaveTextContent('1'), {
    timeout: 4000,
  });
  observer.disconnect();
  return { frames, widths };
}

/** Positions (ignoring spaces) that already show the real character. */
function resolvedPositions(frame: string, text: string): number[] {
  const out: number[] = [];
  let n = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ' ') continue;
    if (frame[i] === text[i]) out.push(n);
    n++;
  }
  return out;
}

const finalChecks = async (root: Element) => {
  await expect(host(root)).not.toHaveClass('el-decrypt-text--scrambled');
  await expect(
    host(root).querySelector('.el-decrypt-text__text')?.textContent,
  ).toBe(TEXT);
  await expect(getComputedStyle(scramble(root)).display).toBe('none');
};

export const OrderStart: Story = {
  play: async ({ canvas, canvasElement }) => {
    const finalWidth = () =>
      Math.round(host(canvasElement).getBoundingClientRect().width);
    const { frames, widths } = await recordRun(canvasElement, () =>
      canvas.getByTestId('done'),
    );
    await finalChecks(canvasElement);
    await expect(frames.length).toBeGreaterThan(5);
    // Width never changed while glyphs shuffled.
    await expect([...widths]).toEqual([finalWidth()]);
    // Characters resolve left to right: the resolved set is always a prefix.
    for (const frame of frames) {
      const done = resolvedPositions(frame, TEXT);
      await expect(done).toEqual(done.map((_, i) => i));
    }
  },
};

export const OrderEnd: Story = {
  args: { order: 'end' },
  play: async ({ canvas, canvasElement }) => {
    const { frames } = await recordRun(canvasElement, () =>
      canvas.getByTestId('done'),
    );
    await finalChecks(canvasElement);
    const count = TEXT.replace(/ /g, '').length;
    for (const frame of frames) {
      const done = resolvedPositions(frame, TEXT);
      await expect(done).toEqual(done.map((_, i) => count - done.length + i));
    }
  },
};

export const OrderCenter: Story = {
  args: { order: 'center' },
  play: async ({ canvas, canvasElement }) => {
    const { frames } = await recordRun(canvasElement, () =>
      canvas.getByTestId('done'),
    );
    await finalChecks(canvasElement);
    // Resolves outward from the middle: always one unbroken run.
    for (const frame of frames) {
      const done = resolvedPositions(frame, TEXT);
      if (done.length > 1) {
        await expect(done[done.length - 1] - done[0]).toBe(done.length - 1);
      }
    }
  },
};

export const OrderRandom: Story = {
  args: { order: 'random', charset: 'hex', text: 'key_7f3a91c4e2b8' },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(
      () => expect(canvas.getByTestId('done')).toHaveTextContent('1'),
      { timeout: 4000 },
    );
    await expect(
      host(canvasElement).querySelector('.el-decrypt-text__text')?.textContent,
    ).toBe('key_7f3a91c4e2b8');
  },
};

/** Proportional font: the real text still sizes the host, so the width holds. */
export const Proportional: Story = {
  args: { monospace: false, text: 'Illuminated wallpaper', speed: 30 },
  play: async ({ canvas, canvasElement }) => {
    const { widths } = await recordRun(canvasElement, () =>
      canvas.getByTestId('done'),
    );
    await expect(widths.size).toBe(1);
    await expect([...widths][0]).toBe(
      Math.round(host(canvasElement).getBoundingClientRect().width),
    );
    await expect(getComputedStyle(host(canvasElement)).fontFamily).not.toMatch(
      /monospace/,
    );
    // Glyphs of another width must not wrap onto a clipped second line.
    await expect(getComputedStyle(scramble(canvasElement)).whiteSpace).toBe(
      'pre',
    );
  },
};

export const TriggerInView: Story = {
  args: { trigger: 'in-view' },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(
      () => expect(canvas.getByTestId('done')).toHaveTextContent('1'),
      { timeout: 4000 },
    );
    await finalChecks(canvasElement);
  },
};

export const TriggerHover: Story = {
  args: { trigger: 'hover', speed: 30 },
  play: async ({ canvas, canvasElement, userEvent }) => {
    // Readable until hovered.
    await expect(host(canvasElement)).not.toHaveClass(
      'el-decrypt-text--scrambled',
    );
    await userEvent.hover(host(canvasElement));
    await expect(host(canvasElement)).toHaveClass('el-decrypt-text--scrambled');
    await waitFor(
      () => expect(canvas.getByTestId('done')).toHaveTextContent('1'),
      { timeout: 4000 },
    );
    await finalChecks(canvasElement);
  },
};

export const Charsets: Story = {
  render: () => ({
    props: { text: 'DEPLOY 7F3A91' },
    moduleMetadata: { imports: [ElDecryptText, ElButton] },
    template: `<div style="display:grid;gap:0.75rem;font:600 1.25rem/1.4 var(--el-font-sans);color:var(--el-color-on-surface)">
      @for (charset of ['alphanumeric', 'hex', 'symbols', '01']; track charset) {
        <p style="margin:0;display:flex;gap:1rem;align-items:baseline" [attr.data-case]="charset">
          <code style="font-size:0.8rem;min-width:7rem">{{ charset }}</code>
          <el-decrypt-text #d [text]="text" [charset]="charset" [speed]="70" trigger="hover" />
          <el-button size="sm" variant="outline" (click)="d.play()">Run</el-button>
        </p>
      }
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector('[data-case="01"]') as HTMLElement;
    (row.querySelector('el-button button') as HTMLElement).click();
    await waitFor(() => {
      const frame =
        row.querySelector('.el-decrypt-text__scramble')?.textContent ?? '';
      return expect(frame.length).toBeGreaterThan(0);
    });
    const frame =
      row.querySelector('.el-decrypt-text__scramble')?.textContent ?? '';
    // Unresolved characters come from the custom set only.
    for (const char of frame.replace(/ /g, '')) {
      await expect('01DEPLOY7F3A9'.includes(char)).toBe(true);
    }
  },
};

/** Screen readers read the real text; the glyphs are hidden from them. */
export const ScreenReaderText: Story = {
  args: { trigger: 'hover' },
  play: async ({ canvasElement }) => {
    const text = host(canvasElement).querySelector('.el-decrypt-text__text');
    await expect(text?.textContent).toBe(TEXT);
    await expect(text?.closest('[aria-hidden]')).toBeNull();
    await expect(scramble(canvasElement)).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  },
};

export const ReducedMotion: Story = {
  args: { trigger: 'hover' },
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: (args) => ({
    props: { ...args, done: 0 },
    moduleMetadata: { imports: [ElDecryptText, ElButton] },
    template: `<p style="margin:0 0 1rem;font:600 1.5rem/1.4 var(--el-font-sans)"><el-decrypt-text #d [text]="text" trigger="hover" (decrypted)="done = done + 1" /></p>
    <el-button (click)="d.play()">Play</el-button>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await finalChecks(canvasElement);
    // Hover does nothing.
    await userEvent.hover(host(canvasElement));
    await expect(host(canvasElement)).not.toHaveClass(
      'el-decrypt-text--scrambled',
    );
    await expect(scramble(canvasElement).textContent).toBe('');
    // play() shows the text at once and still reports completion.
    await userEvent.click(canvas.getByRole('button', { name: 'Play' }));
    await expect(canvas.getByTestId('done')).toHaveTextContent('1');
    await finalChecks(canvasElement);
  },
};
