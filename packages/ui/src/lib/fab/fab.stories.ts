import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import '../../styles/tokens.scss';
import { elIconFile, elIconFolder, elIconPen } from '../icon/icons';
import { provideElMotion } from '../motion/motion';
import { ElBackToTop } from './back-to-top';
import { ElFab, ElFabAction, fabFanOffsets } from './fab';

const ICONS = { file: elIconFile, folder: elIconFolder, pen: elIconPen };

/** A positioned box standing in for the screen, so the button is placed inside it. */
const screen = (inner: string, extra = '') => `
  <div data-screen style="position: relative; height: 22rem; overflow: hidden; border: 1px solid var(--el-color-outline-variant); border-radius: var(--el-radius-md); background: var(--el-color-surface); font-family: var(--el-font-sans); color: var(--el-color-on-surface); ${extra}">
    <p style="margin: 1rem">Projects: 12 · Updated today</p>
    <button id="outside" type="button" style="margin: 0 1rem">Somewhere else</button>
    ${inner}
  </div>
  <p id="log" style="font: 0.8125rem var(--el-font-sans)">{{ log }}</p>`;

const ACTIONS = `
  <el-fab-action [icon]="icons.file" label="New document" (selected)="log = 'New document'" />
  <el-fab-action [icon]="icons.folder" label="New folder" (selected)="log = 'New folder'" />
  <el-fab-action [icon]="icons.pen" label="New note" (selected)="log = 'New note'" />`;

const trigger = (root: Element) =>
  root.querySelector('.el-fab__button') as HTMLButtonElement;
const items = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));

const meta: Meta<ElFab> = {
  title: 'Components/FAB',
  component: ElFab,
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    props: { icons: ICONS, log: 'Nothing chosen' },
    moduleMetadata: { imports: [ElFab, ElFabAction] },
    template: screen(
      `<el-fab label="Create" [fixed]="false">${ACTIONS}</el-fab>`,
    ),
  }),
};

export default meta;
type Story = StoryObj<ElFab>;

/** Without actions it is one button that fires `action`. */
export const Single: Story = {
  render: () => ({
    props: { log: 'Not clicked' },
    moduleMetadata: { imports: [ElFab] },
    template: screen(
      `<el-fab label="New project" [fixed]="false" (action)="log = 'Clicked'" />`,
    ),
  }),
  play: async ({ canvasElement }) => {
    const button = trigger(canvasElement);
    await expect(button).toHaveAccessibleName('New project');
    await expect(button).not.toHaveAttribute('aria-haspopup');
    await userEvent.click(button);
    await expect(canvasElement.querySelector('#log')).toHaveTextContent(
      'Clicked',
    );
  },
};

/** With actions it is a menu button: it opens on click and focuses the first action. */
export const MenuButton: Story = {
  name: 'Menu button',
  play: async ({ canvas, canvasElement }) => {
    const button = trigger(canvasElement);
    await expect(button).toHaveAttribute('aria-haspopup', 'menu');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    const menu = canvasElement.querySelector('[role="menu"]') as HTMLElement;
    await expect(button).toHaveAttribute('aria-controls', menu.id);
    await expect(menu).toHaveAttribute('aria-hidden', 'true');

    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('menu', { name: 'Create' })).toBeVisible();
    await waitFor(() => expect(items(canvasElement)[0]).toHaveFocus());
    await expect(items(canvasElement)[0]).toHaveAccessibleName('New document');

    // The first action is next to the button; up moves away from it, and wraps.
    await userEvent.keyboard('{ArrowUp}');
    await expect(items(canvasElement)[1]).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(items(canvasElement)[2]).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(items(canvasElement)[0]).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(items(canvasElement)[0]).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveFocus();
  },
};

/** Arrow keys on the button open the menu at the first or the last action. Enter chooses. */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    trigger(canvasElement).focus();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(items(canvasElement)[2]).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() => expect(items(canvasElement)[0]).toHaveFocus());
    await userEvent.keyboard('{ArrowUp}{Enter}');
    await expect(canvasElement.querySelector('#log')).toHaveTextContent(
      'New folder',
    );
    await expect(trigger(canvasElement)).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await expect(trigger(canvasElement)).toHaveFocus();
  },
};

/** A click outside, or Tab, closes the menu. */
export const Dismiss: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(trigger(canvasElement));
    await waitFor(() => expect(items(canvasElement)[0]).toHaveFocus());
    await userEvent.click(
      canvasElement.querySelector('#outside') as HTMLElement,
    );
    await expect(trigger(canvasElement)).toHaveAttribute(
      'aria-expanded',
      'false',
    );

    await userEvent.click(trigger(canvasElement));
    await waitFor(() => expect(items(canvasElement)[0]).toHaveFocus());
    await userEvent.tab();
    await expect(trigger(canvasElement)).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  },
};

