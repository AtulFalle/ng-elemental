import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElReveal, ElRevealGroup } from './reveal';

const card = `display:grid;gap:0.25rem;padding:1rem 1.25rem;border:1px solid var(--el-color-outline-variant);border-radius:0.75rem;background:var(--el-color-surface);color:var(--el-color-on-surface);font:500 0.9375rem/1.4 var(--el-font-sans)`;
const muted = `color:var(--el-color-on-surface-variant);font-size:0.8125rem`;

const meta: Meta<ElReveal> = {
  title: 'Motion/Reveal',
  component: ElReveal,
};

export default meta;
type Story = StoryObj<ElReveal>;

const PRESETS = [
  'fade',
  'fade-up',
  'fade-down',
  'slide-left',
  'slide-right',
  'scale',
  'blur',
] as const;

const all = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLElement>('.el-reveal'));

export const Presets: Story = {
  render: () => ({
    props: { presets: PRESETS },
    moduleMetadata: { imports: [ElReveal] },
    template: `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(10rem,1fr));gap:1rem">
      @for (preset of presets; track preset) {
        <div [elReveal]="preset" [revealDistance]="24" [revealDuration]="300" style="${card}" [attr.data-preset]="preset">
          <strong>{{ preset }}</strong><span style="${muted}">elReveal="{{ preset }}"</span>
        </div>
      }
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      for (const el of all(canvasElement)) {
        expect(el).toHaveClass('el-reveal--in');
      }
    });
    // Settles on the element as authored.
    await waitFor(
      () => {
        for (const el of all(canvasElement)) {
          const style = getComputedStyle(el);
          expect(style.opacity).toBe('1');
          expect(style.transform).toBe('none');
          expect(style.filter).toBe('none');
        }
      },
      { timeout: 2000 },
    );
  },
};

export const GroupStagger: Story = {
  render: () => ({
    props: {
      rows: [
        'INV-2041 · Northwind',
        'INV-2042 · Contoso',
        'INV-2043 · Fabrikam',
        'INV-2044 · Tailspin',
        'INV-2045 · Litware',
      ],
    },
    moduleMetadata: { imports: [ElReveal, ElRevealGroup] },
    template: `<ul elRevealGroup [stagger]="80" style="display:grid;gap:0.5rem;margin:0;padding:0;list-style:none;max-width:24rem">
      @for (row of rows; track row) {
        <li elReveal="fade-up" style="${card}">{{ row }}</li>
      }
    </ul>`,
  }),
  play: async ({ canvasElement }) => {
    const rows = all(canvasElement);
    await waitFor(() => expect(rows[4]).toHaveClass('el-reveal--in'));
    const delays = rows.map((el) =>
      parseFloat(getComputedStyle(el).transitionDelay),
    );
    // 0, 80, 160 … ms apart, in document order.
    await expect(delays).toEqual([0, 0.08, 0.16, 0.24, 0.32]);
  },
};

export const GroupStaggerFromCenter: Story = {
  render: () => ({
    props: { items: ['1', '2', '3', '4', '5'] },
    moduleMetadata: { imports: [ElReveal, ElRevealGroup] },
    template: `<div elRevealGroup [stagger]="100" staggerFrom="center" style="display:flex;gap:0.5rem">
      @for (item of items; track item) {
        <div elReveal="scale" style="${card};width:3rem;text-align:center">{{ item }}</div>
      }
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const items = all(canvasElement);
    await waitFor(() => expect(items[0]).toHaveClass('el-reveal--in'));
    const delays = items.map((el) =>
      parseFloat(getComputedStyle(el).transitionDelay),
    );
    await expect(delays).toEqual([0.2, 0.1, 0, 0.1, 0.2]);
  },
};

/** Progress follows the scroll position (view timeline). */
export const Scrub: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElReveal] },
    template: `<div data-testid="scroller" style="height:20rem;overflow:auto;border:1px dashed var(--el-color-outline-variant);border-radius:0.75rem;padding:1rem">
      <p style="${muted};height:22rem;margin:0">Scroll down</p>
      <div elReveal="blur" revealMode="scrub" style="${card};max-width:20rem">Scrubbed with the scroll position</div>
      <div style="height:22rem"></div>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const el = all(canvasElement)[0];
    const scrub =
      typeof (globalThis as { ViewTimeline?: unknown }).ViewTimeline ===
      'function';
    if (!scrub) {
      // Falls back to trigger mode.
      await expect(el).toHaveClass('el-reveal--hidden');
      return;
    }
    // A view-timeline animation does the work; no hidden class or inline styles.
    const [animation] = el.getAnimations();
    await expect(animation?.timeline?.constructor.name).toBe('ViewTimeline');
    await expect(el).not.toHaveClass('el-reveal--hidden');
    await waitFor(() =>
      expect(Number(getComputedStyle(el).opacity)).toBeLessThan(0.1),
    );
    const scroller = canvasElement.querySelector(
      '[data-testid="scroller"]',
    ) as HTMLElement;
    scroller.scrollTop = scroller.scrollHeight;
    await waitFor(() => expect(getComputedStyle(el).opacity).toBe('1'));
  },
};

/** Content far down a long page reveals as it scrolls into view. */
export const LongPage: Story = {
  render: () => ({
    props: { sections: ['Billing', 'Usage', 'Team', 'Security'] },
    moduleMetadata: { imports: [ElReveal] },
    template: `<div style="display:grid;gap:60vh;padding-bottom:20vh">
      @for (section of sections; track section) {
        <section elReveal="fade-up" [revealDuration]="200" style="${card}" [attr.data-section]="section">
          <strong>{{ section }}</strong><span style="${muted}">Settings for {{ section.toLowerCase() }}</span>
        </section>
      }
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const last = canvasElement.querySelector(
      '[data-section="Security"]',
    ) as HTMLElement;
    await waitFor(() =>
      expect(
        canvasElement.querySelector('[data-section="Billing"]'),
      ).toHaveClass('el-reveal--in'),
    );
    await expect(last).toHaveClass('el-reveal--hidden');
    await expect(getComputedStyle(last).opacity).toBe('0');
    last.scrollIntoView({ block: 'center' });
    await waitFor(() => expect(last).toHaveClass('el-reveal--in'));
    window.scrollTo(0, 0);
  },
};

