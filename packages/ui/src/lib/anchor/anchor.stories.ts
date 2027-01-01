import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { anchorCurrent, anchorSlug, ElAnchor } from './anchor';

/** Sample data: sections of a fictional settings page. */
const SECTIONS = `
  <h2>Profile</h2><p>Name, photo and the email address people see on comments.</p><p style="height: 10rem"></p>
  <h2>Notifications</h2><p>Email for mentions and assigned tasks; a weekly summary on Mondays.</p><p style="height: 10rem"></p>
  <h3>Quiet hours</h3><p>No push notifications between 20:00 and 08:00.</p><p style="height: 8rem"></p>
  <h2>Billing</h2><p>Team plan, 14 seats, paid yearly. Next invoice on 1 February.</p><p style="height: 10rem"></p>
  <h2 id="danger">Delete workspace</h2><p>Removes every project and file after 30 days.</p>`;

const layout = (anchorAttrs: string, header = '') => `
  <div style="display: grid; grid-template-columns: minmax(0, 1fr) 12rem; gap: 1.5rem; font-family: var(--el-font-sans); color: var(--el-color-on-surface)">
    <div #box data-box style="position: relative; height: 18rem; overflow: auto; padding: 0 1rem; border: 1px solid var(--el-color-outline-variant); border-radius: var(--el-radius-md)">
      ${header}${SECTIONS}
    </div>
    <el-anchor [container]="box" [scrollRoot]="box" [updateHash]="false" ${anchorAttrs} />
  </div>`;

const linkNamed = (root: Element, name: string) =>
  Array.from(root.querySelectorAll<HTMLAnchorElement>('.el-anchor__link')).find(
    (link) => link.textContent?.trim() === name,
  ) as HTMLAnchorElement;
const current = (root: Element) =>
  root
    .querySelector('.el-anchor__link[aria-current="location"]')
    ?.textContent?.trim();
const boxOf = (root: Element) =>
  root.querySelector('[data-box]') as HTMLElement;
const topIn = (box: HTMLElement, el: Element) =>
  el.getBoundingClientRect().top - box.getBoundingClientRect().top;

const meta: Meta<ElAnchor> = {
  title: 'Components/Anchor',
  component: ElAnchor,
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'always' })],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElAnchor] },
    template: layout(''),
  }),
};

export default meta;
type Story = StoryObj<ElAnchor>;

/** Read from the headings: a nav with a list of links, the first section current. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const nav = canvas.getByRole('navigation', { name: 'On this page' });
    await expect(nav.querySelector('ul')).not.toBeNull();
    await waitFor(() => expect(current(canvasElement)).toBe('Profile'));
    const links = Array.from(nav.querySelectorAll('a')).map((a) =>
      a.getAttribute('href'),
    );
    // Ids come from the heading text; an existing id is kept.
    await expect(links).toEqual([
      '#profile',
      '#notifications',
      '#quiet-hours',
      '#billing',
      '#danger',
    ]);
    await expect(
      linkNamed(canvasElement, 'Quiet hours').parentElement,
    ).toHaveAttribute('data-depth', '1');
  },
};

/** Scrolling moves the current link; at the end of the area the last section is current. */
export const FollowsScroll: Story = {
  name: 'Follows the scroll',
  play: async ({ canvasElement }) => {
    const box = boxOf(canvasElement);
    await waitFor(() => expect(current(canvasElement)).toBe('Profile'));
    const billing = box.querySelector('#billing') as HTMLElement;
    box.scrollTop += topIn(box, billing) - 2;
    await waitFor(() => expect(current(canvasElement)).toBe('Billing'));
    box.scrollTop = box.scrollHeight;
    await waitFor(() =>
      expect(current(canvasElement)).toBe('Delete workspace'),
    );
    box.scrollTop = 0;
    await waitFor(() => expect(current(canvasElement)).toBe('Profile'));
  },
};

/** A click scrolls the section to the top (at once under reduced motion) and focuses it. */
export const ClickToScroll: Story = {
  name: 'Click to scroll',
  play: async ({ canvasElement }) => {
    const box = boxOf(canvasElement);
    await userEvent.click(linkNamed(canvasElement, 'Quiet hours'));
    const heading = box.querySelector('#quiet-hours') as HTMLElement;
    await expect(Math.round(topIn(box, heading))).toBe(1);
    await expect(heading).toHaveFocus();
    await expect(heading).toHaveAttribute('tabindex', '-1');
    await waitFor(() => expect(current(canvasElement)).toBe('Quiet hours'));
  },
};

