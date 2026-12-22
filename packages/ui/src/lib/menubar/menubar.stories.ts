import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElButton } from '../button/button';
import {
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuSeparator,
  ElMenuTrigger,
} from '../menu/menu';
import { ElMenubar } from './menubar';

const IMPORTS = [
  ElMenubar,
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuSeparator,
  ElMenuTrigger,
  ElButton,
];

const meta: Meta<ElMenubar> = {
  title: 'Components/Menubar',
  component: ElMenubar,
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  args: {
    size: 'md',
    ariaLabel: 'Application',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: IMPORTS },
    template: `
      <div style="min-height: 16rem">
        <el-menubar [size]="size" [ariaLabel]="ariaLabel">
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">File</el-button>
            <el-menu-panel>
              <el-menu-item icon="file">New</el-menu-item>
              <el-menu-item icon="folder-open">Open</el-menu-item>
              <el-menu-separator />
              <el-menu-item>Save</el-menu-item>
            </el-menu-panel>
          </el-menu>
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">Edit</el-button>
            <el-menu-panel>
              <el-menu-item shortcut="Ctrl+Z">Undo</el-menu-item>
              <el-menu-item shortcut="Ctrl+Y">Redo</el-menu-item>
              <el-menu>
                <el-menu-item elMenuTrigger>Find</el-menu-item>
                <el-menu-panel>
                  <el-menu-item>Find in file</el-menu-item>
                  <el-menu-item>Find in project</el-menu-item>
                </el-menu-panel>
              </el-menu>
            </el-menu-panel>
          </el-menu>
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">View</el-button>
            <el-menu-panel>
              <el-menu-item>Command palette</el-menu-item>
              <el-menu-item>Appearance</el-menu-item>
            </el-menu-panel>
          </el-menu>
        </el-menubar>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElMenubar>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports: IMPORTS },
    template: `
      <div style="display: grid; gap: 1rem; min-height: 8rem">
        <el-menubar size="sm" ariaLabel="Small">
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">File</el-button>
            <el-menu-panel>
              <el-menu-item>New</el-menu-item>
            </el-menu-panel>
          </el-menu>
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">Edit</el-button>
            <el-menu-panel>
              <el-menu-item>Undo</el-menu-item>
            </el-menu-panel>
          </el-menu>
        </el-menubar>
        <el-menubar size="lg" ariaLabel="Large">
          <el-menu>
            <el-button elMenuTrigger variant="ghost">File</el-button>
            <el-menu-panel>
              <el-menu-item>New</el-menu-item>
            </el-menu-panel>
          </el-menu>
        </el-menubar>
      </div>
    `,
  }),
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    moduleMetadata: { imports: IMPORTS },
    template: `
      <div style="min-height: 16rem">
        <el-menubar ariaLabel="Application">
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">File</el-button>
            <el-menu-panel>
              <el-menu-item icon="file">New</el-menu-item>
              <el-menu-item icon="folder-open">Open</el-menu-item>
            </el-menu-panel>
          </el-menu>
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">Edit</el-button>
            <el-menu-panel>
              <el-menu-item shortcut="Ctrl+Z">Undo</el-menu-item>
              <el-menu-item shortcut="Ctrl+Y">Redo</el-menu-item>
            </el-menu-panel>
          </el-menu>
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">View</el-button>
            <el-menu-panel>
              <el-menu-item>Command palette</el-menu-item>
            </el-menu-panel>
          </el-menu>
        </el-menubar>
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const file = canvas.getByRole('menuitem', { name: 'File' });
    const edit = canvas.getByRole('menuitem', { name: 'Edit' });
    const view = canvas.getByRole('menuitem', { name: 'View' });

    await step('The triggers are menu items of the bar, with one tab stop', async () => {
      await expect(canvas.getByRole('menubar', { name: 'Application' })).toBeInTheDocument();
      await expect(file).toHaveAttribute('aria-haspopup', 'menu');
      await expect(file).toHaveAttribute('aria-expanded', 'false');
      await expect(file).toHaveAttribute('tabindex', '0');
      await expect(edit).toHaveAttribute('tabindex', '-1');
      await expect(view).toHaveAttribute('tabindex', '-1');
    });

    await step('Keyboard: ArrowDown opens and focuses first item', async () => {
      file.focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(canvas.getByRole('menu')).toBeVisible();
      await expect(canvas.getByRole('menuitem', { name: 'New' })).toHaveFocus();
    });

    await step('ArrowRight moves to next top-level menu', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(edit).toHaveFocus();
      await expect(canvas.getByRole('menuitem', { name: 'Undo' })).toBeVisible();
    });

    await step('The open menu is announced on its trigger', async () => {
      await expect(edit).toHaveAttribute('aria-expanded', 'true');
      await expect(edit).toHaveAttribute('aria-controls');
      await expect(edit).toHaveAttribute('tabindex', '0');
      await expect(file).toHaveAttribute('tabindex', '-1');
    });

    await step('Home returns to first menu trigger', async () => {
      await userEvent.keyboard('{Home}');
      await expect(file).toHaveFocus();
      await userEvent.keyboard('{Escape}');
      await expect(file).toHaveFocus();
      await expect(file).toHaveAttribute('aria-expanded', 'false');
    });
  },
};

export const KeyboardAndState: Story = {
  name: 'Keyboard and state',
  render: () => ({
    moduleMetadata: { imports: IMPORTS },
    template: `
      <div style="min-height: 14rem">
        <el-menubar ariaLabel="Editor">
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">File</el-button>
            <el-menu-panel>
              <el-menu-item>New file</el-menu-item>
              <el-menu-item>Save</el-menu-item>
            </el-menu-panel>
          </el-menu>
          <el-menu>
            <el-button elMenuTrigger variant="ghost" size="sm">Edit</el-button>
            <el-menu-panel>
              <el-menu-item>Undo</el-menu-item>
            </el-menu-panel>
          </el-menu>
        </el-menubar>
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const file = canvas.getByRole('menuitem', { name: 'File' });
    const edit = canvas.getByRole('menuitem', { name: 'Edit' });

    await step('Triggers are menu items of the bar, and the bar is one tab stop', async () => {
      await expect(file).toHaveAttribute('aria-haspopup', 'menu');
      await expect(file).toHaveAttribute('aria-expanded', 'false');
      await expect(file).toHaveAttribute('tabindex', '0');
      await expect(edit).toHaveAttribute('tabindex', '-1');
      await expect(canvas.queryAllByRole('button')).toHaveLength(0);
    });

    await step('ArrowRight moves focus and the tab stop', async () => {
      file.focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(edit).toHaveFocus();
      await expect(edit).toHaveAttribute('tabindex', '0');
      await expect(file).toHaveAttribute('tabindex', '-1');
    });

    await step('The open menu is announced on the focused trigger', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() => expect(canvas.getByRole('menu')).toBeVisible());
      await waitFor(() =>
        expect(canvas.getByRole('menuitem', { name: 'Undo' })).toHaveFocus(),
      );
      await expect(edit).toHaveAttribute('aria-expanded', 'true');
      await expect(edit).toHaveAttribute('aria-controls');
    });

    await step('Escape closes the menu and focus goes back to its trigger', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(edit).toHaveFocus());
      await expect(edit).toHaveAttribute('aria-expanded', 'false');
      await expect(edit).not.toHaveAttribute('aria-controls');
    });
  },
};
