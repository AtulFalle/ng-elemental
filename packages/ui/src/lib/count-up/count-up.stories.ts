import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElProgress } from '../progress/progress';
import { ElStat } from '../stat/stat';
import { ElCountUp } from './count-up';

const meta: Meta<ElCountUp> = {
  title: 'Motion/Count Up',
  component: ElCountUp,
  argTypes: {
    format: {
      control: 'select',
      options: ['number', 'compact', 'currency', 'percent'],
    },
    easing: {
      control: 'select',
      options: ['standard', 'decelerate', 'linear'],
    },
    trigger: { control: 'select', options: ['mount', 'in-view', 'manual'] },
    duration: { control: { type: 'range', min: 0, max: 4000, step: 100 } },
  },
  args: {
    to: 12400,
    from: 0,
    duration: 1200,
    easing: 'decelerate',
    format: 'number',
    trigger: 'mount',
    locale: 'en-US',
  },
  render: (args) => ({
    props: { ...args, done: 0 },
    moduleMetadata: { imports: [ElCountUp] },
    template: `<p style="font:600 2.5rem/1.2 var(--el-font-sans);margin:0">
      <el-count-up [to]="to" [from]="from" [duration]="duration" [easing]="easing" [format]="format" [formatOptions]="formatOptions" [locale]="locale" [trigger]="trigger" (finished)="done = done + 1" />
    </p>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
};

export default meta;
type Story = StoryObj<ElCountUp>;

const shown = (host: Element) =>
  host.querySelector('.el-count-up__value')?.textContent ?? '';

const spoken = (host: Element) =>
  host.querySelector('.el-count-up__label')?.textContent ?? '';

/** Host widths sampled on every frame until `finished` fires. */
async function widthsWhileCounting(
  host: HTMLElement,
  done: HTMLElement,
): Promise<number[]> {
  const widths: number[] = [];
  await new Promise<void>((resolve) => {
    const sample = () => {
      widths.push(host.getBoundingClientRect().width);
      if (done.textContent?.trim() === '0') {
        requestAnimationFrame(sample);
      } else {
        resolve();
      }
    };
    requestAnimationFrame(sample);
  });
  return widths;
}

/** Integer count: the host width does not change while it counts. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    const widths = await widthsWhileCounting(host, canvas.getByTestId('done'));
    await expect(widths.length).toBeGreaterThan(5);
    await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(0.5);
    await expect(shown(host)).toBe('12,400');
    await expect(spoken(host)).toBe('12,400');
    await expect(host).not.toHaveClass('el-count-up--playing');
  },
};

/** Every frame keeps the decimals of the end value, so the width holds. */
export const Decimals: Story = {
  args: { to: 4.75, duration: 800 },
  play: async ({ canvas, canvasElement }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    const frames = new Set<string>();
    const observer = new MutationObserver(() => frames.add(shown(host)));
    observer.observe(host, {
      subtree: true,
      characterData: true,
      childList: true,
    });
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('1'),
    );
    observer.disconnect();
    await expect(shown(host)).toBe('4.75');
    for (const frame of frames) {
      await expect(frame).toMatch(/^\d\.\d\d$/);
    }
  },
};

export const Currency: Story = {
  render: () => ({
    props: { done: 0 },
    moduleMetadata: { imports: [ElCountUp] },
    template: `<div style="display:grid;gap:0.5rem;font:600 2rem/1.2 var(--el-font-sans)">
      <span data-case="inr"><el-count-up [to]="1240000" format="currency" [formatOptions]="{ currency: 'INR' }" locale="en-IN" [duration]="900" trigger="mount" (finished)="done = done + 1" /></span>
      <span data-case="usd"><el-count-up [to]="48210" format="currency" [formatOptions]="{ currency: 'USD', maximumFractionDigits: 0 }" locale="en-US" [duration]="900" trigger="mount" (finished)="done = done + 1" /></span>
    </div>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('2'),
    );
    const inr = canvasElement.querySelector('[data-case="inr"] el-count-up') as HTMLElement;
    const usd = canvasElement.querySelector('[data-case="usd"] el-count-up') as HTMLElement;
    // Indian digit grouping comes from the locale, not from the component.
    await expect(shown(inr)).toBe('₹12,40,000.00');
    await expect(shown(usd)).toBe('$48,210');
    await expect(spoken(usd)).toBe('$48,210');
  },
};