/** With a sticky header, `offset` keeps sections below it on click and while scrolling. */
export const StickyHeaderOffset: Story = {
  name: 'Sticky header offset',
  render: () => ({
    moduleMetadata: { imports: [ElAnchor] },
    template: layout(
      '[offset]="48"',
      '<header style="position: sticky; top: 0; height: 48px; margin: 0 -1rem; padding: 0 1rem; display: flex; align-items: center; background: var(--el-color-surface-container); font-weight: 600">Settings</header>',
    ),
  }),
  play: async ({ canvasElement }) => {
    const box = boxOf(canvasElement);
    await userEvent.click(linkNamed(canvasElement, 'Billing'));
    await expect(
      Math.round(topIn(box, box.querySelector('#billing') as HTMLElement)),
    ).toBe(48 + 1);
    await waitFor(() => expect(current(canvasElement)).toBe('Billing'));
  },
};

/** Items can be given instead of read; levels indent. */
export const GivenItems: Story = {
  name: 'Given items',
  render: () => ({
    moduleMetadata: { imports: [ElAnchor] },
    props: {
      items: [
        { id: 'profile', label: 'Your profile', level: 2 },
        { id: 'billing', label: 'Plan and invoices', level: 2 },
        { id: 'danger', label: 'Delete', level: 3 },
      ],
    },
    template: `
      <div style="display: grid; grid-template-columns: minmax(0, 1fr) 12rem; gap: 1.5rem">
        <div #box data-box style="height: 18rem; overflow: auto; padding: 0 1rem">
          <h2 id="profile">Profile</h2><p style="height: 12rem"></p>
          <h2 id="billing">Billing</h2><p style="height: 12rem"></p>
          <h2 id="danger">Delete workspace</h2><p style="height: 4rem"></p>
        </div>
        <el-anchor [items]="items" [scrollRoot]="box" [updateHash]="false" ariaLabel="Settings sections" />
      </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('navigation', { name: 'Settings sections' }),
    ).toBeVisible();
    await waitFor(() => expect(current(canvasElement)).toBe('Your profile'));
    await expect(
      linkNamed(canvasElement, 'Delete').parentElement,
    ).toHaveAttribute('data-depth', '1');
  },
};

/** With full motion the click scrolls smoothly and the clicked link stays current on the way. */
export const SmoothScroll: Story = {
  name: 'Smooth scroll',
  decorators: [
    applicationConfig({
      providers: [provideElMotion({ reducedMotion: 'never' })],
    }),
  ],
  play: async ({ canvasElement }) => {
    const box = boxOf(canvasElement);
    await userEvent.click(linkNamed(canvasElement, 'Delete workspace'));
    await expect(current(canvasElement)).toBe('Delete workspace');
    await waitFor(() => expect(box.scrollTop).toBeGreaterThan(0));
    await waitFor(
      () =>
        expect(box.scrollTop + box.clientHeight).toBeGreaterThanOrEqual(
          box.scrollHeight - 2,
        ),
      {
        timeout: 3000,
      },
    );
    await expect(current(canvasElement)).toBe('Delete workspace');
  },
};

/** Right to left: the line and indents move to the right side. */
export const RightToLeft: Story = {
  name: 'Right to left',
  render: () => ({
    moduleMetadata: { imports: [ElAnchor] },
    template: `<div dir="rtl">${layout('')}</div>`,
  }),
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('.el-anchor__list') as HTMLElement;
    await expect(getComputedStyle(list).borderRightWidth).toBe('1px');
    await waitFor(() => expect(current(canvasElement)).toBe('Profile'));
  },
};

/** The pure helpers behind the component. */
export const Helpers: Story = {
  play: async () => {
    await expect(anchorSlug('Quiet hours')).toBe('quiet-hours');
    await expect(anchorSlug('Café & Bar 2')).toBe('cafe-bar-2');
    await expect(anchorCurrent([0, 300, 600], 8, false)).toBe(0);
    await expect(anchorCurrent([-400, -10, 200], 8, false)).toBe(1);
    await expect(anchorCurrent([-400, -10, 200], 8, true)).toBe(2);
    await expect(anchorCurrent([], 8, false)).toBe(-1);
  },
};
