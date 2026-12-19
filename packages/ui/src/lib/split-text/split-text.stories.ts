import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// animation durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElSplitText } from './split-text';

const meta: Meta<ElSplitText> = {
  title: 'Motion/Split Text',
  component: ElSplitText,
  argTypes: {
    by: { control: 'select', options: ['chars', 'words', 'lines'] },
    preset: {
      control: 'select',
      options: ['fade-up', 'blur-up', 'slide-left', 'scale'],
    },
    trigger: { control: 'select', options: ['mount', 'in-view', 'manual'] },
    duration: {
      control: 'select',
      options: ['instant', 'fast', 'normal', 'slow', 'slower'],
    },
    stagger: { control: { type: 'range', min: 0, max: 150, step: 5 } },
  },
  args: {
    text: 'Ship forms faster',
    by: 'words',
    preset: 'fade-up',
    stagger: 40,
    duration: 'slow',
    trigger: 'mount',
  },
  render: (args) => ({
    props: { ...args, done: 0 },
    moduleMetadata: { imports: [ElSplitText] },
    template: `<h1 style="font:600 2.5rem/1.2 var(--el-font-sans);margin:0">
      <el-split-text [text]="text" [by]="by" [preset]="preset" [stagger]="stagger" [duration]="duration" [trigger]="trigger" (finished)="done = done + 1" />
    </h1>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
};

export default meta;
type Story = StoryObj<ElSplitText>;

const parts = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLElement>('.el-split-text__part'));

const opacities = (root: Element) =>
  parts(root).map((part) => getComputedStyle(part).opacity);

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const host = canvasElement.querySelector('el-split-text') as HTMLElement;
    await expect(parts(host).map((p) => p.textContent)).toEqual([
      'Ship',
      'forms',
      'faster',
    ]);
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('1'),
    );
    await expect(opacities(host)).toEqual(['1', '1', '1']);
    await expect(host).not.toHaveClass('el-split-text--playing');
  },
};

/** The heading is read once: from the hidden copy, never piece by piece. */
export const ScreenReaderText: Story = {
  args: { by: 'chars', text: 'Invoices, sorted.' },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Invoices, sorted.' }),
    ).toBeInTheDocument();
    const host = canvasElement.querySelector('el-split-text') as HTMLElement;
    const label = host.querySelector('.el-split-text__label');
    await expect(label?.textContent).toBe('Invoices, sorted.');
    await expect(label?.closest('[aria-hidden]')).toBeNull();
    const pieces = host.querySelector('.el-split-text__parts');
    await expect(pieces).toHaveAttribute('aria-hidden', 'true');
    // Every visible piece sits inside the aria-hidden container.
    for (const part of parts(host)) {
      await expect(part.closest('[aria-hidden="true"]')).toBe(pieces);
    }
    // Joining the pieces and spaces gives the sentence back.
    await expect(pieces?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Invoices, sorted.',
    );
  },
};

const PRESETS = ['fade-up', 'blur-up', 'slide-left', 'scale'] as const;
const MODES = ['chars', 'words', 'lines'] as const;

/** Every preset with every split mode, all finishing in their final state. */
export const PresetsBySplitMode: Story = {
  render: () => ({
    props: { presets: PRESETS, modes: MODES, done: 0 },
    moduleMetadata: { imports: [ElSplitText] },
    template: `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,12rem));gap:1rem 2rem;font:600 1.125rem/1.4 var(--el-font-sans)">
      @for (preset of presets; track preset) {
        @for (mode of modes; track mode) {
          <div [attr.data-case]="preset + '/' + mode">
            <el-split-text text="Ship forms faster today" [by]="mode" [preset]="preset" duration="fast" [stagger]="10" trigger="mount" (finished)="done = done + 1" />
          </div>
        }
      }
    </div>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('12'),
    );
    for (const preset of PRESETS) {
      for (const mode of MODES) {
        const box = canvasElement.querySelector(
          `[data-case="${preset}/${mode}"]`,
        );
        const host = box?.querySelector('el-split-text') as HTMLElement;
        await expect(host).toHaveClass(`el-split-text--${preset}`);
        // "Ship forms faster today": 20 graphemes or 4 words.
        await expect(parts(host)).toHaveLength(mode === 'chars' ? 20 : 4);
        await expect(new Set(opacities(host))).toEqual(new Set(['1']));
        await expect(
          parts(host).every((p) => getComputedStyle(p).transform === 'none'),
        ).toBe(true);
      }
    }
  },
};

