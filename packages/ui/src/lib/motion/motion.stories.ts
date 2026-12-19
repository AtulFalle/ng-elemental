import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and these
// stories assert on token values.
import '../../styles/tokens.scss';
import { provideElMotion, splitText } from './motion';
import {
  ElMotionDemoLoop,
  ElMotionDemoSplit,
  ElMotionDemoTokens,
} from './motion.story-host';

const meta: Meta = {
  title: 'Motion/Foundation',
};

export default meta;
type Story = StoryObj;

const texts = (input: string, mode: 'chars' | 'words' | 'lines') =>
  splitText(input, mode).map((s) => s.text);

const num = (root: HTMLElement, id: string) =>
  Number(root.querySelector(`[data-testid="${id}"]`)?.textContent?.trim());

const text = (root: HTMLElement, id: string) =>
  root.querySelector(`[data-testid="${id}"]`)?.textContent?.trim();

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const Tokens: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElMotionDemoTokens] },
    template: `<el-motion-demo-tokens />`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const values = Array.from(
      canvasElement.querySelectorAll('[data-testid="duration-value"]'),
    ).map((el) => el.textContent?.trim());
    await expect(values).toEqual(['80ms', '150ms', '250ms', '400ms', '700ms']);

    const root = getComputedStyle(document.documentElement);
    for (const token of [
      '--el-ease-standard',
      '--el-ease-emphasized',
      '--el-ease-decelerate',
      '--el-ease-accelerate',
    ]) {
      await expect(root.getPropertyValue(token)).toContain('cubic-bezier');
    }
    await expect(root.getPropertyValue('--el-ease-spring')).toContain(
      'linear(',
    );

    // The spring curve is valid CSS: an element can use it as its easing.
    const probe = document.createElement('div');
    probe.style.transitionTimingFunction = 'var(--el-ease-spring)';
    document.body.append(probe);
    await expect(getComputedStyle(probe).transitionTimingFunction).toContain(
      'linear(',
    );
    probe.remove();

    await userEvent.click(canvas.getByRole('button', { name: 'Play' }));
    await expect(
      canvas.getByRole('button', { name: 'Reset' }),
    ).toBeInTheDocument();
  },
};

export const SplitText: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElMotionDemoSplit] },
    template: `<el-motion-demo-split />`,
  }),
  play: async () => {
    // ASCII: one segment per character, spaces kept and not counted.
    const ascii = splitText('Hi you', 'chars');
    await expect(ascii.map((s) => s.text)).toEqual([
      'H',
      'i',
      ' ',
      'y',
      'o',
      'u',
    ]);
    await expect(ascii.map((s) => s.index)).toEqual([0, 1, -1, 2, 3, 4]);
    await expect(ascii[2].whitespace).toBe(true);

    // Emoji with a skin tone, a flag and a combining accent stay whole.
    await expect(texts('a👍🏽🇮🇳é', 'chars')).toEqual(['a', '👍🏽', '🇮🇳', 'é']);
    await expect(texts('👨‍👩‍👧', 'chars')).toEqual(['👨‍👩‍👧']);

    // Words keep punctuation as its own segment, spaces as whitespace.
    const words = splitText('Paid, on time.', 'words');
    await expect(words.map((s) => s.text).join('')).toBe('Paid, on time.');
    await expect(words.filter((s) => !s.whitespace).map((s) => s.text)).toEqual(
      ['Paid', ',', 'on', 'time', '.'],
    );

    // RTL: logical order is kept; the browser handles display order.
    await expect(texts('שלום עולם', 'words')).toEqual(['שלום', ' ', 'עולם']);

    // CJK has no spaces; Intl.Segmenter finds the word boundaries.
    const cjk = texts('今日は晴れです', 'words');
    await expect(cjk.length).toBeGreaterThan(1);
    await expect(cjk.join('')).toBe('今日は晴れです');

    // Lines split on explicit breaks only.
    const lines = splitText('First line\nSecond line', 'lines');
    await expect(lines.map((s) => s.text)).toEqual([
      'First line',
      '\n',
      'Second line',
    ]);
    await expect(lines.map((s) => s.index)).toEqual([0, -1, 1]);

    await expect(splitText('', 'chars')).toEqual([]);
  },
};

export const RafLoop: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElMotionDemoLoop] },
    template: `<el-motion-demo-loop />`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await waitFor(() =>
      expect(num(canvasElement, 'frames')).toBeGreaterThan(5),
    );
    await expect(text(canvasElement, 'active')).toBe('true');

    // Off-screen: the loop pauses.
    await userEvent.click(
      canvas.getByRole('button', { name: 'Move off-screen' }),
    );
    await waitFor(() => expect(text(canvasElement, 'active')).toBe('false'));
    const paused = num(canvasElement, 'frames');
    await wait(200);
    await expect(num(canvasElement, 'frames')).toBe(paused);

    // Back on screen: it resumes, and the paused time is not one long frame.
    await userEvent.click(
      canvas.getByRole('button', { name: 'Move on-screen' }),
    );
    await waitFor(() =>
      expect(num(canvasElement, 'frames')).toBeGreaterThan(paused + 3),
    );
    await expect(num(canvasElement, 'max-dt')).toBeLessThan(150);

    // Hidden tab: the loop pauses until the page is visible again.
    const state = Object.getOwnPropertyDescriptor(
      Document.prototype,
      'visibilityState',
    );
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'hidden',
    });
    document.dispatchEvent(new Event('visibilitychange'));
    await waitFor(() => expect(text(canvasElement, 'active')).toBe('false'));
    delete (document as unknown as Record<string, unknown>)['visibilityState'];
    if (state) {
      await expect(document.visibilityState).toBe('visible');
    }
    document.dispatchEvent(new Event('visibilitychange'));
    await waitFor(() => expect(text(canvasElement, 'active')).toBe('true'));

    // stop() and start().
    await userEvent.click(canvas.getByRole('button', { name: 'Stop' }));
    await waitFor(() => expect(text(canvasElement, 'active')).toBe('false'));
    await userEvent.click(canvas.getByRole('button', { name: 'Start' }));
    await waitFor(() => expect(text(canvasElement, 'active')).toBe('true'));
  },
};

/** provideElMotion({ reducedMotion: 'always' }): no loop, CSS durations scale to 0. */
export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElMotionDemoLoop] },
    template: `<el-motion-demo-loop />`,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(text(canvasElement, 'reduced')).toBe('true'));
    await waitFor(() =>
      expect(text(canvasElement, 'in-viewport')).toBe('true'),
    );
    await wait(150);
    await expect(text(canvasElement, 'active')).toBe('false');
    await expect(num(canvasElement, 'frames')).toBe(0);
    await expect(document.documentElement).toHaveAttribute(
      'data-el-motion',
      'reduce',
    );
    await expect(
      getComputedStyle(document.documentElement)
        .getPropertyValue('--el-motion-scale')
        .trim(),
    ).toBe('0');
  },
};
