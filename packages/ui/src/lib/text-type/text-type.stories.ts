import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElTextType } from './text-type';

const meta: Meta<ElTextType> = {
  title: 'Motion/Text Type',
  component: ElTextType,
  argTypes: {
    cursor: {
      control: 'select',
      options: ['bar', 'block', 'underscore', 'none'],
    },
    trigger: { control: 'select', options: ['mount', 'in-view', 'manual'] },
    speed: { control: { type: 'range', min: 10, max: 200, step: 5 } },
  },
  args: {
    strings: ['npx @ng-elemental/cli add button'],
    speed: 30,
    speedJitter: 0.3,
    deleteSpeed: 20,
    pause: 400,
    loop: false,
    cursor: 'block',
    trigger: 'mount',
  },
  render: (args) => ({
    props: { ...args, typedLog: [] as number[], done: 0 },
    moduleMetadata: { imports: [ElTextType] },
    template: `<pre style="font:500 1rem/1.5 var(--el-font-mono, monospace);margin:0;padding:1rem;border-radius:0.5rem;background:var(--el-color-surface-container);color:var(--el-color-on-surface)">$ <el-text-type [strings]="strings" [speed]="speed" [speedJitter]="speedJitter" [deleteSpeed]="deleteSpeed" [pause]="pause" [loop]="loop" [cursor]="cursor" [trigger]="trigger" (typed)="typedLog.push($event)" (finished)="done = done + 1" /></pre>
    <p data-testid="typed" style="font-size:0.75rem">{{ typedLog.join(',') }}</p>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
};

export default meta;
type Story = StoryObj<ElTextType>;

const host = (root: Element) =>
  root.querySelector('el-text-type') as HTMLElement;
const shown = (root: Element) =>
  host(root).querySelector('.el-text-type__text')?.textContent ?? '';

export const SingleString: Story = {
  play: async ({ canvas, canvasElement }) => {
    const frames = new Set<string>();
    const observer = new MutationObserver(() =>
      frames.add(shown(canvasElement)),
    );
    observer.observe(host(canvasElement), {
      subtree: true,
      childList: true,
      characterData: true,
    });
    await waitFor(
      () => expect(canvas.getByTestId('done')).toHaveTextContent('1'),
      { timeout: 3000 },
    );
    observer.disconnect();
    await expect(shown(canvasElement)).toBe('npx @ng-elemental/cli add button');
    await expect(canvas.getByTestId('typed')).toHaveTextContent('0');
    // Typed one character at a time: every frame is a prefix of the string.
    await expect(frames.size).toBeGreaterThan(10);
    for (const frame of frames) {
      await expect('npx @ng-elemental/cli add button'.startsWith(frame)).toBe(
        true,
      );
    }
    // The caret blinks again once typing has stopped.
    await expect(host(canvasElement)).not.toHaveClass('el-text-type--active');
  },
};

export const LoopWithDelete: Story = {
  args: {
    strings: ['Summarise this ticket', 'Draft a reply', 'Close as duplicate'],
    loop: true,
    speed: 20,
    pause: 200,
    cursor: 'bar',
  },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(shown(canvasElement)).toBe('Draft a reply'), {
      timeout: 3000,
    });
    // Deletes back to nothing before the next string.
    await waitFor(() => expect(shown(canvasElement)).toBe(''), {
      timeout: 3000,
    });
    await waitFor(
      () => expect(canvas.getByTestId('typed')).toHaveTextContent('0,1,2,0'),
      { timeout: 6000 },
    );
    await expect(canvas.getByTestId('done')).toHaveTextContent('0');
  },
};

/** Emoji and accented letters are typed whole, never half a character. */
export const Graphemes: Story = {
  args: { strings: ['Déployé 🚀👩🏽‍💻'], speed: 40, cursor: 'underscore' },
  play: async ({ canvas, canvasElement }) => {
    const frames = new Set<string>();
    const observer = new MutationObserver(() =>
      frames.add(shown(canvasElement)),
    );
    observer.observe(host(canvasElement), {
      subtree: true,
      childList: true,
      characterData: true,
    });
    await waitFor(
      () => expect(canvas.getByTestId('done')).toHaveTextContent('1'),
      { timeout: 3000 },
    );
    observer.disconnect();
    await expect(shown(canvasElement)).toBe('Déployé 🚀👩🏽‍💻');
    // No frame ends in a lone surrogate or a dangling joiner.
    for (const frame of frames) {
      await expect(frame).not.toMatch(/[\uD800-\uDBFF]$|\u200D$/);
    }
  },
};

export const Cursors: Story = {
  render: () => ({
    props: { strings: ['Deploy finished'] },
    moduleMetadata: { imports: [ElTextType] },
    template: `<div style="display:grid;gap:0.75rem;font:600 1.5rem/1.3 var(--el-font-sans)">
      @for (cursor of ['bar', 'block', 'underscore', 'none']; track cursor) {
        <p style="margin:0" [attr.data-case]="cursor">{{ cursor }}: <el-text-type [strings]="strings" [cursor]="$any(cursor)" [speed]="20" trigger="mount" /></p>
      }
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    for (const cursor of ['bar', 'block', 'underscore']) {
      const row = canvasElement.querySelector(`[data-case="${cursor}"]`);
      const caret = row?.querySelector('.el-text-type__cursor') as HTMLElement;
      await expect(getComputedStyle(caret).display).toBe('inline-block');
    }
    const none = canvasElement.querySelector(
      '[data-case="none"] .el-text-type__cursor',
    ) as HTMLElement;
    await expect(getComputedStyle(none).display).toBe('none');
    await waitFor(() =>
      expect(
        shown(canvasElement.querySelector('[data-case="bar"]') as Element),
      ).toBe('Deploy finished'),
    );
  },
};

/** Screen readers read the full text once; the typing is hidden. */
export const ScreenReaderText: Story = {
  args: { trigger: 'manual' },
  play: async ({ canvasElement }) => {
    const label = host(canvasElement).querySelector('.el-text-type__label');
    await expect(label?.textContent).toBe('npx @ng-elemental/cli add button');
    await expect(label?.closest('[aria-hidden]')).toBeNull();
    await expect(
      host(canvasElement).querySelector('.el-text-type__display'),
    ).toHaveAttribute('aria-hidden', 'true');
    // Waiting for play(): nothing typed yet.
    await expect(shown(canvasElement)).toBe('');
  },
};

export const ReducedMotion: Story = {
  args: { trigger: 'manual', loop: true },
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: (args) => ({
    props: { ...args, done: 0 },
    moduleMetadata: { imports: [ElTextType, ElButton] },
    template: `<p style="font:500 1rem/1.5 monospace;margin:0 0 1rem">$ <el-text-type #cli [strings]="strings" [cursor]="cursor" [loop]="loop" trigger="manual" (finished)="done = done + 1" /></p>
    <el-button (click)="cli.play()">Play</el-button>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    // The full string and a still caret from the start.
    await expect(shown(canvasElement)).toBe('npx @ng-elemental/cli add button');
    await expect(host(canvasElement)).toHaveClass('el-text-type--still');
    const caret = host(canvasElement).querySelector(
      '.el-text-type__cursor',
    ) as HTMLElement;
    await expect(getComputedStyle(caret).animationName).toBe('none');
    await userEvent.click(canvas.getByRole('button', { name: 'Play' }));
    await expect(canvas.getByTestId('done')).toHaveTextContent('1');
    await expect(shown(canvasElement)).toBe('npx @ng-elemental/cli add button');
  },
};
