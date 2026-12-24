import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { ElButton } from '../button/button';
import { ElMenu, ElMenuItem, ElMenuPanel, ElMenuTrigger } from '../menu/menu';
import { ElToggle } from '../toggle/toggle';
import { ElToggleGroup } from '../toggle/toggle-group';
import { ElButtonGroup } from './button-group';

const imports = [
  ElButtonGroup,
  ElButton,
  ElToggle,
  ElToggleGroup,
  ElMenu,
  ElMenuTrigger,
  ElMenuPanel,
  ElMenuItem,
];

const meta: Meta<ElButtonGroup> = {
  title: 'Components/Button Group',
  component: ElButtonGroup,
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <el-button-group ariaLabel="Pages">
        <el-button variant="outline">Previous</el-button>
        <el-button variant="outline">Next</el-button>
      </el-button-group>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElButtonGroup>;

/** Outline buttons joined into one shape; the group is named for screen readers. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole('group', { name: 'Pages' });
    await expect(group).toBeVisible();
    const [prev, next] = canvas.getAllByRole('button');
    // Joined: the second button overlaps the first by one border and has no start corners.
    const a = prev.getBoundingClientRect();
    const b = next.getBoundingClientRect();
    await expect(Math.round(b.left - a.right)).toBeLessThanOrEqual(0);
    await expect(getComputedStyle(next).borderStartStartRadius).toBe('0px');
    await expect(getComputedStyle(prev).borderStartEndRadius).toBe('0px');
    // Not a toolbar: every button is a tab stop.
    await expect(
      canvasElement.querySelectorAll('button[tabindex="-1"]'),
    ).toHaveLength(0);
  },
};

/** A split button: the main action, and a menu with the other ways to do it. */
export const SplitButton: Story = {
  name: 'Split button',
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <div style="min-height: 12rem">
        <el-button-group ariaLabel="Save">
          <el-button iconStart="save">Save</el-button>
          <el-menu ariaLabel="More ways to save">
            <el-button elMenuTrigger iconStart="chevron-down" ariaLabel="More ways to save" />
            <el-menu-panel>
              <el-menu-item>Save as draft</el-menu-item>
              <el-menu-item>Save and close</el-menu-item>
              <el-menu-item>Save a copy</el-menu-item>
            </el-menu-panel>
          </el-menu>
        </el-button-group>
      </div>
    `,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Save' })).toBeVisible();
    const trigger = canvas.getByRole('button', { name: 'More ways to save' });
    // The divider between the two primary halves is drawn in the label colour.
    await expect(getComputedStyle(trigger).borderInlineStartColor).not.toBe(
      'rgba(0, 0, 0, 0)',
    );
    await userEvent.click(trigger);
    const menu = await canvas.findByRole('menu');
    await expect(menu).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    // Menu items keep their own shape inside the group.
    await waitFor(() =>
      expect(canvas.getAllByRole('menuitem')).toHaveLength(3),
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-expanded', 'false'),
    );
  },
};

/** An editor toolbar: one tab stop, and the arrow keys move between every button in it. */
export const Toolbar: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <el-button-group toolbar [attached]="false" ariaLabel="Formatting">
        <el-toggle-group multiple ariaLabel="Text style">
          <el-toggle variant="outline" value="bold" icon="bold" ariaLabel="Bold" />
          <el-toggle variant="outline" value="italic" icon="italic" ariaLabel="Italic" />
          <el-toggle variant="outline" value="underline" icon="underline" ariaLabel="Underline" />
        </el-toggle-group>
        <el-button-group ariaLabel="History">
          <el-button variant="outline" iconStart="undo" ariaLabel="Undo" />
          <el-button variant="outline" iconStart="redo" ariaLabel="Redo" disabled />
        </el-button-group>
        <el-button variant="ghost">Clear formatting</el-button>
      </el-button-group>
    `,
  }),
  play: async ({ canvas }) => {
    const toolbar = canvas.getByRole('toolbar', { name: 'Formatting' });
    await expect(toolbar).toBeVisible();
    const bold = canvas.getByRole('button', { name: 'Bold' });
    const italic = canvas.getByRole('button', { name: 'Italic' });
    const undo = canvas.getByRole('button', { name: 'Undo' });
    const clear = canvas.getByRole('button', { name: 'Clear formatting' });

    // One tab stop: the first button.
    await waitFor(() => expect(bold).toHaveAttribute('tabindex', '0'));
    await expect(italic).toHaveAttribute('tabindex', '-1');

    await userEvent.tab();
    await expect(bold).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(italic).toHaveFocus();
    await expect(italic).toHaveAttribute('tabindex', '0');
    await expect(bold).toHaveAttribute('tabindex', '-1');

    // Across groups, and past the disabled Redo.
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(undo).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(clear).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(bold).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(clear).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(bold).toHaveFocus();

    // Space presses the toggle; Tab leaves the toolbar.
    await userEvent.keyboard(' ');
    await expect(bold).toHaveAttribute('aria-pressed', 'true');
    await userEvent.tab();
    await expect(toolbar.contains(document.activeElement)).toBe(false);
  },
};

/** In right-to-left pages the arrow keys follow the reading direction. */
export const RightToLeft: Story = {
  name: 'Right to left',
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <div dir="rtl">
        <el-button-group toolbar ariaLabel="Alignment">
          <el-button variant="outline">Right</el-button>
          <el-button variant="outline">Centre</el-button>
          <el-button variant="outline">Left</el-button>
        </el-button-group>
      </div>
    `,
  }),
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole('button');
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(second).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(first).toHaveFocus();
    // The first button is on the right, so its left corners are the joined ones.
    await expect(first.getBoundingClientRect().left).toBeGreaterThan(
      second.getBoundingClientRect().left,
    );
    await expect(getComputedStyle(first).borderTopLeftRadius).toBe('0px');
  },
};

/** Stacked buttons, joined top to bottom; Up and Down move between them as a toolbar. */
export const Vertical: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <el-button-group toolbar orientation="vertical" ariaLabel="Zoom">
        <el-button variant="outline" iconStart="plus">Zoom in</el-button>
        <el-button variant="outline" iconStart="minus">Zoom out</el-button>
        <el-button variant="outline" iconStart="maximize">Fit to screen</el-button>
      </el-button-group>
    `,
  }),
  play: async ({ canvas }) => {
    const toolbar = canvas.getByRole('toolbar', { name: 'Zoom' });
    await expect(toolbar).toHaveAttribute('aria-orientation', 'vertical');
    const [zoomIn, zoomOut] = canvas.getAllByRole('button');
    await expect(zoomIn.getBoundingClientRect().width).toBe(
      zoomOut.getBoundingClientRect().width,
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await expect(zoomOut).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(zoomIn).toHaveFocus();
  },
};