/** `by="lines"` staggers whole wrapped lines: words on one line share `--i`. */
export const LinesFollowWrapping: Story = {
  args: {
    by: 'lines',
    text: 'Track every invoice from draft to paid without a spreadsheet',
  },
  render: (args) => ({
    props: { ...args, width: 16, done: 0 },
    moduleMetadata: { imports: [ElSplitText] },
    template: `<p data-testid="box" [style.width.rem]="width" style="font:600 1.5rem/1.3 var(--el-font-sans);margin:0">
      <el-split-text [text]="text" by="lines" [preset]="preset" [stagger]="80" trigger="mount" (finished)="done = done + 1" />
    </p>
    <button type="button" (click)="width = 40">Widen</button>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const host = canvasElement.querySelector('el-split-text') as HTMLElement;
    const lineOf = () =>
      parts(host).map((p) => p.style.getPropertyValue('--i'));
    const tops = () => parts(host).map((p) => p.offsetTop);
    await waitFor(() => expect(new Set(lineOf()).size).toBeGreaterThan(1));
    // Same offsetTop ⇔ same line index.
    const t = tops();
    const l = lineOf();
    for (let i = 1; i < t.length; i++) {
      await expect(t[i] === t[i - 1]).toBe(l[i] === l[i - 1]);
    }
    const narrow = new Set(lineOf()).size;
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('1'),
    );

    // Re-grouped after the box is resized: fewer lines when it is wider.
    await userEvent.click(canvas.getByRole('button', { name: 'Widen' }));
    await waitFor(() => expect(new Set(lineOf()).size).toBeLessThan(narrow));
  },
};

export const Manual: Story = {
  args: { trigger: 'manual', preset: 'blur-up', duration: 'fast', stagger: 20 },
  render: (args) => ({
    props: { ...args, done: 0 },
    moduleMetadata: { imports: [ElSplitText, ElButton] },
    template: `<h2 style="font:600 2rem/1.2 var(--el-font-sans);margin:0 0 1rem">
      <el-split-text #intro [text]="text" [by]="by" [preset]="preset" [stagger]="stagger" [duration]="duration" trigger="manual" (finished)="done = done + 1" />
    </h2>
    <el-button (click)="intro.play()">Play</el-button>
    <el-button variant="outline" (click)="intro.reset()">Reset</el-button>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const host = canvasElement.querySelector('el-split-text') as HTMLElement;
    // Hidden until play() is called.
    await expect(host).toHaveClass('el-split-text--pending');
    await expect(new Set(opacities(host))).toEqual(new Set(['0']));

    await userEvent.click(canvas.getByRole('button', { name: 'Play' }));
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('1'),
    );
    await expect(new Set(opacities(host))).toEqual(new Set(['1']));

    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(host).toHaveClass('el-split-text--pending');
    await userEvent.click(canvas.getByRole('button', { name: 'Play' }));
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('2'),
    );
  },
};

