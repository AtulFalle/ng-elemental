import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { ElButton } from '../button/button';
import { ElDialog } from '../dialog/dialog';
import { ElIcon } from '../icon/icon';
import {
  ElCommand,
  ElCommandEmpty,
  ElCommandGroup,
  ElCommandItem,
  ElCommandShortcut,
} from './command';

const imports = [
  ElCommand,
  ElCommandEmpty,
  ElCommandGroup,
  ElCommandItem,
  ElCommandShortcut,
  ElIcon,
];

const projectCommands = `
  <el-command-group heading="Issues">
    <el-command-item value="new-issue">
      <el-icon name="plus" size="sm" />
      New issue
      <span elCommandShortcut>C</span>
    </el-command-item>
    <el-command-item value="assign-me">
      <el-icon name="user" size="sm" />
      Assign to me
      <span elCommandShortcut>I</span>
    </el-command-item>
    <el-command-item value="close-issue">
      <el-icon name="check" size="sm" />
      Close issue
    </el-command-item>
  </el-command-group>
  <el-command-group heading="Navigate">
    <el-command-item value="go-inbox">Go to inbox</el-command-item>
    <el-command-item value="go-settings">Go to settings</el-command-item>
  </el-command-group>
  <p elCommandEmpty>No command matches that.</p>`;

const meta: Meta<ElCommand> = {
  title: 'Components/Command',
  component: ElCommand,
  argTypes: {
    placeholder: { control: 'text' },
    ariaLabel: { control: 'text' },
    filter: { control: 'boolean' },
    loop: { control: 'boolean' },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    query: '',
    placeholder: 'Type a command or search',
    ariaLabel: 'Project commands',
    filter: true,
    loop: true,
    loading: false,
    disabled: false,
    selected: fn(),
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<div style="max-width: 28rem">
      <el-command
        [(query)]="query"
        [placeholder]="placeholder"
        [ariaLabel]="ariaLabel"
        [filter]="filter"
        [loop]="loop"
        [loading]="loading"
        [disabled]="disabled"
        (selected)="selected($event)"
      >${projectCommands}
      </el-command>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElCommand>;

function activeOption(canvasElement: HTMLElement): HTMLElement | null {
  const input = canvasElement.querySelector('input[role="combobox"]');
  const id = input?.getAttribute('aria-activedescendant');
  return id ? canvasElement.querySelector(`#${id}`) : null;
}

export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const input = canvas.getByRole('combobox', { name: 'Project commands' });
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('listbox')).toBeInTheDocument();
    await expect(canvas.getAllByRole('option')).toHaveLength(5);
    await expect(
      canvas.getByRole('group', { name: 'Issues' }),
    ).toBeInTheDocument();

    // First item is highlighted before any key press.
    await expect(activeOption(canvasElement)).toHaveTextContent('New issue');

    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    await expect(activeOption(canvasElement)).toHaveTextContent('Assign to me');
    await expect(activeOption(canvasElement)).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await userEvent.keyboard('{Enter}');
    await expect(args.selected).toHaveBeenCalledWith('assign-me');
    await expect(input).toHaveFocus();
  },
};

export const Filtering: Story = {
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.type(input, 'go set');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(1));
    await expect(canvas.getByRole('option')).toHaveTextContent(
      'Go to settings',
    );
    // The Issues group has no matches and leaves the accessibility tree.
    await expect(canvas.queryByRole('group', { name: 'Issues' })).toBeNull();
    await expect(canvas.getByRole('status')).toHaveTextContent('1 result');
    await expect(activeOption(canvasElement)).toHaveTextContent(
      'Go to settings',
    );
    await userEvent.keyboard('{Enter}');
    await expect(args.selected).toHaveBeenCalledWith('go-settings');
  },
};

export const WrapAround: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox'));
    await userEvent.keyboard('{ArrowUp}');
    await expect(activeOption(canvasElement)).toHaveTextContent(
      'Go to settings',
    );
    await userEvent.keyboard('{ArrowDown}');
    await expect(activeOption(canvasElement)).toHaveTextContent('New issue');
    await userEvent.keyboard('{PageDown}');
    await expect(activeOption(canvasElement)).toHaveTextContent(
      'Go to settings',
    );
    await userEvent.keyboard('{PageUp}');
    await expect(activeOption(canvasElement)).toHaveTextContent('New issue');
  },
};

