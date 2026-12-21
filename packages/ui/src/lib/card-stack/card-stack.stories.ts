import type { Meta, StoryObj } from '@storybook/angular-vite';
import {
  applicationConfig,
  componentWrapperDecorator,
} from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElCardStack, type ElCardStackSwipe, ElStackCard } from './card-stack';

const NOTES = [
  { text: 'We moved 40 forms over in two weeks.', who: 'Ines, Harbour Rail' },
  { text: 'The table kept our keyboard shortcuts.', who: 'Tom, Oakline' },
  { text: 'Reading the source beat reading docs.', who: 'Asha, Kestrel Bank' },
  { text: 'Dark mode took one line of CSS.', who: 'Piet, Marlow Press' },
  { text: 'Upgrading was a diff we could review.', who: 'Lea, Ferrous Labs' },
];

const card = `box-sizing:border-box;min-height:9rem;padding:1.25rem;border:1px solid var(--el-color-outline-variant);border-radius:0.75rem;background:var(--el-color-surface);color:var(--el-color-on-surface);font:400 1rem/1.5 var(--el-font-sans)`;

const meta: Meta<ElCardStack> = {
  title: 'Motion/Card Stack',
  component: ElCardStack,
  decorators: [
    componentWrapperDecorator(
      (story) => `<div style="max-width:20rem;margin:2rem auto">${story}</div>`,
    ),
  ],
  argTypes: {
    mode: { control: 'select', options: ['cycle', 'dismiss'] },
    visible: { control: { type: 'range', min: 1, max: 5, step: 1 } },
    offset: { control: { type: 'range', min: 0, max: 32, step: 2 } },
    rotate: { control: { type: 'range', min: -8, max: 8, step: 1 } },
  },
  args: { mode: 'cycle', visible: 3, offset: 12, rotate: 0, autoAdvance: 0 },
  render: (args) => ({
    props: { ...args, notes: NOTES, log: [] as ElCardStackSwipe[] },
    moduleMetadata: { imports: [ElCardStack, ElStackCard] },
    template: `<el-card-stack ariaLabel="Customer notes" [mode]="mode" [visible]="visible" [offset]="offset" [rotate]="rotate" [autoAdvance]="autoAdvance" (swiped)="log.push($event)">
      @for (note of notes; track note.who) {
        <article *elStackCard style="${card}"><p style="margin:0">{{ note.text }}</p><p style="margin:0.5rem 0 0;font-size:0.875rem;color:var(--el-color-on-surface-variant)">{{ note.who }}</p></article>
      }
      <p elStackEmpty>You have read every note.</p>
    </el-card-stack>
    <p data-testid="log" style="font-size:0.75rem">@for (s of log; track $index) {{{ s.index }}:{{ s.direction }} }</p>`,
  }),
};

export default meta;
type Story = StoryObj<ElCardStack>;

const top = (root: Element) =>
  root.querySelector('.el-card-stack__card--top') as HTMLElement;
const topText = (root: Element) => top(root)?.textContent ?? '';
const rendered = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLElement>('.el-card-stack__card'));

/** Presses, moves by `dx` in steps, and lets go. `hold` waits first, so speed does not count. */
async function dragTop(root: Element, dx: number, hold = 150): Promise<void> {
  const target = top(root);
  const box = target.getBoundingClientRect();
  const y = box.top + box.height / 2;
  const x = box.left + box.width / 2;
  const send = (type: string, clientX: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId: 1,
        button: 0,
        clientX,
        clientY: y,
      }),
    );
  send('pointerdown', x);
  for (let i = 1; i <= 4; i++) {
    send('pointermove', x + (dx * i) / 4);
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  await new Promise((resolve) => setTimeout(resolve, hold));
  send('pointerup', x + dx);
}

export const Cycle: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(
      canvas.getByRole('region', { name: 'Customer notes' }),
    ).toHaveAttribute('aria-roledescription', 'card stack');
    await expect(topText(canvasElement)).toContain('Ines');
    // Three show and one waits behind them; only the top one can be reached.
    await expect(rendered(canvasElement)).toHaveLength(4);
    for (const el of rendered(canvasElement).slice(1)) {
      await expect(el).toHaveAttribute('inert');
      await expect(el).toHaveAttribute('aria-hidden', 'true');
    }

    const next = canvas.getByRole('button', { name: 'Next card' });
    await userEvent.click(next);
    await waitFor(() => expect(topText(canvasElement)).toContain('Tom'));
    await expect(canvas.getByText('Card 2 of 5')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    // The thrown card leaves the DOM once its animation ends.
    await waitFor(() => expect(rendered(canvasElement)).toHaveLength(4));

    await userEvent.click(
      canvas.getByRole('button', { name: 'Previous card' }),
    );
    await waitFor(() => expect(topText(canvasElement)).toContain('Ines'));
    // Back past the first card: the last one.
    await userEvent.click(
      canvas.getByRole('button', { name: 'Previous card' }),
    );
    await waitFor(() => expect(topText(canvasElement)).toContain('Lea'));
    await userEvent.click(next);
    await waitFor(() => expect(topText(canvasElement)).toContain('Ines'));
    await expect(canvas.getByTestId('log')).toHaveTextContent('0:left 4:left');
  },
};