export const InView: Story = {
  args: { trigger: 'in-view', duration: 'fast' },
  render: (args) => ({
    props: { ...args, done: 0 },
    moduleMetadata: { imports: [ElSplitText] },
    template: `<p data-testid="done" style="font-size:0.75rem">{{ done }}</p>
    <div data-testid="scroller" style="height:12rem;overflow:auto;border:1px solid var(--el-color-outline-variant)">
      <div style="height:40rem"></div>
      <h2 style="font:600 1.75rem/1.2 var(--el-font-sans);margin:0 0 2rem">
        <el-split-text [text]="'Reconcile payouts in one place'" [preset]="preset" [duration]="duration" trigger="in-view" (finished)="done = done + 1" />
      </h2>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const host = canvasElement.querySelector('el-split-text') as HTMLElement;
    await new Promise((resolve) => setTimeout(resolve, 200));
    // Off-screen: still waiting.
    await expect(host).toHaveClass('el-split-text--pending');
    await expect(canvas.getByTestId('done')).toHaveTextContent('0');

    canvas.getByTestId('scroller').scrollTop = 10000;
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('1'),
    );
    await expect(new Set(opacities(host))).toEqual(new Set(['1']));
  },
};

/** Graphemes stay whole, Han and kana may wrap between characters, RTL keeps its order. */
export const EmojiCjkAndRtl: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElSplitText] },
    template: `<div style="display:grid;gap:1rem;font:600 1.5rem/1.4 var(--el-font-sans)">
      <p style="margin:0" data-case="emoji"><el-split-text text="Family 👩‍👩‍👧 trip 🇯🇵 café" by="chars" trigger="mount" duration="fast" [stagger]="10" /></p>
      <p style="margin:0" data-case="cjk"><el-split-text text="請求書を自動で送信" by="words" trigger="mount" duration="fast" /></p>
      <p style="margin:0" dir="rtl" lang="ar" data-case="rtl"><el-split-text text="أرسل الفواتير تلقائيا" preset="slide-left" by="words" trigger="mount" duration="fast" /></p>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = (name: string) =>
      canvasElement.querySelector(
        `[data-case="${name}"] el-split-text`,
      ) as HTMLElement;

    const emoji = parts(host('emoji')).map((p) => p.textContent);
    await expect(emoji).toContain('👩‍👩‍👧');
    await expect(emoji).toContain('🇯🇵');
    await expect(emoji).toContain('é');
    await expect(emoji).toHaveLength(16);

    // Each CJK piece is its own word box, so the line can break between them.
    const cjk = host('cjk');
    await expect(parts(cjk).length).toBeGreaterThan(1);
    await expect(cjk.querySelectorAll('.el-split-text__word')).toHaveLength(
      parts(cjk).length,
    );
    await expect(
      parts(cjk)
        .map((p) => p.textContent)
        .join(''),
    ).toBe('請求書を自動で送信');

    const rtl = host('rtl');
    await expect(parts(rtl).map((p) => p.textContent)).toEqual([
      'أرسل',
      'الفواتير',
      'تلقائيا',
    ]);
    // Slides in from the left in RTL: the direction token flips.
    await expect(
      getComputedStyle(rtl)
        .getPropertyValue('--el-split-text-direction')
        .trim(),
    ).toBe('-1');
  },
};

export const ReducedMotion: Story = {
  args: { trigger: 'manual', preset: 'blur-up' },
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: (args) => ({
    props: { ...args, done: 0 },
    moduleMetadata: { imports: [ElSplitText, ElButton] },
    template: `<h2 style="font:600 2rem/1.2 var(--el-font-sans);margin:0 0 1rem">
      <el-split-text #intro [text]="text" [by]="by" [preset]="preset" trigger="manual" (finished)="done = done + 1" />
    </h2>
    <el-button (click)="intro.play()">Play</el-button>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const host = canvasElement.querySelector('el-split-text') as HTMLElement;
    // Final state from the start, even with a manual trigger.
    await expect(host).not.toHaveClass('el-split-text--pending');
    await expect(new Set(opacities(host))).toEqual(new Set(['1']));
    await expect(
      parts(host).every((p) => getComputedStyle(p).filter === 'none'),
    ).toBe(true);

    await userEvent.click(canvas.getByRole('button', { name: 'Play' }));
    await expect(canvas.getByTestId('done')).toHaveTextContent('1');
    await expect(host).not.toHaveClass('el-split-text--playing');
  },
};
