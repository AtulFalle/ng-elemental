import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// animation durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElRotatingText } from './rotating-text';

const WORDS = ['forms', 'tables', 'dashboards'];

const meta: Meta<ElRotatingText> = {
  title: 'Motion/Rotating Text',
  component: ElRotatingText,
  argTypes: {
    preset: { control: 'select', options: ['slide-up', 'blur', 'flip'] },
    by: { control: 'select', options: ['word', 'chars'] },
    reducedMode: { control: 'select', options: ['first', 'all'] },
    interval: { control: { type: 'range', min: 600, max: 5000, step: 100 } },
  },
  args: {
    words: WORDS,
    interval: 2200,
    preset: 'slide-up',
    by: 'word',
    pauseOnHover: true,
    loop: true,
  },
  render: (args) => ({
    props: { ...args, changes: [] as number[] },
    moduleMetadata: { imports: [ElRotatingText] },
    template: `<h1 style="font:600 2.5rem/1.2 var(--el-font-sans);margin:0">
      Build <el-rotating-text [words]="words" [interval]="interval" [preset]="preset" [by]="by" [pauseOnHover]="pauseOnHover" [loop]="loop" [reducedMode]="reducedMode" (changed)="changes.push($event)" /> in an afternoon
    </h1>
    <p data-testid="changes" style="font-size:0.75rem">{{ changes.join(',') }}</p>`,
  }),
};

export default meta;
type Story = StoryObj<ElRotatingText>;

const host = (root: Element) =>
  root.querySelector('el-rotating-text') as HTMLElement;

/** The word on screen (not the one leaving). */
const shown = (root: Element) =>
  host(root)
    .querySelector(
      '.el-rotating-text__word:not(.el-rotating-text__word--leave)',
    )
    ?.textContent?.trim() ?? '';

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const Default: Story = {
  args: { interval: 500 },
  play: async ({ canvas, canvasElement }) => {
    await expect(shown(canvasElement)).toBe('forms');
    await waitFor(() => expect(shown(canvasElement)).toBe('tables'), {
      timeout: 1500,
    });
    await waitFor(() => expect(shown(canvasElement)).toBe('dashboards'), {
      timeout: 1500,
    });
    // Loops back to the first word.
    await waitFor(() => expect(shown(canvasElement)).toBe('forms'), {
      timeout: 1500,
    });
    await expect(canvas.getByTestId('changes').textContent).toMatch(/^1,2,0/);
  },
};

/** The box follows the word's width, so "in an afternoon" sits right after it. */
export const WidthFollowsWord: Story = {
  args: { interval: 500 },
  play: async ({ canvasElement }) => {
    const window = host(canvasElement).querySelector(
      '.el-rotating-text__window',
    ) as HTMLElement;
    const word = () =>
      host(canvasElement).querySelector(
        '.el-rotating-text__word:not(.el-rotating-text__word--leave)',
      ) as HTMLElement;
    await waitFor(() =>
      expect(
        Math.abs(window.getBoundingClientRect().width - word().offsetWidth),
      ).toBeLessThan(1),
    );
    await waitFor(() => expect(shown(canvasElement)).toBe('dashboards'), {
      timeout: 2000,
    });
    // After the width transition, the box matches the longer word.
    await waitFor(() =>
      expect(
        Math.abs(window.getBoundingClientRect().width - word().offsetWidth),
      ).toBeLessThan(1),
    );
  },
};

export const Presets: Story = {
  render: () => ({
    props: { words: WORDS },
    moduleMetadata: { imports: [ElRotatingText] },
    template: `<div style="display:grid;gap:0.75rem;font:600 1.75rem/1.3 var(--el-font-sans)">
      <p style="margin:0" data-case="slide-up">Build <el-rotating-text [words]="words" [interval]="700" preset="slide-up" /></p>
      <p style="margin:0" data-case="blur">Build <el-rotating-text [words]="words" [interval]="700" preset="blur" /></p>
      <p style="margin:0" data-case="flip">Build <el-rotating-text [words]="words" [interval]="700" preset="flip" /></p>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    for (const preset of ['slide-up', 'blur', 'flip']) {
      const row = canvasElement.querySelector(
        `[data-case="${preset}"]`,
      ) as HTMLElement;
      await expect(host(row)).toHaveClass(`el-rotating-text--${preset}`);
      await waitFor(() => expect(shown(row)).toBe('tables'), {
        timeout: 2000,
      });
    }
    // Leaving words are removed once their animation ends.
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll('.el-rotating-text__word--leave'),
      ).toHaveLength(0),
    );
  },
};

/** Letters of the incoming word are staggered; emoji stay whole. */
export const Chars: Story = {
  args: {
    by: 'chars',
    preset: 'blur',
    interval: 600,
    words: ['forms', 'tables', 'reports 📈'],
  },
  play: async ({ canvasElement }) => {
    const letters = () =>
      Array.from(
        host(canvasElement).querySelectorAll<HTMLElement>(
          '.el-rotating-text__word:not(.el-rotating-text__word--leave) .el-rotating-text__char',
        ),
      ).map((c) => c.textContent);
    await expect(letters()).toEqual(['f', 'o', 'r', 'm', 's']);
    await waitFor(() => expect(shown(canvasElement)).toBe('reports 📈'), {
      timeout: 2500,
    });
    await expect(letters().at(-1)).toBe('📈');
  },
};

export const PauseOnHover: Story = {
  args: { interval: 400 },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.hover(host(canvasElement));
    const word = shown(canvasElement);
    await pause(1000);
    await expect(shown(canvasElement)).toBe(word);
    await userEvent.unhover(host(canvasElement));
    await waitFor(() => expect(shown(canvasElement)).not.toBe(word), {
      timeout: 1500,
    });
  },
};

export const NoLoop: Story = {
  args: { interval: 400, loop: false },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(shown(canvasElement)).toBe('dashboards'), {
      timeout: 2000,
    });
    await pause(1000);
    await expect(shown(canvasElement)).toBe('dashboards');
    await expect(canvas.getByTestId('changes')).toHaveTextContent('1,2');
  },
};

/** Screen readers read the list once; the rotating word is hidden. */
export const ScreenReaderText: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('heading', {
        level: 1,
        name: 'Build forms, tables, dashboards in an afternoon',
      }),
    ).toBeInTheDocument();
    const window = host(canvasElement).querySelector(
      '.el-rotating-text__window',
    );
    await expect(window).toHaveAttribute('aria-hidden', 'true');
    await expect(host(canvasElement).querySelector('[aria-live]')).toBeNull();
  },
};

const reduced = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

export const ReducedMotion: Story = {
  args: { interval: 300 },
  decorators: [reduced],
  play: async ({ canvas, canvasElement }) => {
    await expect(shown(canvasElement)).toBe('forms');
    await pause(1000);
    await expect(shown(canvasElement)).toBe('forms');
    await expect(canvas.getByTestId('changes')).toHaveTextContent('');
    await expect(
      host(canvasElement).querySelectorAll('.el-rotating-text__word'),
    ).toHaveLength(1);
  },
};

export const ReducedMotionAllWords: Story = {
  args: { interval: 300, reducedMode: 'all' },
  decorators: [reduced],
  play: async ({ canvasElement }) => {
    await expect(shown(canvasElement)).toBe('forms / tables / dashboards');
    await pause(800);
    await expect(shown(canvasElement)).toBe('forms / tables / dashboards');
  },
};
