import type { Meta, StoryObj } from '@storybook/angular-vite';
import {
  applicationConfig,
  componentWrapperDecorator,
} from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElMarquee, ElMarqueeItem } from './marquee';

const LOGOS = [
  'Harbour Rail',
  'Kestrel Bank',
  'Oakline',
  'Pinefield Clinic',
  'Tallow & Sons',
  'Northgate Freight',
  'Ferrous Labs',
  'Marlow Press',
];

const NOTES = [
  { quote: 'We moved 40 forms over in two weeks.', who: 'Ines, Harbour Rail' },
  { quote: 'The table kept our keyboard shortcuts.', who: 'Tom, Oakline' },
  { quote: 'Reading the source beat reading docs.', who: 'Asha, Kestrel Bank' },
  { quote: 'Dark mode took one line of CSS.', who: 'Piet, Marlow Press' },
];

const logo = `font:600 1.125rem/2.5rem var(--el-font-sans);color:var(--el-color-on-surface-variant);white-space:nowrap`;
const card = `box-sizing:border-box;width:16rem;margin:0;padding:1rem;border:1px solid var(--el-color-outline-variant);border-radius:0.75rem;background:var(--el-color-surface);color:var(--el-color-on-surface);font:400 0.875rem/1.5 var(--el-font-sans)`;

const meta: Meta<ElMarquee> = {
  title: 'Motion/Marquee',
  component: ElMarquee,
  // Keeps a pointer resting at the page corner off the row (hover pauses it).
  decorators: [
    componentWrapperDecorator(
      (story) => `<div style="padding:1rem">${story}</div>`,
    ),
  ],
  argTypes: {
    direction: { control: 'select', options: ['left', 'right', 'up', 'down'] },
    speed: { control: { type: 'range', min: 10, max: 200, step: 5 } },
    gap: { control: { type: 'range', min: 0, max: 96, step: 4 } },
  },
  args: {
    speed: 40,
    direction: 'left',
    pauseOnHover: true,
    fadeEdges: true,
    gap: 40,
    repeat: 0,
  },
  render: (args) => ({
    props: { ...args, logos: LOGOS },
    moduleMetadata: { imports: [ElMarquee, ElMarqueeItem] },
    template: `<el-marquee ariaLabel="Customers" [speed]="speed" [direction]="direction" [pauseOnHover]="pauseOnHover" [fadeEdges]="fadeEdges" [gap]="gap" [repeat]="repeat">
      @for (name of logos; track name) {
        <span *elMarqueeItem style="${logo}">{{ name }}</span>
      }
    </el-marquee>`,
  }),
};

export default meta;
type Story = StoryObj<ElMarquee>;

const host = (root: Element) => root.querySelector('el-marquee') as HTMLElement;
const track = (root: Element) =>
  root.querySelector('.el-marquee__track') as HTMLElement;
const groups = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLElement>('.el-marquee__group'));
const playState = (root: Element) =>
  getComputedStyle(track(root)).animationPlayState;
const running = (root: Element) =>
  waitFor(() => {
    expect(host(root)).toHaveClass('el-marquee--ready');
    expect(playState(root)).toBe('running');
  });

/** The copies continue the first set exactly, and cover the box at every point of the lap. */
async function expectSeamless(root: Element, axis: 'x' | 'y' = 'x') {
  const sets = groups(root);
  const start = (el: Element) => {
    const rect = el.getBoundingClientRect();
    return axis === 'x' ? rect.left : rect.top;
  };
  const size = (el: Element) => {
    const rect = el.getBoundingClientRect();
    return axis === 'x' ? rect.width : rect.height;
  };
  const shift = parseFloat(
    getComputedStyle(host(root)).getPropertyValue('--el-marquee-shift'),
  );
  const period = start(sets[1]) - start(sets[0]);
  await expect(Math.abs(Math.abs(shift) - Math.abs(period))).toBeLessThan(0.5);
  const box = size(root.querySelector('.el-marquee__viewport') as Element);
  await expect(size(track(root)) - Math.abs(period)).toBeGreaterThanOrEqual(
    box - Math.abs(period) + size(sets[0]) - 1,
  );
}

