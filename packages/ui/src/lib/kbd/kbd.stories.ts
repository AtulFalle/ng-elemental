import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import '../../styles/tokens.scss';
import { ElButton } from '../button/button';
import { ElMenu, ElMenuItem, ElMenuPanel, ElMenuTrigger } from '../menu/menu';
import { EL_KBD_PLATFORM, ElKbd } from './kbd';

const visible = (el: Element) =>
  Array.from(el.querySelectorAll('.el-kbd__key')).map((k) =>
    k.textContent?.trim(),
  );
const spoken = (el: Element) =>
  el.querySelector('.el-kbd__spoken')?.textContent?.trim();

const meta: Meta<ElKbd> = {
  title: 'Components/Kbd',
  component: ElKbd,
  args: { keys: 'mod+k', variant: 'key', size: 'md' },
  argTypes: {
    variant: { control: 'select', options: ['key', 'plain'] },
    size: { control: 'select', options: ['sm', 'md'] },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElKbd] },
    template: `<p>Search with <el-kbd [keys]="keys" [variant]="variant" [size]="size" platform="other" /></p>`,
  }),
};

export default meta;
type Story = StoryObj<ElKbd>;

/** Each key in a box; screen readers get the key names in one hidden line. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const kbd = canvasElement.querySelector('el-kbd') as HTMLElement;
    await expect(visible(kbd)).toEqual(['Ctrl', 'K']);
    await expect(spoken(kbd)).toBe('Control K');
    await expect(kbd.querySelector('.el-kbd__keys')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    // The paragraph reads as words, not symbols.
    await expect(canvas.getByText(/Search with/)).toHaveTextContent(
      'Control K',
    );
  },
};

/** On a Mac, `mod` is Command and modifiers are symbols; the spoken names stay words. */
export const Mac: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElKbd] },
    template: `
      <p><el-kbd keys="mod+k" platform="mac" /></p>
      <p><el-kbd keys="mod+shift+p" platform="mac" /></p>
      <p><el-kbd keys="alt+enter" platform="mac" /></p>
    `,
  }),
  play: async ({ canvasElement }) => {
    const [k, p, enter] = Array.from(canvasElement.querySelectorAll('el-kbd'));
    await expect(visible(k)).toEqual(['⌘', 'K']);
    await expect(spoken(k)).toBe('Command K');
    await expect(visible(p)).toEqual(['⌘', '⇧', 'P']);
    await expect(spoken(p)).toBe('Command Shift P');
    await expect(spoken(enter)).toBe('Option Return');
  },
};

/** `EL_KBD_PLATFORM` sets the platform for every shortcut, on the server too. */
export const FixedPlatform: Story = {
  name: 'Fixed platform',
  decorators: [
    applicationConfig({
      providers: [{ provide: EL_KBD_PLATFORM, useValue: 'mac' }],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElKbd] },
    template: `<el-kbd keys="mod+s" />`,
  }),
  play: async ({ canvasElement }) => {
    await expect(
      visible(canvasElement.querySelector('el-kbd') as Element),
    ).toEqual(['⌘', 'S']);
  },
};

/** Plain text, for menus and lists: Ctrl+K with a plus, ⌘K without. */
export const Plain: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElKbd] },
    template: `
      <p><el-kbd keys="mod+k" variant="plain" size="sm" platform="other" /></p>
      <p><el-kbd keys="mod+k" variant="plain" size="sm" platform="mac" /></p>
    `,
  }),
  play: async ({ canvasElement }) => {
    const [other, mac] = Array.from(canvasElement.querySelectorAll('el-kbd'));
    await expect(
      other.querySelector('.el-kbd__keys')?.textContent?.replace(/\s/g, ''),
    ).toBe('Ctrl+K');
    await expect(
      mac.querySelector('.el-kbd__keys')?.textContent?.replace(/\s/g, ''),
    ).toBe('⌘K');
    await expect(
      getComputedStyle(other.querySelector('.el-kbd__key') as Element)
        .borderTopWidth,
    ).toBe('0px');
  },
};

/** Symbols and arrows get spoken names. */
export const Symbols: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElKbd] },
    template: `
      <p><el-kbd keys="shift+?" platform="other" /></p>
      <p><el-kbd keys="alt+up" platform="other" /></p>
      <p><el-kbd keys="mod++" platform="other" /></p>
    `,
  }),
  play: async ({ canvasElement }) => {
    const [help, up, plus] = Array.from(
      canvasElement.querySelectorAll('el-kbd'),
    );
    await expect(spoken(help)).toBe('Shift Question mark');
    await expect(spoken(up)).toBe('Alt Up arrow');
    await expect(visible(plus)).toEqual(['Ctrl', '+']);
  },
};

/** Menu item shortcuts are drawn by `el-kbd`, so the item name ends in key names. */
export const InAMenu: Story = {
  name: 'In a menu',
  decorators: [
    applicationConfig({
      providers: [{ provide: EL_KBD_PLATFORM, useValue: 'other' }],
    }),
  ],
  render: () => ({
    moduleMetadata: {
      imports: [ElMenu, ElMenuItem, ElMenuPanel, ElMenuTrigger, ElButton],
    },
    template: `
      <div style="min-height: 12rem">
        <el-menu ariaLabel="Edit">
          <el-button elMenuTrigger variant="secondary">Edit</el-button>
          <el-menu-panel>
            <el-menu-item shortcut="mod+x">Cut</el-menu-item>
            <el-menu-item shortcut="mod+c">Copy</el-menu-item>
            <el-menu-item shortcut="mod+shift+v">Paste as text</el-menu-item>
          </el-menu-panel>
        </el-menu>
      </div>
    `,
  }),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
    const cut = await canvas.findByRole('menuitem', { name: 'Cut Control X' });
    await waitFor(() => expect(cut).toBeVisible());
    await expect(
      canvas.getByRole('menuitem', { name: 'Paste as text Control Shift V' }),
    ).toBeInTheDocument();
  },
};