export const Percent: Story = {
  args: {
    to: 0.274,
    format: 'percent',
    formatOptions: { maximumFractionDigits: 1 },
    duration: 800,
  },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('1'),
    );
    await expect(shown(canvasElement.querySelector('el-count-up') as HTMLElement)).toBe(
      '27.4%',
    );
  },
};

export const Compact: Story = {
  args: { to: 2_450_000, format: 'compact', duration: 800 },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('1'),
    );
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    await expect(shown(host)).toBe('2.5M');
    await expect(spoken(host)).toBe('2.5M');
  },
};

export const CountingDown: Story = {
  args: { from: 30, to: 0, duration: 800, easing: 'linear' },
  play: async ({ canvas, canvasElement }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    const widths = await widthsWhileCounting(host, canvas.getByTestId('done'));
    await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(0.5);
    await expect(shown(host)).toBe('0');
  },
};

/** A new `to` mid-count carries on from the number on screen. */
export const ValueChangeMidAnimation: Story = {
  render: () => ({
    props: { target: 1000, done: 0 },
    moduleMetadata: { imports: [ElCountUp, ElButton] },
    template: `<p style="font:600 2.5rem/1.2 var(--el-font-sans);margin:0 0 1rem">
      <el-count-up [to]="target" [duration]="1500" easing="linear" locale="en-US" trigger="mount" (finished)="done = done + 1" />
    </p>
    <el-button (click)="target = 250">Set to 250</el-button>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    const value = () => Number(shown(host).replace(/,/g, ''));
    await waitFor(() => expect(value()).toBeGreaterThan(300), {
      timeout: 1500,
    });
    await expect(canvas.getByTestId('done')).toHaveTextContent('0');
    const before = value();
    await userEvent.click(canvas.getByRole('button', { name: 'Set to 250' }));
    // No jump to 250 or back to 0: the next frames start near `before`.
    await expect(value()).toBeGreaterThan(250);
    await expect(Math.abs(value() - before)).toBeLessThan(400);
    await waitFor(
      () => expect(canvas.getByTestId('done')).toHaveTextContent('1'),
      { timeout: 3000 },
    );
    await expect(shown(host)).toBe('250');
    await expect(spoken(host)).toBe('250');
  },
};

/** Inside `el-stat` through the `elStatValue` slot. */
export const InStat: Story = {
  render: () => ({
    props: { done: 0 },
    moduleMetadata: { imports: [ElCountUp, ElStat] },
    template: `<div style="max-width:16rem">
      <el-stat label="Monthly revenue" delta="+12.4%" deltaLabel="vs November" appearance="outlined">
        <el-count-up elStatValue [to]="48210" format="currency" [formatOptions]="{ currency: 'USD', maximumFractionDigits: 0 }" locale="en-US" [duration]="600" trigger="mount" (finished)="done = done + 1" />
      </el-stat>
    </div>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('1'),
    );
    const value = canvasElement.querySelector('.el-stat__value');
    await expect(value?.querySelector('el-count-up')).not.toBeNull();
    const group = canvas.getByRole('group', { name: 'Monthly revenue' });
    await expect(group).toHaveTextContent('$48,210');
  },
};

/** Screen readers get the final value once; the ticking number is hidden. */
export const ScreenReaderText: Story = {
  args: { trigger: 'manual' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    // Waiting for play(): the screen shows `from`, the label already says `to`.
    await expect(shown(host)).toBe('0');
    await expect(spoken(host)).toBe('12,400');
    const label = host.querySelector('.el-count-up__label');
    await expect(label?.closest('[aria-hidden]')).toBeNull();
    for (const node of host.querySelectorAll(
      '.el-count-up__value, .el-count-up__sizer',
    )) {
      await expect(node).toHaveAttribute('aria-hidden', 'true');
    }
    await expect(host.querySelector('[aria-live]')).toBeNull();
  },
};