export const Logos: Story = {
  play: async ({ canvas, canvasElement }) => {
    await running(canvasElement);
    await expectSeamless(canvasElement);

    // Screen readers get each item once: every copy is inert and hidden.
    await expect(canvas.getAllByRole('listitem')).toHaveLength(LOGOS.length);
    const [first, ...copies] = groups(canvasElement);
    await expect(first).not.toHaveAttribute('inert');
    await expect(copies.length).toBeGreaterThan(0);
    for (const copy of copies) {
      await expect(copy).toHaveAttribute('inert');
      await expect(copy).toHaveAttribute('aria-hidden', 'true');
    }

    // Lap time follows the measured width: distance / speed.
    const shift = parseFloat(
      getComputedStyle(host(canvasElement)).getPropertyValue(
        '--el-marquee-shift',
      ),
    );
    const lap = parseFloat(
      getComputedStyle(track(canvasElement)).animationDuration,
    );
    await expect(Math.abs(shift) / lap).toBeCloseTo(40, 0);
  },
};

export const PauseButton: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await running(canvasElement);
    await userEvent.tab();
    const pause = canvas.getByRole('button', { name: 'Pause scrolling' });
    await expect(pause).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(pause).opacity).toBe('1'));
    // Focus on the button itself does not stop the row; pressing it does.
    await expect(playState(canvasElement)).toBe('running');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(playState(canvasElement)).toBe('paused'));
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(playState(canvasElement)).toBe('running'));
    await expect(
      canvas.getByRole('button', { name: 'Pause scrolling' }),
    ).toHaveFocus();
  },
};

export const PauseOnHover: Story = {
  play: async ({ canvasElement, userEvent }) => {
    await running(canvasElement);
    const viewport = canvasElement.querySelector(
      '.el-marquee__viewport',
    ) as HTMLElement;
    await userEvent.hover(viewport);
    await waitFor(() => expect(playState(canvasElement)).toBe('paused'));
    await userEvent.unhover(viewport);
    await waitFor(() => expect(playState(canvasElement)).toBe('running'));
  },
};

export const Cards: Story = {
  args: { gap: 16, speed: 30 },
  render: (args) => ({
    props: { ...args, notes: NOTES },
    moduleMetadata: { imports: [ElMarquee, ElMarqueeItem] },
    template: `<el-marquee ariaLabel="Customer notes" [speed]="speed" [gap]="gap">
      @for (note of notes; track note.who) {
        <figure *elMarqueeItem style="${card}">
          <blockquote style="margin:0">{{ note.quote }}</blockquote>
          <figcaption style="margin-top:0.5rem;color:var(--el-color-on-surface-variant)">{{ note.who }}</figcaption>
        </figure>
      }
    </el-marquee>`,
  }),
  play: async ({ canvasElement }) => {
    await running(canvasElement);
    await expectSeamless(canvasElement);
  },
};

export const Vertical: Story = {
  args: { direction: 'up', gap: 16, speed: 30 },
  render: (args) => ({
    props: { ...args, notes: NOTES },
    moduleMetadata: { imports: [ElMarquee, ElMarqueeItem] },
    template: `<el-marquee style="height:18rem;width:17rem" ariaLabel="Customer notes" [direction]="direction" [speed]="speed" [gap]="gap">
      @for (note of notes; track note.who) {
        <figure *elMarqueeItem style="${card}">
          <blockquote style="margin:0">{{ note.quote }}</blockquote>
          <figcaption style="margin-top:0.5rem;color:var(--el-color-on-surface-variant)">{{ note.who }}</figcaption>
        </figure>
      }
    </el-marquee>`,
  }),
  play: async ({ canvasElement }) => {
    await running(canvasElement);
    await expect(getComputedStyle(track(canvasElement)).animationName).toMatch(
      /el-marquee-y$/,
    );
    await expect(host(canvasElement).offsetHeight).toBe(288);
    await expectSeamless(canvasElement, 'y');
  },
};

export const Reversed: Story = {
  args: { direction: 'right' },
  play: async ({ canvasElement }) => {
    await running(canvasElement);
    const x = () => groups(canvasElement)[0].getBoundingClientRect().left;
    const before = x();
    await waitFor(() => expect(x()).toBeGreaterThan(before + 2));
  },
};