/** Controlled IntersectionObserver, so the test decides when the element is seen. */
type Entry = { callback: IntersectionObserverCallback; target?: Element };
const observers: Entry[] = [];

export const TriggerWithMockObserver: Story = {
  beforeEach: () => {
    const original = window.IntersectionObserver;
    observers.length = 0;
    window.IntersectionObserver = class {
      private readonly entry: Entry;
      constructor(callback: IntersectionObserverCallback) {
        this.entry = { callback };
        observers.push(this.entry);
      }
      observe(target: Element) {
        this.entry.target = target;
      }
      disconnect() {
        /* nothing to release */
      }
      unobserve() {
        /* nothing to release */
      }
    } as unknown as typeof IntersectionObserver;
    return () => {
      window.IntersectionObserver = original;
    };
  },
  args: { revealOnce: false },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElReveal] },
    template: `<div elReveal="fade-up" [revealOnce]="revealOnce" style="${card};max-width:20rem">Quarterly report ready</div>`,
  }),
  play: async ({ canvasElement }) => {
    const el = all(canvasElement)[0];
    const fire = async (isIntersecting: boolean) => {
      const entry = observers.find((o) => o.target === el);
      await expect(entry).toBeDefined();
      entry?.callback(
        [
          {
            isIntersecting,
            intersectionRatio: isIntersecting ? 1 : 0,
            target: el,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    };
    await waitFor(() =>
      expect(observers.some((o) => o.target === el)).toBe(true),
    );
    await expect(el).toHaveClass('el-reveal--hidden');
    await fire(true);
    await waitFor(() => expect(el).toHaveClass('el-reveal--in'));
    // revealOnce false: hides again when it leaves.
    await fire(false);
    await waitFor(() => expect(el).toHaveClass('el-reveal--hidden'));
  },
};

/** Focus moving into a hidden element shows it at once, without a transition. */
export const FocusRevealsInstantly: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElReveal, ElButton] },
    template: `<div style="height:150vh"></div>
    <div elReveal="slide-left" [revealDistance]="40" style="${card};max-width:20rem">
      <span>Invite your team</span>
      <el-button size="sm">Send invites</el-button>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const el = all(canvasElement)[0];
    await waitFor(() => expect(el).toHaveClass('el-reveal--hidden'));
    (el.querySelector('button') as HTMLElement).focus({ preventScroll: true });
    await waitFor(() => expect(el).toHaveClass('el-reveal--in'));
    // No transition: shown in the same frame.
    await expect(el.getAttribute('style') ?? '').not.toContain('transition');
    const style = getComputedStyle(el);
    await expect(style.opacity).toBe('1');
    await expect(style.transform).toBe('none');
  },
};

export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElReveal] },
    template: `<div elReveal="blur" style="${card};max-width:20rem">On screen</div>
    <div style="height:150vh"></div>
    <div elReveal="fade-up" style="${card};max-width:20rem" data-testid="below">Far below the fold</div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    // Visible from the start, even off-screen: no hidden state, no transition.
    for (const el of all(canvasElement)) {
      await expect(el).not.toHaveClass('el-reveal--hidden');
      const style = getComputedStyle(el);
      await expect(style.opacity).toBe('1');
      await expect(style.transform).toBe('none');
      await expect(style.filter).toBe('none');
      await expect(el.getAttribute('style') ?? '').not.toContain('transition');
    }
    await expect(canvas.getByTestId('below')).toBeVisible();
  },
};