export const ReducedMotion: Story = {
  args: { trigger: 'manual' },
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: (args) => ({
    props: { ...args, done: 0 },
    moduleMetadata: { imports: [ElCountUp, ElButton] },
    template: `<p style="font:600 2.5rem/1.2 var(--el-font-sans);margin:0 0 1rem">
      <el-count-up #count [to]="to" [locale]="locale" trigger="manual" (finished)="done = done + 1" />
    </p>
    <el-button (click)="count.play()">Play</el-button>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    // The end value from the start, even with a manual trigger.
    await expect(shown(host)).toBe('12,400');
    await userEvent.click(canvas.getByRole('button', { name: 'Play' }));
    await expect(canvas.getByTestId('done')).toHaveTextContent('1');
    await expect(shown(host)).toBe('12,400');
    await expect(host).not.toHaveClass('el-count-up--playing');
  },
};

/** The number as `roll` shows it: digits only, in order, signs included. */
const rolled = (host: Element) =>
  [...(host.querySelector('.el-count-up__roll')?.children ?? [])]
    .map((part) =>
      part.classList.contains('el-count-up__column')
        ? (part.querySelectorAll('.el-count-up__slot')[
            Number(
              (
                part.querySelector('.el-count-up__strip') as HTMLElement
              ).style.getPropertyValue('--el-count-up-digit'),
            )
          ]?.textContent ?? '')
        : (part.textContent ?? ''),
    )
    .join('');

/**
 * `display="roll"`: each digit is a column that rolls to its value; the
 * percent sign stays still. Columns are all as wide as each other.
 */
export const Roll: Story = {
  render: () => ({
    props: { done: 0 },
    moduleMetadata: { imports: [ElCountUp] },
    template: `<p style="font:600 2.5rem/1.2 var(--el-font-sans);margin:0">
      <el-count-up display="roll" [to]="0.87" format="percent" locale="en-US" [duration]="600" trigger="mount" (finished)="done = done + 1" />
    </p>
    <p data-testid="done" style="font-size:0.75rem">{{ done }}</p>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    await expect(host).toHaveClass('el-count-up--roll');
    await expect(host.querySelector('.el-count-up__value')).toBeNull();
    await waitFor(() =>
      expect(canvas.getByTestId('done')).toHaveTextContent('1'),
    );
    await expect(rolled(host)).toBe('87%');
    await expect(spoken(host)).toBe('87%');
    const columns = host.querySelectorAll<HTMLElement>('.el-count-up__column');
    await expect(columns.length).toBe(2);
    await expect(columns[0].getBoundingClientRect().width).toBeCloseTo(
      columns[1].getBoundingClientRect().width,
      1,
    );
    // The strip is moved by transform and has a transition to roll with.
    const strip = getComputedStyle(
      columns[0].querySelector('.el-count-up__strip') as HTMLElement,
    );
    await expect(strip.transitionProperty).toContain('transform');
    await expect(strip.transform).not.toBe('none');
    await expect(host.querySelector('.el-count-up__mark')).toHaveTextContent(
      '%',
    );
  },
};

/**
 * 99 → 100: the existing columns stay (keyed from the end) and roll to 0; the
 * new hundreds column opens from zero width instead of pushing in.
 */
export const RollAddsAColumn: Story = {
  render: () => ({
    props: { value: 99 },
    moduleMetadata: { imports: [ElCountUp, ElButton] },
    template: `<p style="font:600 2.5rem/1.2 var(--el-font-sans);margin:0 0 1rem">
      <el-count-up display="roll" [from]="99" [to]="value" locale="en-US" [duration]="800" trigger="mount" />
    </p>
    <el-button (click)="value = 100">Set to 100</el-button>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    await expect(rolled(host)).toBe('99');
    const [, ones] = host.querySelectorAll('.el-count-up__column');
    const before = host.getBoundingClientRect().width;
    await userEvent.click(canvas.getByRole('button', { name: 'Set to 100' }));
    await waitFor(() => expect(rolled(host)).toBe('100'));
    // Same node: the ones column rolls from 9 to 0 rather than being replaced.
    await expect(host.querySelectorAll('.el-count-up__column')[2]).toBe(ones);
    // The new column starts narrow, so the width grows instead of jumping.
    const widths: number[] = [];
    for (let i = 0; i < 12; i++) {
      widths.push(host.getBoundingClientRect().width);
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    await expect(widths[0] - before).toBeLessThan((widths[11] - before) / 2);
    await expect(widths[11]).toBeGreaterThan(before);
    await expect(spoken(host)).toBe('100');
  },
};

/** Grouping follows the locale; separators stay still. */
export const RollLocale: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElCountUp] },
    template: `<p style="font:600 2rem/1.2 var(--el-font-sans);margin:0">
      <el-count-up display="roll" [to]="1234567" locale="de-DE" [duration]="300" trigger="mount" />
    </p>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    await waitFor(() => expect(rolled(host)).toBe('1.234.567'));
    await expect(host.querySelectorAll('.el-count-up__mark').length).toBe(2);
  },
};

/** On a right-to-left page the digits still read left to right. */
export const RollRightToLeft: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElCountUp] },
    template: `<p dir="rtl" style="font:600 2rem/1.2 var(--el-font-sans);margin:0">
      <el-count-up display="roll" [to]="0.42" format="percent" locale="en-US" [duration]="300" trigger="mount" />
    </p>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    await waitFor(() => expect(rolled(host)).toBe('42%'));
    // Let the new tens column finish opening.
    await new Promise((resolve) => setTimeout(resolve, 400));
    const [tens, ones] = host.querySelectorAll('.el-count-up__column');
    await expect(tens.getBoundingClientRect().x).toBeLessThan(
      ones.getBoundingClientRect().x,
    );
  },
};

/** A percentage above a thin progress bar. */
export const RollWithProgress: Story = {
  render: () => ({
    props: { value: 0.18 },
    moduleMetadata: { imports: [ElCountUp, ElProgress, ElButton] },
    template: `<div style="max-width:20rem;font-family:var(--el-font-sans)">
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:0.5rem">
        <span style="font-size:0.875rem;color:var(--el-color-on-surface-variant)">Uploading 24 photos</span>
        <span style="font:600 1.25rem/1.2 var(--el-font-sans)">
          <el-count-up display="roll" [from]="0" [to]="value" format="percent" locale="en-US" [duration]="500" trigger="mount" />
        </span>
      </div>
      <el-progress [value]="value * 100" size="sm" aria-label="Upload progress" />
      <el-button style="margin-top:1rem" size="sm" variant="outline" (click)="value = value + 0.27 > 1 ? 1 : value + 0.27">Next chunk</el-button>
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    await waitFor(() => expect(rolled(host)).toBe('18%'));
    await userEvent.click(canvas.getByRole('button', { name: 'Next chunk' }));
    await waitFor(() => expect(rolled(host)).toBe('45%'));
    await expect(spoken(host)).toBe('45%');
  },
};

/** Reduced motion: the final number at once, with no transitions. */
export const RollReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElCountUp] },
    template: `<p style="font:600 2rem/1.2 var(--el-font-sans);margin:0">
      <el-count-up display="roll" [to]="12400" locale="en-US" trigger="manual" />
    </p>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-count-up') as HTMLElement;
    await expect(host).toHaveClass('el-count-up--still');
    await expect(rolled(host)).toBe('12,400');
    for (const strip of host.querySelectorAll<HTMLElement>(
      '.el-count-up__strip',
    )) {
      await expect(getComputedStyle(strip).transitionProperty).toBe('none');
    }
  },
};