/** One short item: it is repeated until the row is full. */
export const FewItems: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElMarquee, ElMarqueeItem] },
    template: `<el-marquee ariaLabel="Notice" [speed]="speed" [gap]="gap">
      <span *elMarqueeItem style="${logo}">Orders close at 17:00 on 23 December</span>
    </el-marquee>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await running(canvasElement);
    await expectSeamless(canvasElement);
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1);
  },
};

export const ManyItems: Story = {
  render: (args) => ({
    props: {
      ...args,
      codes: Array.from({ length: 40 }, (_, i) => `INV-${2041 + i}`),
    },
    moduleMetadata: { imports: [ElMarquee, ElMarqueeItem] },
    template: `<el-marquee ariaLabel="Paid invoices" [speed]="80" [gap]="gap">
      @for (code of codes; track code) {
        <span *elMarqueeItem style="${logo}">{{ code }}</span>
      }
    </el-marquee>`,
  }),
  play: async ({ canvasElement }) => {
    await running(canvasElement);
    await expectSeamless(canvasElement);
    await expect(groups(canvasElement)).toHaveLength(2);
  },
};

export const RightToLeft: Story = {
  render: (args) => ({
    props: { ...args, logos: LOGOS },
    moduleMetadata: { imports: [ElMarquee, ElMarqueeItem] },
    template: `<div dir="rtl"><el-marquee ariaLabel="Customers" [gap]="gap">
      @for (name of logos; track name) {
        <span *elMarqueeItem style="${logo}">{{ name }}</span>
      }
    </el-marquee></div>`,
  }),
  play: async ({ canvasElement }) => {
    await running(canvasElement);
    await expectSeamless(canvasElement);
    // direction="left" still moves left.
    const x = () => groups(canvasElement)[0].getBoundingClientRect().left;
    const before = x();
    await waitFor(() => expect(x()).toBeLessThan(before - 2));
  },
};

/** Tab reaches links in the first set only, and brings each one into view. */
export const FocusInside: Story = {
  render: (args) => ({
    props: { ...args, logos: LOGOS },
    moduleMetadata: { imports: [ElMarquee, ElMarqueeItem] },
    template: `<el-marquee style="max-width:24rem" ariaLabel="Customers" [speed]="400" [gap]="gap">
      @for (name of logos; track name) {
        <a *elMarqueeItem href="#" style="${logo}">{{ name }}</a>
      }
    </el-marquee>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await running(canvasElement);
    const viewport = canvasElement.querySelector(
      '.el-marquee__viewport',
    ) as HTMLElement;
    await new Promise((resolve) => setTimeout(resolve, 400));
    for (const name of LOGOS) {
      await userEvent.tab();
      const link = canvas.getByRole('link', { name });
      await expect(link).toHaveFocus();
      await waitFor(() => {
        const box = viewport.getBoundingClientRect();
        const rect = link.getBoundingClientRect();
        expect(rect.left).toBeGreaterThanOrEqual(box.left - 1);
        expect(rect.right).toBeLessThanOrEqual(box.right + 1);
      });
    }
    // Leaving the items starts the row again. (Simulated Tab ignores `inert`
    // and would enter the copies, so focus the button directly.)
    canvas.getByRole('button', { name: 'Pause scrolling' }).focus();
    await running(canvasElement);
    await expect(viewport.scrollLeft).toBe(0);
  },
};

const reduced = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

/** Every item in a wrapped row: no copies, no animation, no pause button. */
export const ReducedMotion: Story = {
  decorators: [reduced],
  play: async ({ canvas, canvasElement }) => {
    await expect(groups(canvasElement)).toHaveLength(1);
    await expect(getComputedStyle(track(canvasElement)).animationName).toBe(
      'none',
    );
    await expect(canvas.queryByRole('button')).toBeNull();
    const box = host(canvasElement).getBoundingClientRect();
    for (const item of canvas.getAllByRole('listitem')) {
      await expect(item.getBoundingClientRect().right).toBeLessThanOrEqual(
        box.right + 1,
      );
    }
  },
};
