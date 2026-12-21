import type { Meta, StoryObj } from '@storybook/angular-vite';
import {
  applicationConfig,
  componentWrapperDecorator,
} from '@storybook/angular-vite';
import { expect, fn, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElBadge } from '../badge/badge';
import { provideElMotion } from '../motion/motion';
import { ElDock, ElDockItem } from './dock';

const APPS = [
  { label: 'Inbox', icon: 'inbox' },
  { label: 'Calendar', icon: 'calendar' },
  { label: 'Files', icon: 'folder' },
  { label: 'Invoices', icon: 'file-invoice' },
  { label: 'Settings', icon: 'gear' },
];

const meta: Meta<ElDock> = {
  title: 'Motion/Dock',
  component: ElDock,
  subcomponents: { ElDockItem },
  // Room for the enlarged items and their labels.
  decorators: [
    componentWrapperDecorator(
      (story) =>
        `<div style="display:flex;justify-content:center;padding:6rem 2rem 2rem">${story}</div>`,
    ),
  ],
  argTypes: {
    magnification: { control: { type: 'range', min: 1, max: 2.5, step: 0.1 } },
    distance: { control: { type: 'range', min: 40, max: 300, step: 10 } },
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
  },
  args: { magnification: 1.5, distance: 120, orientation: 'horizontal' },
  render: (args) => ({
    props: { ...args, apps: APPS, opened: fn() },
    moduleMetadata: { imports: [ElDock, ElDockItem] },
    template: `<el-dock ariaLabel="Apps" [magnification]="magnification" [distance]="distance" [orientation]="orientation">
      @for (app of apps; track app.label) {
        <el-dock-item [label]="app.label" [icon]="app.icon" (activated)="opened(app.label)" />
      }
    </el-dock>`,
  }),
};

export default meta;
type Story = StoryObj<ElDock>;

const hosts = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLElement>('el-dock-item'));
const scale = (item: HTMLElement) =>
  Number(item.style.getPropertyValue('--el-dock-scale') || 1);
const scales = (root: Element) => hosts(root).map(scale);

/** Mouse move over the middle of `target`, as the browser would send it. */
function moveTo(target: HTMLElement, pointerType = 'mouse'): void {
  const box = target.getBoundingClientRect();
  target.dispatchEvent(
    new PointerEvent('pointermove', {
      bubbles: true,
      pointerType,
      clientX: box.left + box.width / 2,
      clientY: box.top + box.height / 2,
    }),
  );
}

export const Horizontal: Story = {
  play: async ({ canvasElement }) => {
    const dock = canvasElement.querySelector('el-dock') as HTMLElement;
    const items = hosts(canvasElement);
    const rest = items[2].offsetWidth;
    const barHeight = dock.offsetHeight;

    // The item under the pointer is the largest; its neighbours follow evenly.
    moveTo(items[2]);
    await waitFor(() => expect(scale(items[2])).toBe(1.5));
    const [a, b, , c, d] = scales(canvasElement);
    await expect(b).toBeGreaterThan(a);
    await expect(b).toBeLessThan(1.5);
    await expect(b).toBeCloseTo(c, 1);
    await expect(a).toBeCloseTo(d, 1);
    await waitFor(() =>
      expect(items[2].offsetWidth).toBeCloseTo(rest * 1.5, -0.5),
    );
    // The bar gets wider, not taller.
    await expect(dock.offsetHeight).toBe(barHeight);

    // Back to rest when the pointer leaves.
    dock.dispatchEvent(new PointerEvent('pointerleave'));
    await waitFor(() => expect(items[2].offsetWidth).toBe(rest));
    await expect(scales(canvasElement)).toEqual([1, 1, 1, 1, 1]);

    // A finger on a touch screen does not enlarge anything.
    moveTo(items[2], 'touch');
    await new Promise((resolve) => setTimeout(resolve, 60));
    await expect(scales(canvasElement)).toEqual([1, 1, 1, 1, 1]);
  },
};

