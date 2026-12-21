import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// animation durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElAnimatedListDemo } from './animated-list.story-host';

const meta: Meta<ElAnimatedListDemo> = {
  title: 'Motion/Animated List',
  component: ElAnimatedListDemo,
  argTypes: {
    preset: {
      control: 'select',
      options: ['fade', 'slide-up', 'slide-left', 'scale'],
    },
    stagger: { control: { type: 'range', min: 0, max: 300, step: 10 } },
    maxVisible: { control: { type: 'range', min: 0, max: 8, step: 1 } },
  },
  args: { preset: 'slide-up', stagger: 40, maxVisible: 0, announce: false },
};

export default meta;
type Story = StoryObj<ElAnimatedListDemo>;

const items = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLElement>('.el-animated-list__item'));
const content = (item: Element) =>
  item.querySelector('.el-animated-list__content') as HTMLElement;
const titles = (root: Element) =>
  items(root).map((item) => item.querySelector('span')?.textContent);
const settled = (root: Element) =>
  waitFor(() => {
    for (const item of items(root)) {
      expect(item).not.toHaveClass('el-animated-list__item--enter');
      expect(item).not.toHaveClass('el-animated-list__item--leave');
    }
  });

/** The first items keep their place and enter one after another. */
export const InitialStagger: Story = {
  args: { stagger: 200 },
  play: async ({ canvas, canvasElement }) => {
    const [first, , third] = items(canvasElement);
    await expect(first).toHaveClass('el-animated-list__item--enter');
    await expect(getComputedStyle(content(first)).animationDelay).toBe('0s');
    await expect(getComputedStyle(content(third)).animationDelay).toBe('0.4s');
    // No height animation on the first render, so the page below does not move.
    await expect(third).not.toHaveClass('el-animated-list__item--grows');
    await expect(third.offsetHeight).toBeGreaterThan(30);
    await settled(canvasElement);
    await expect(getComputedStyle(content(third)).opacity).toBe('1');
    await expect(
      canvas.getByRole('list', { name: 'Notifications' }),
    ).toBeInTheDocument();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
  },
};

/** A new item grows from zero height; the ones below are pushed down smoothly. */
export const AddItems: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await settled(canvasElement);
    const full = items(canvasElement)[0].offsetHeight;
    await userEvent.click(canvas.getByRole('button', { name: 'Add' }));
    const [added] = items(canvasElement);
    await expect(added).toHaveClass('el-animated-list__item--grows');
    await expect(added.offsetHeight).toBeLessThan(full);
    await settled(canvasElement);
    await expect(added.offsetHeight).toBe(full);

    // Two at once: the second waits for the first.
    await userEvent.click(canvas.getByRole('button', { name: 'Add two' }));
    const delays = items(canvasElement)
      .slice(0, 2)
      .map((item) => getComputedStyle(content(item)).animationDelay);
    await expect(delays[0]).toMatch(/^0s/);
    await expect(delays[1]).toMatch(/^0\.04s/);
    await settled(canvasElement);
    await expect(items(canvasElement)).toHaveLength(6);
  },
};

/** A removed item collapses, leaves the DOM, and only then `itemLeft` fires. */
export const RemoveItems: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await settled(canvasElement);
    const [, second] = items(canvasElement);
    const full = second.offsetHeight;
    await userEvent.click(
      canvas.getByRole('button', {
        name: 'Dismiss Ines commented on Q4 forecast',
      }),
    );
    await waitFor(() =>
      expect(second).toHaveClass('el-animated-list__item--leave'),
    );
    await expect(second.inert).toBe(true);
    await expect(canvas.getByTestId('left')).toHaveTextContent('');
    await waitFor(() => {
      expect(second.offsetHeight).toBeGreaterThan(0);
      expect(second.offsetHeight).toBeLessThan(full);
    });
    await waitFor(() => expect(second).not.toBeInTheDocument());
    await waitFor(() =>
      expect(canvas.getByTestId('left')).toHaveTextContent('2'),
    );
    await expect(titles(canvasElement)).toEqual([
      'INV-2041 was paid',
      'Backup finished in 4 min',
    ]);
    // Focus was on the removed Dismiss button; the next item has it now.
    await expect(items(canvasElement)[1]).toHaveFocus();
  },
};

/** Two fit: adding one pushes the oldest out. */
export const MaxVisible: Story = {
  args: { maxVisible: 2 },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await settled(canvasElement);
    await expect(items(canvasElement)).toHaveLength(2);
    await userEvent.click(canvas.getByRole('button', { name: 'Add' }));
    await waitFor(() =>
      expect(canvas.getByTestId('left')).toHaveTextContent('2'),
    );
    await settled(canvasElement);
    await expect(titles(canvasElement)).toEqual([
      'INV-2042 is overdue',
      'INV-2041 was paid',
    ]);
  },
};

/** New objects with the same id are the same items: nothing animates. */
export const Refetch: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await settled(canvasElement);
    const before = items(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Refresh' }));
    await expect(items(canvasElement)).toEqual(before);
    for (const item of items(canvasElement)) {
      await expect(item).not.toHaveClass('el-animated-list__item--enter');
    }
  },
};

export const Announce: Story = {
  args: { announce: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await settled(canvasElement);
    // The items already there are not announced.
    await expect(canvas.getByRole('status')).toHaveTextContent('');
    await userEvent.click(canvas.getByRole('button', { name: 'Add two' }));
    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent(
        'INV-2042 is overdue, Tom joined the Finance team',
      ),
    );
  },
};

export const Presets: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElAnimatedListDemo] },
    props: { presets: ['fade', 'slide-up', 'slide-left', 'scale'] },
    template: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr));gap:2rem">
      @for (preset of presets; track preset) {
        <section [attr.data-preset]="preset"><h3 style="font:600 0.875rem var(--el-font-sans)">{{ preset }}</h3><el-animated-list-demo [preset]="preset" [stagger]="100" /></section>
      }
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    for (const preset of ['fade', 'slide-up', 'slide-left', 'scale']) {
      await expect(
        canvasElement.querySelector(
          `[data-preset="${preset}"] .el-animated-list--${preset}`,
        ),
      ).not.toBeNull();
    }
    await settled(canvasElement);
  },
};

/** Items appear and disappear at once. */
export const ReducedMotion: Story = {
  args: { stagger: 200 },
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  play: async ({ canvas, canvasElement, userEvent }) => {
    for (const item of items(canvasElement)) {
      await expect(getComputedStyle(item).animationName).toBe('none');
      await expect(getComputedStyle(content(item)).opacity).toBe('1');
    }
    await userEvent.click(canvas.getByRole('button', { name: 'Add' }));
    await expect(items(canvasElement)).toHaveLength(4);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Dismiss INV-2042 is overdue' }),
    );
    await waitFor(() => expect(items(canvasElement)).toHaveLength(3), {
      timeout: 200,
    });
    await waitFor(() =>
      expect(canvas.getByTestId('left')).toHaveTextContent('4'),
    );
  },
};