/** The fan layout places icons on a quarter circle; their names stay on the buttons. */
export const Fan: Story = {
  render: () => ({
    props: { icons: ICONS, log: 'Nothing chosen' },
    moduleMetadata: { imports: [ElFab, ElFabAction] },
    template: screen(
      `<el-fab label="Create" layout="fan" [fixed]="false">${ACTIONS}</el-fab>`,
    ),
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(trigger(canvasElement));
    const hosts = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('el-fab-action'),
    );
    await waitFor(() => expect(hosts[0].style.translate).toBe('0px -80px'));
    await expect(hosts[2].style.translate).toMatch(/^-80px( 0px)?$/);
    await expect(items(canvasElement)[1]).toHaveAccessibleName('New folder');
  },
};

/** Reduced motion: the actions appear at once, with no fan movement. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  render: Fan.render,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('el-fab')).toHaveClass(
      'el-fab--still',
    );
    await userEvent.click(trigger(canvasElement));
    const action = canvasElement.querySelector('el-fab-action') as HTMLElement;
    await expect(
      getComputedStyle(action).transitionDuration.split(',')[0].trim(),
    ).toBe('0s');
  },
};

/** With full motion the fan moves out over 250 ms, each action 30 ms after the one before. */
export const FullMotion: Story = {
  name: 'Full motion',
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'never' })],
    }),
  ],
  render: Fan.render,
  play: async ({ canvasElement }) => {
    await userEvent.click(trigger(canvasElement));
    const hosts = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('el-fab-action'),
    );
    await expect(
      getComputedStyle(hosts[0]).transitionDuration.split(',')[0].trim(),
    ).toBe('0.25s');
    await expect(hosts[2].style.transitionDelay).toBe('60ms');
  },
};

/** Extended: the label is shown beside the icon and names the button. */
export const Extended: Story = {
  render: () => ({
    props: { log: '' },
    moduleMetadata: { imports: [ElFab] },
    template: screen(`<el-fab label="New invoice" extended [fixed]="false" />`),
  }),
  play: async ({ canvasElement }) => {
    await expect(trigger(canvasElement)).toHaveAccessibleName('New invoice');
    await expect(canvasElement.querySelector('.el-fab__label')).toBeVisible();
  },
};

/** At the top start corner, and in a 320 px screen: the menu opens downwards, inside the box. */
export const TopStartNarrow: Story = {
  name: 'Top start, 320 px',
  render: () => ({
    props: { icons: ICONS, log: '' },
    moduleMetadata: { imports: [ElFab, ElFabAction] },
    template: screen(
      `<el-fab label="Create" position="top-start" [fixed]="false">${ACTIONS}</el-fab>`,
      'width: 320px',
    ),
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(trigger(canvasElement));
    const box = (
      canvasElement.querySelector('[data-screen]') as HTMLElement
    ).getBoundingClientRect();
    const button = trigger(canvasElement).getBoundingClientRect();
    const first = items(canvasElement)[0].getBoundingClientRect();
    await expect(first.top).toBeGreaterThan(button.bottom);
    for (const el of canvasElement.querySelectorAll('el-fab-action')) {
      const rect = el.getBoundingClientRect();
      await expect(rect.left).toBeGreaterThanOrEqual(box.left);
      await expect(rect.right).toBeLessThanOrEqual(box.right);
    }
  },
};

/** Back to top: hidden and inert until the area has scrolled 200 px; then it scrolls up and moves focus. */
export const BackToTop: Story = {
  name: 'Back to top',
  render: () => ({
    moduleMetadata: { imports: [ElBackToTop] },
    template: `
      <div style="position: relative; height: 18rem; font-family: var(--el-font-sans)">
        <div #area data-area style="height: 100%; overflow: auto; padding: 0 1rem; border: 1px solid var(--el-color-outline-variant)">
          <h2 #heading>Changelog</h2>
          <p style="height: 60rem">2.3.0: charts module, zoom and brush, export.</p>
        </div>
        <el-back-to-top [scrollRoot]="area" [focusTarget]="heading" [threshold]="200" [fixed]="false" />
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-back-to-top') as HTMLElement;
    const area = canvasElement.querySelector('[data-area]') as HTMLElement;
    await waitFor(() => expect(host).toHaveAttribute('inert'));
    await expect(getComputedStyle(host).visibility).toBe('hidden');

    area.scrollTop = 400;
    await waitFor(() => expect(host).not.toHaveAttribute('inert'));
    await expect(getComputedStyle(host).visibility).toBe('visible');
    const button = host.querySelector('button') as HTMLButtonElement;
    await expect(button).toHaveAccessibleName('Back to top');

    await userEvent.click(button);
    await expect(area.scrollTop).toBe(0);
    await expect(canvasElement.querySelector('h2')).toHaveFocus();
    await waitFor(() => expect(host).toHaveAttribute('inert'));
  },
};

/** The fan offsets: straight up first, then round to the side. */
export const Helpers: Story = {
  play: async () => {
    await expect(fabFanOffsets(3, 1, -1)).toEqual([
      { x: 0, y: -80 },
      { x: -56.57, y: -56.57 },
      { x: -80, y: 0 },
    ]);
    await expect(fabFanOffsets(1, -1, 1)).toEqual([{ x: 0, y: 80 }]);
  },
};