export const NoLoop: Story = {
  args: { loop: false },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox'));
    await userEvent.keyboard('{ArrowUp}');
    await expect(activeOption(canvasElement)).toHaveTextContent('New issue');
  },
};

export const Empty: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.type(input, 'deploy');
    await waitFor(() =>
      expect(canvas.queryAllByRole('option')).toHaveLength(0),
    );
    await expect(canvas.getByText('No command matches that.')).toBeVisible();
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(canvas.getByRole('status')).toHaveTextContent('0 results');
    await userEvent.keyboard('{Enter}');
    await expect(args.selected).not.toHaveBeenCalled();
  },
};

export const KeywordsAndDisabled: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<div style="max-width: 28rem">
      <el-command ariaLabel="Account settings" (selected)="selected($event)">
        <el-command-item value="billing" [keywords]="['invoice', 'card', 'payment']">Billing</el-command-item>
        <el-command-item value="export" disabled>Export data (admins only)</el-command-item>
        <el-command-item value="security" [keywords]="['password', '2fa', 'sessions']">Security</el-command-item>
      </el-command>
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const input = canvas.getByRole('combobox', { name: 'Account settings' });
    const disabled = canvas.getByRole('option', {
      name: 'Export data (admins only)',
    });
    await expect(disabled).toHaveAttribute('aria-disabled', 'true');

    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    await expect(activeOption(canvasElement)).toHaveTextContent('Security');

    await userEvent.click(disabled);
    await expect(args.selected).not.toHaveBeenCalled();

    await userEvent.type(input, '2fa');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(1));
    await expect(canvas.getByRole('option')).toHaveTextContent('Security');
  },
};

export const PointerSelection: Story = {
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.click(input);
    const option = canvas.getByRole('option', { name: 'Go to inbox' });
    await userEvent.hover(option);
    await expect(activeOption(canvasElement)).toBe(option);
    await userEvent.click(option);
    await expect(args.selected).toHaveBeenCalledWith('go-inbox');
    // mousedown is prevented, so focus stays in the search field.
    await expect(input).toHaveFocus();
  },
};

export const Loading: Story = {
  args: { loading: true },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<div style="max-width: 28rem">
      <el-command ariaLabel="Repositories" [filter]="false" [loading]="loading" loadingText="Searching repositories">
      </el-command>
    </div>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('listbox')).toHaveAttribute(
      'aria-busy',
      'true',
    );
    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Searching repositories',
    );
  },
};

export const ServerFiltered: Story = {
  render: (args) => ({
    props: {
      ...args,
      repos: ['billing-service', 'checkout-api', 'docs-site'],
    },
    moduleMetadata: { imports },
    template: `<div style="max-width: 28rem">
      <el-command ariaLabel="Repositories" [filter]="false" [(query)]="query" (selected)="selected($event)">
        @for (repo of repos; track repo) {
          <el-command-item [value]="repo">{{ repo }}</el-command-item>
        }
      </el-command>
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox'), 'zzz');
    // filter=false leaves the host in charge of the list.
    await expect(canvas.getAllByRole('option')).toHaveLength(3);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox')).toBeDisabled();
  },
};

export const InDialog: Story = {
  render: (args) => ({
    props: { ...args, open: false },
    moduleMetadata: { imports: [...imports, ElDialog, ElButton] },
    template: `
      <el-button (click)="open = true">Open palette</el-button>
      <el-dialog [(open)]="open" title="Jump to" size="md">
        <div elDialogContent>
          @if (open) {
            <el-command autofocus ariaLabel="Jump to" (selected)="selected($event); open = false">
              <el-command-group heading="Pages">
                <el-command-item value="/dashboard">Dashboard</el-command-item>
                <el-command-item value="/orders">Orders</el-command-item>
              </el-command-group>
            </el-command>
          }
        </div>
      </el-dialog>`,
  }),
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open palette' }));
    const doc = within(document.body);
    const input = await doc.findByRole('combobox', { name: 'Jump to' });
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.keyboard('ord{Enter}');
    await expect(args.selected).toHaveBeenCalledWith('/orders');
  },
};
