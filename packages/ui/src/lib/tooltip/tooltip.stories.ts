import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElTooltip } from './tooltip';

const meta: Meta<ElTooltip> = {
  title: 'Components/Tooltip',
  component: ElTooltip,
  argTypes: {
    elTooltip: { control: 'text' },
    elTooltipPosition: {
      control: 'select',
      options: ['top', 'bottom', 'start', 'end'],
    },
    elTooltipDisabled: { control: 'boolean' },
    elTooltipDelay: { control: { type: 'number', min: 0 } },
    elTooltipOpen: { control: 'boolean' },
  },
  args: {
    elTooltip: 'Save file',
    elTooltipPosition: 'top',
    elTooltipDisabled: false,
    elTooltipDelay: 0,
    elTooltipOpen: false,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: {
      imports: [ElTooltip, ElButton],
    },
    template: `
      <div style="padding: 4rem; display: inline-block;">
        <el-button
          elTooltip
          [elTooltip]="elTooltip"
          [elTooltipPosition]="elTooltipPosition"
          [elTooltipDisabled]="elTooltipDisabled"
          [elTooltipDelay]="elTooltipDelay"
          [(elTooltipOpen)]="elTooltipOpen"
        >Save</el-button>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElTooltip>;

export const Default: Story = {};

export const Positions: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [ElTooltip, ElButton],
    },
    template: `
      <div style="display: flex; gap: 2rem; padding: 4rem; flex-wrap: wrap;">
        <el-button elTooltip="Top" elTooltipPosition="top" [elTooltipOpen]="true">Top</el-button>
        <el-button elTooltip="Bottom" elTooltipPosition="bottom" [elTooltipOpen]="true">Bottom</el-button>
        <el-button elTooltip="Start" elTooltipPosition="start" [elTooltipOpen]="true">Start</el-button>
        <el-button elTooltip="End" elTooltipPosition="end" [elTooltipOpen]="true">End</el-button>
      </div>
    `,
  }),
};

export const Disabled: Story = {
  args: { elTooltipDisabled: true, elTooltipOpen: false },
};

export const OnButton: Story = {
  args: { elTooltipOpen: false, elTooltipDelay: 200 },
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    moduleMetadata: { imports: [ElTooltip, ElButton] },
    template: `
      <div style="display:flex;flex-wrap:wrap;gap:1rem;padding:4rem">
        <el-button elTooltip="Save file">Save</el-button>
        <el-button elTooltip="Hidden tip" elTooltipDisabled>Disabled tip</el-button>
        <el-button
          variant="icon"
          iconStart="settings"
          ariaLabel="Settings"
          elTooltip="Open settings"
        ></el-button>
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const save = canvas.getByRole('button', { name: 'Save' });
    const disabled = canvas.getByRole('button', { name: 'Disabled tip' });
    const icon = canvas.getByRole('button', { name: 'Settings' });

    await step('Pointer: hover shows tooltip', async () => {
      await userEvent.hover(save);
      await expect(canvas.getByRole('tooltip')).toHaveTextContent('Save file');
      await userEvent.unhover(save);
    });

    await step('Keyboard: focus shows tooltip', async () => {
      save.focus();
      await expect(canvas.getByRole('tooltip')).toHaveTextContent('Save file');
      await userEvent.keyboard('{Escape}');
    });

    await step('Disabled tip does not open', async () => {
      await userEvent.hover(disabled);
      await expect(canvas.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    await step('Icon-only host is named and tipped', async () => {
      icon.focus();
      await expect(canvas.getByRole('tooltip')).toHaveTextContent(
        'Open settings',
      );
    });
  },
};

export const KeyboardFocusOnElButton: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElTooltip, ElButton] },
    template: `
      <div style="display:flex;gap:1rem;padding:4rem">
        <el-button variant="icon" iconStart="pen" ariaLabel="Edit invoice" elTooltip="Edit (E)" [elTooltipDelay]="0" />
        <el-button variant="icon" iconStart="trash" ariaLabel="Delete invoice" elTooltip="Delete (Del)" [elTooltipDelay]="0" />
      </div>
    `,
  }),
  play: async ({ canvas, userEvent }) => {
    // Focus lands on the inner <button>, so the directive listens for focusin.
    canvas.getByRole('button', { name: 'Edit invoice' }).focus();
    await waitFor(() =>
      expect(document.querySelector('[role="tooltip"]')).toHaveTextContent(
        'Edit (E)',
      ),
    );
    await userEvent.tab();
    await waitFor(() =>
      expect(document.querySelector('[role="tooltip"]')).toHaveTextContent(
        'Delete (Del)',
      ),
    );
    await expect(document.querySelectorAll('[role="tooltip"]')).toHaveLength(1);
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(document.querySelector('[role="tooltip"]')).toBeNull(),
    );
    await expect(
      canvas.getByRole('button', { name: 'Delete invoice' }),
    ).toHaveFocus();
  },
};

const reducedMotion = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

const floating = () =>
  waitFor(() => {
    const element = document.querySelector<HTMLElement>('.el-tooltip-bubble');
    expect(element).not.toBeNull();
    return element as HTMLElement;
  });

/** Fades in, and stays for the exit: `inert`, without its id, then gone. */
export const EnterAndLeave: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Save' }));
    const panel = await floating();
    await expect(panel.getAnimations().length).toBeGreaterThan(0);
    await waitFor(() => expect(panel.getAnimations()).toHaveLength(0));
    await userEvent.unhover(canvas.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(panel.inert).toBe(true));
    await expect(panel.isConnected).toBe(true);
    await waitFor(() => expect(panel.isConnected).toBe(false));
  },
};

/** The 150 ms fade stays; the movement does not. */
export const ReducedMotion: Story = {
  ...Default,
  decorators: [reducedMotion],
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Save' }));
    const panel = await floating();
    const [enter] = panel.getAnimations();
    enter.pause();
    enter.currentTime = 0;
    await expect(enter.effect?.getTiming().duration).toBe(150);
    await expect(getComputedStyle(panel).opacity).toBe('0');
    await expect(getComputedStyle(panel).translate).toMatch(/^(none|0px)$/);
    enter.finish();
    await userEvent.unhover(canvas.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(panel.isConnected).toBe(false));
  },
};
