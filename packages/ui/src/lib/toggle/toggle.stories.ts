import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { ElToggle } from './toggle';
import { ElToggleGroup } from './toggle-group';

interface ToggleArgs {
  pressed: boolean;
  variant: 'ghost' | 'outline';
  size: 'sm' | 'md' | 'lg';
  disabled: boolean;
  pressedChange: (pressed: boolean) => void;
}

const meta: Meta<ToggleArgs> = {
  title: 'Components/Toggle',
  argTypes: {
    variant: { control: 'select', options: ['ghost', 'outline'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: {
    pressed: false,
    variant: 'outline',
    size: 'md',
    disabled: false,
    pressedChange: fn(),
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElToggle] },
    template: `<el-toggle icon="bell" [pressed]="pressed" [variant]="variant" [size]="size"
      [disabled]="disabled" (pressedChange)="pressedChange($event)">Notify me</el-toggle>`,
  }),
};

export default meta;
type Story = StoryObj<ToggleArgs>;

/** A button that stays pressed: screen readers hear "toggle button, pressed". */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole('button', { name: 'Notify me' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(args.pressedChange).toHaveBeenLastCalledWith(true);
    await expect(toggle).toHaveClass('el-toggle--pressed');
    await userEvent.keyboard(' ');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(args.pressedChange).toHaveBeenLastCalledWith(false);
  },
};

/** Pressed and released differ in fill, not only in text colour (`el-toggle--pressed`). */
export const Pressed: Story = {
  args: { pressed: true },
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole('button', { name: 'Notify me' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(toggle).toHaveClass('el-toggle--pressed');
  },
};

/** Icon only, with an `ariaLabel`: a square button. */
export const IconOnly: Story = {
  name: 'Icon only',
  render: () => ({
    moduleMetadata: { imports: [ElToggle] },
    template: `<el-toggle icon="bold" ariaLabel="Bold" />`,
  }),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole('button', { name: 'Bold' });
    const box = toggle.getBoundingClientRect();
    await expect(Math.round(box.width)).toBe(Math.round(box.height));
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole('button', { name: 'Notify me' });
    await expect(toggle).toBeDisabled();
    await userEvent.click(toggle);
    await expect(args.pressedChange).not.toHaveBeenCalled();
  },
};

export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElToggle] },
    template: `
      <div style="display: flex; gap: 0.5rem; align-items: center">
        <el-toggle size="sm" variant="outline" icon="star">Small</el-toggle>
        <el-toggle size="md" variant="outline" icon="star">Medium</el-toggle>
        <el-toggle size="lg" variant="outline" icon="star">Large</el-toggle>
      </div>
    `,
  }),
  play: async ({ canvas }) => {
    const heights = canvas
      .getAllByRole('button')
      .map((b) => Math.round(b.getBoundingClientRect().height));
    await expect(heights).toEqual([32, 40, 48]);
  },
};

/** One choice at most: pressing another releases the first, pressing it again releases it. */
export const GroupOfOne: Story = {
  name: 'Group, one choice',
  render: () => ({
    props: { view: 'list', valueChange: fn() },
    moduleMetadata: { imports: [ElToggle, ElToggleGroup] },
    template: `
      <el-toggle-group ariaLabel="View" [value]="view" (valueChange)="view = $event; valueChange($event)">
        <el-toggle variant="outline" value="list" icon="list">List</el-toggle>
        <el-toggle variant="outline" value="grid" icon="grid">Grid</el-toggle>
      </el-toggle-group>
    `,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'View' })).toBeVisible();
    const list = canvas.getByRole('button', { name: 'List' });
    const grid = canvas.getByRole('button', { name: 'Grid' });
    await expect(list).toHaveAttribute('aria-pressed', 'true');
    // Joined toggles keep their labels on one line.
    await expect(grid.getBoundingClientRect().height).toBe(
      list.getBoundingClientRect().height,
    );
    await userEvent.click(grid);
    await expect(grid).toHaveAttribute('aria-pressed', 'true');
    await expect(list).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(grid);
    await expect(grid).toHaveAttribute('aria-pressed', 'false');
  },
};

/** Several choices: the value is a list of the pressed toggles. */
export const GroupOfMany: Story = {
  name: 'Group, several choices',
  render: () => ({
    props: { styles: ['bold'] as string[], valueChange: fn() },
    moduleMetadata: { imports: [ElToggle, ElToggleGroup] },
    template: `
      <el-toggle-group multiple toolbar ariaLabel="Text style" [value]="styles"
        (valueChange)="styles = $any($event); valueChange($event)">
        <el-toggle variant="outline" value="bold" icon="bold" ariaLabel="Bold" />
        <el-toggle variant="outline" value="italic" icon="italic" ariaLabel="Italic" />
        <el-toggle variant="outline" value="underline" icon="underline" ariaLabel="Underline" />
      </el-toggle-group>
      <p data-testid="value">{{ styles.join(', ') }}</p>
    `,
  }),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('toolbar', { name: 'Text style' }),
    ).toBeVisible();
    const bold = canvas.getByRole('button', { name: 'Bold' });
    const underline = canvas.getByRole('button', { name: 'Underline' });
    // The pressed toggle is the toolbar's tab stop.
    await userEvent.tab();
    await expect(bold).toHaveFocus();
    await userEvent.keyboard('{End} ');
    await expect(underline).toHaveFocus();
    await expect(underline).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByTestId('value')).toHaveTextContent(
      'bold, underline',
    );
    await userEvent.click(bold);
    await expect(canvas.getByTestId('value')).toHaveTextContent(/^underline$/);
  },
};

/** A disabled group disables every toggle in it. */
export const DisabledGroup: Story = {
  name: 'Group, disabled',
  render: () => ({
    moduleMetadata: { imports: [ElToggle, ElToggleGroup] },
    template: `
      <el-toggle-group disabled value="left" ariaLabel="Alignment">
        <el-toggle variant="outline" value="left">Left</el-toggle>
        <el-toggle variant="outline" value="right">Right</el-toggle>
      </el-toggle-group>
    `,
  }),
  play: async ({ canvas }) => {
    for (const button of canvas.getAllByRole('button')) {
      await expect(button).toBeDisabled();
    }
    await expect(canvas.getByRole('button', { name: 'Left' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  },
};