/** One Tab stop; arrows, Home and End move between items; the focused one grows. */
export const Keyboard: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const button = (name: string) => canvas.getByRole('button', { name });
    await expect(canvas.getByRole('toolbar', { name: 'Apps' })).toHaveAttribute(
      'aria-orientation',
      'horizontal',
    );
    await userEvent.tab();
    await expect(button('Inbox')).toHaveFocus();
    await waitFor(() => expect(scale(hosts(canvasElement)[0])).toBe(1.5));

    await userEvent.keyboard('{ArrowRight}');
    await expect(button('Calendar')).toHaveFocus();
    await waitFor(() => expect(scale(hosts(canvasElement)[1])).toBe(1.5));
    await expect(scale(hosts(canvasElement)[0])).toBeLessThan(1.5);

    await userEvent.keyboard('{End}');
    await expect(button('Settings')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(button('Inbox')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(button('Settings')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(button('Inbox')).toHaveFocus();
    await expect(
      canvas.getAllByRole('button').filter((b) => b.tabIndex === 0),
    ).toEqual([button('Inbox')]);

    // The label shows on focus and Escape hides it.
    const label = hosts(canvasElement)[0].querySelector(
      '.el-dock-item__label',
    ) as HTMLElement;
    await expect(label).toHaveTextContent('Inbox');
    await waitFor(() =>
      expect(getComputedStyle(label).visibility).toBe('visible'),
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(getComputedStyle(label).visibility).toBe('hidden'),
    );

    // Leaving the dock puts every item back.
    button('Inbox').blur();
    await expect(scales(canvasElement)).toEqual([1, 1, 1, 1, 1]);
  },
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const items = hosts(canvasElement);
    moveTo(items[1]);
    await waitFor(() => expect(scale(items[1])).toBe(1.5));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await expect(
      canvas.getByRole('button', { name: 'Calendar' }),
    ).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowRight}');
    await expect(canvas.getByRole('button', { name: 'Inbox' })).toHaveFocus();
  },
};

/** The dot marks the open app; `aria-current` says it to screen readers. */
export const ActiveIndicator: Story = {
  render: (args) => ({
    props: { ...args, apps: APPS, open: 'Files' },
    moduleMetadata: { imports: [ElDock, ElDockItem] },
    template: `<el-dock ariaLabel="Apps" [magnification]="magnification" [distance]="distance">
      @for (app of apps; track app.label) {
        <el-dock-item [label]="app.label" [icon]="app.icon" [active]="open === app.label" (activated)="open = app.label" />
      }
    </el-dock>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const button = (name: string) => canvas.getByRole('button', { name });
    await expect(button('Files')).toHaveAttribute('aria-current', 'true');
    await userEvent.click(button('Inbox'));
    await waitFor(() =>
      expect(button('Inbox')).toHaveAttribute('aria-current', 'true'),
    );
    await expect(button('Files')).not.toHaveAttribute('aria-current');
  },
};

export const Badges: Story = {
  render: (args) => ({
    props: { ...args, apps: APPS },
    moduleMetadata: { imports: [ElDock, ElDockItem, ElBadge] },
    template: `<el-dock ariaLabel="Apps" [magnification]="magnification" [distance]="distance">
      <el-dock-item label="Inbox, 4 unread" icon="inbox"><el-badge elDockBadge size="sm" color="error" [count]="4" aria-hidden="true" /></el-dock-item>
      <el-dock-item label="Calendar" icon="calendar" />
      <el-dock-item label="Trash, empty" icon="trash" disabled />
      <el-dock-item label="Profile"><strong>AF</strong></el-dock-item>
    </el-dock>`,
  }),
  play: async ({ canvas, userEvent }) => {
    await expect(
      canvas.getByRole('button', { name: 'Trash, empty' }),
    ).toBeDisabled();
    // Arrow keys step over the disabled item.
    canvas.getByRole('button', { name: 'Calendar' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: 'Profile' })).toHaveFocus();
  },
};

/** No magnification. Labels still show on hover and focus. */
export const ReducedMotion: Story = {
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  play: async ({ canvas, canvasElement, userEvent }) => {
    moveTo(hosts(canvasElement)[2]);
    await userEvent.tab();
    await new Promise((resolve) => setTimeout(resolve, 80));
    await expect(scales(canvasElement)).toEqual([1, 1, 1, 1, 1]);
    await expect(canvas.getByRole('button', { name: 'Inbox' })).toHaveFocus();
    await expect(
      getComputedStyle(
        hosts(canvasElement)[0].querySelector(
          '.el-dock-item__label',
        ) as HTMLElement,
      ).visibility,
    ).toBe('visible');
  },
};