export const Keyboard: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.tab();
    await expect(
      canvas.getByRole('button', { name: 'Previous card' }),
    ).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await waitFor(() => expect(topText(canvasElement)).toContain('Asha'));
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(topText(canvasElement)).toContain('Tom'));
  },
};

/** Under 30% of the width the card springs back; past it, or flung, it goes. */
export const Drag: Story = {
  play: async ({ canvas, canvasElement }) => {
    const width = top(canvasElement).offsetWidth;
    await dragTop(canvasElement, width * 0.2);
    await expect(topText(canvasElement)).toContain('Ines');
    await expect(top(canvasElement).style.translate).toBe('');

    await dragTop(canvasElement, width * 0.4);
    await waitFor(() => expect(topText(canvasElement)).toContain('Tom'));
    await expect(canvas.getByTestId('log')).toHaveTextContent('0:right');

    // Short but fast.
    await dragTop(canvasElement, -width * 0.25, 0);
    await waitFor(() => expect(topText(canvasElement)).toContain('Asha'));
    await expect(canvas.getByTestId('log')).toHaveTextContent('0:right 1:left');
  },
};

/** Cards come off the pile until it is empty. Previous brings them back. */
export const Dismiss: Story = {
  args: { mode: 'dismiss' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const previous = canvas.getByRole('button', { name: 'Previous card' });
    const next = canvas.getByRole('button', { name: 'Next card' });
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
    for (let i = 0; i < NOTES.length; i++) {
      await userEvent.click(next);
    }
    await waitFor(() =>
      expect(canvas.getByText('You have read every note.')).toBeVisible(),
    );
    await expect(canvas.getByText('No cards left')).toBeInTheDocument();
    await waitFor(() => expect(rendered(canvasElement)).toHaveLength(0));
    // Still focusable, so focus is not lost when it stops doing anything.
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await expect(next).toHaveFocus();
    await userEvent.click(previous);
    await waitFor(() => expect(topText(canvasElement)).toContain('Lea'));
  },
};

export const AutoAdvance: Story = {
  args: { autoAdvance: 600 },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByText('Card 1 of 5')).toHaveAttribute(
      'aria-live',
      'off',
    );
    await waitFor(() => expect(topText(canvasElement)).toContain('Tom'), {
      timeout: 2000,
    });
    const pause = canvas.getByRole('button', { name: 'Stop moving on' });
    await userEvent.click(pause);
    const now = topText(canvasElement);
    await new Promise((resolve) => setTimeout(resolve, 900));
    await expect(topText(canvasElement)).toBe(now);
    await expect(
      canvas.getByRole('button', { name: 'Start moving on' }),
    ).toHaveFocus();
  },
};

/** Two cards: the thrown one is also the one at the back. */
export const Fanned: Story = {
  args: { rotate: 4, offset: 6 },
  render: (args) => ({
    props: { ...args, notes: NOTES.slice(0, 2) },
    moduleMetadata: { imports: [ElCardStack, ElStackCard] },
    template: `<el-card-stack ariaLabel="Customer notes" [offset]="offset" [rotate]="rotate">
      @for (note of notes; track note.who) {
        <article *elStackCard style="${card}"><p style="margin:0">{{ note.text }}</p><a href="#">{{ note.who }}</a></article>
      }
    </el-card-stack>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(rendered(canvasElement)).toHaveLength(2);
    // Focus inside the thrown card moves to the Next button.
    canvas.getByRole('link', { name: 'Ines, Harbour Rail' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(topText(canvasElement)).toContain('Tom'));
    await expect(
      canvas.getByRole('button', { name: 'Next card' }),
    ).toHaveFocus();
    await waitFor(() =>
      expect(
        rendered(canvasElement).every((el) => el.getAnimations().length === 0),
      ).toBe(true),
    );
    await expect(getComputedStyle(rendered(canvasElement)[1]).opacity).toBe(
      '1',
    );
  },
};

/** Cards cross-fade in place, a drag does not move them, and nothing advances by itself. */
export const ReducedMotion: Story = {
  args: { autoAdvance: 300 },
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  play: async ({ canvas, canvasElement, userEvent }) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    await expect(topText(canvasElement)).toContain('Ines');
    await expect(
      canvas.queryByRole('button', { name: 'Stop moving on' }),
    ).toBeNull();

    const first = top(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Next card' }));
    await waitFor(() => expect(topText(canvasElement)).toContain('Tom'));
    for (const animation of first.getAnimations()) {
      const frames = (animation.effect as KeyframeEffect).getKeyframes();
      await expect(frames[0]).not.toHaveProperty('translate');
      await expect(animation.effect?.getTiming().duration).toBe(120);
    }

    const box = top(canvasElement);
    await dragTop(canvasElement, box.offsetWidth * 0.5);
    await expect(box.style.translate).toBe('');
    await waitFor(() => expect(topText(canvasElement)).toContain('Asha'));
  },
};
