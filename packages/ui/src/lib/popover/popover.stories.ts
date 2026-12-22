import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElInput } from '../input/input';
import {
  ElPopover,
  ElPopoverClose,
  ElPopoverPanel,
  ElPopoverTrigger,
} from './popover';

const IMPORTS = [
  ElPopover,
  ElPopoverPanel,
  ElPopoverTrigger,
  ElPopoverClose,
  ElButton,
];

const meta: Meta<ElPopover> = {
  title: 'Components/Popover',
  component: ElPopover,
  argTypes: {
    position: {
      control: 'select',
      options: ['top', 'bottom', 'start', 'end'],
    },
    trigger: {
      control: 'select',
      options: ['click', 'hover'],
    },
    modal: { control: 'boolean' },
    arrow: { control: 'boolean' },
  },
  args: {
    position: 'bottom',
    trigger: 'click',
    modal: false,
    arrow: true,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: IMPORTS },
    template: `
      <div style="min-height: 14rem; display: flex; align-items: center">
        <el-popover
          [position]="position"
          [trigger]="trigger"
          [modal]="modal"
          [arrow]="arrow"
        >
          <el-button elPopoverTrigger variant="secondary">Details</el-button>
          <el-popover-panel>
            <span elPopoverTitle>Assignee</span>
            <p style="margin: 0">Ada Lovelace</p>
            <el-button elPopoverClose variant="ghost" size="sm" style="margin-top: 0.75rem">
              Close
            </el-button>
          </el-popover-panel>
        </el-popover>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElPopover>;

export const Default: Story = {};

export const Positions: Story = {
  render: () => ({
    moduleMetadata: { imports: IMPORTS },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 1rem; min-height: 12rem; align-items: center">
        <el-popover position="top">
          <el-button elPopoverTrigger variant="secondary" size="sm">Top</el-button>
          <el-popover-panel>
            <span elPopoverTitle>Top</span>
            Anchored above the trigger.
          </el-popover-panel>
        </el-popover>
        <el-popover position="bottom">
          <el-button elPopoverTrigger variant="secondary" size="sm">Bottom</el-button>
          <el-popover-panel>
            <span elPopoverTitle>Bottom</span>
            Default placement.
          </el-popover-panel>
        </el-popover>
        <el-popover position="start">
          <el-button elPopoverTrigger variant="secondary" size="sm">Start</el-button>
          <el-popover-panel>
            <span elPopoverTitle>Start</span>
            Follows text direction.
          </el-popover-panel>
        </el-popover>
        <el-popover position="end">
          <el-button elPopoverTrigger variant="secondary" size="sm">End</el-button>
          <el-popover-panel>
            <span elPopoverTitle>End</span>
            Follows text direction.
          </el-popover-panel>
        </el-popover>
      </div>
    `,
  }),
};

export const Form: Story = {
  render: () => ({
    moduleMetadata: { imports: [...IMPORTS, ElInput] },
    template: `
      <div style="min-height: 16rem">
        <el-popover>
          <el-button elPopoverTrigger variant="primary">Invite</el-button>
          <el-popover-panel>
            <span elPopoverTitle>Invite teammate</span>
            <el-input placeholder="name@example.com" inputId="invite-email" />
            <div style="display: flex; gap: 0.5rem; margin-top: 0.75rem; justify-content: flex-end">
              <el-button elPopoverClose variant="ghost" size="sm">Cancel</el-button>
              <el-button elPopoverClose variant="primary" size="sm">Send</el-button>
            </div>
          </el-popover-panel>
        </el-popover>
      </div>
    `,
  }),
};

export const Hover: Story = {
  render: () => ({
    moduleMetadata: { imports: IMPORTS },
    template: `
      <div style="min-height: 12rem; display: flex; align-items: center">
        <el-popover trigger="hover" position="top">
          <el-button elPopoverTrigger variant="ghost">Hover me</el-button>
          <el-popover-panel>
            <span elPopoverTitle>Hover card</span>
            Rich content, not a tooltip.
          </el-popover-panel>
        </el-popover>
      </div>
    `,
  }),
};

export const Modal: Story = {
  render: () => ({
    moduleMetadata: { imports: IMPORTS },
    template: `
      <div style="min-height: 12rem">
        <el-popover modal ariaLabel="Confirm">
          <el-button elPopoverTrigger variant="secondary">Modal popover</el-button>
          <el-popover-panel>
            <span elPopoverTitle>Confirm</span>
            Focus moves into the panel. Click the backdrop or press Escape to dismiss.
            <el-button elPopoverClose variant="primary" size="sm" style="margin-top: 0.75rem">
              Done
            </el-button>
          </el-popover-panel>
        </el-popover>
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
      <div style="display:flex;flex-wrap:wrap;gap:2rem;min-height:14rem;align-items:center">
        <el-popover>
          <el-button elPopoverTrigger variant="secondary">Click popover</el-button>
          <el-popover-panel>
            <span elPopoverTitle>Details</span>
            Click or keyboard to toggle.
          </el-popover-panel>
        </el-popover>
        <el-popover trigger="hover" position="top">
          <el-button elPopoverTrigger variant="ghost">Hover popover</el-button>
          <el-popover-panel>
            <span elPopoverTitle>Hover card</span>
            Enter or Space opens for keyboard users.
          </el-popover-panel>
        </el-popover>
        <el-popover modal ariaLabel="Confirm">
          <el-button elPopoverTrigger variant="primary">Modal popover</el-button>
          <el-popover-panel>
            <span elPopoverTitle>Confirm</span>
            <el-button elPopoverClose variant="ghost" size="sm">Cancel</el-button>
            <el-button elPopoverClose variant="primary" size="sm">Done</el-button>
          </el-popover-panel>
        </el-popover>
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const clickTrigger = canvas.getByRole('button', { name: 'Click popover' });
    const hoverTrigger = canvas.getByRole('button', { name: 'Hover popover' });
    const modalTrigger = canvas.getByRole('button', { name: 'Modal popover' });

    await step('Pointer: click opens and closes popover', async () => {
      await userEvent.click(clickTrigger);
      await expect(
        canvas.getByRole('dialog', { name: 'Details' }),
      ).toBeVisible();
      await userEvent.click(clickTrigger);
      await expect(
        canvas.queryByRole('dialog', { name: 'Details' }),
      ).not.toBeInTheDocument();
    });

    await step('Keyboard: hover trigger opens with Enter', async () => {
      hoverTrigger.focus();
      await userEvent.keyboard('{Enter}');
      await expect(
        canvas.getByRole('dialog', { name: 'Hover card' }),
      ).toBeVisible();
      await userEvent.keyboard('{Escape}');
    });

    await step('Modal: Tab stays in the panel', async () => {
      await userEvent.click(modalTrigger);
      const dialog = await canvas.findByRole('dialog', { name: 'Confirm' });
      await expect(dialog).toBeVisible();
      await userEvent.tab();
      await expect(dialog.contains(document.activeElement)).toBe(true);
      await userEvent.keyboard('{Escape}');
      await expect(modalTrigger).toHaveFocus();
    });
  },
};

const reducedMotion = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

const floating = () =>
  waitFor(() => {
    const element = document.querySelector<HTMLElement>('.el-popover-panel');
    expect(element).not.toBeNull();
    return element as HTMLElement;
  });

/** Fades in, and stays for the exit: `inert`, without its id, then gone. */
export const EnterAndLeave: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Details' }));
    const panel = await floating();
    await expect(panel.getAnimations().length).toBeGreaterThan(0);
    await waitFor(() => expect(panel.getAnimations()).toHaveLength(0));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(panel.inert).toBe(true));
    await expect(panel.isConnected).toBe(true);
    await expect(panel.id).toBe('');
    await waitFor(() => expect(panel.isConnected).toBe(false));
  },
};

/** The 150 ms fade stays; the movement does not. */
export const ReducedMotion: Story = {
  ...Default,
  decorators: [reducedMotion],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Details' }));
    const panel = await floating();
    const [enter] = panel.getAnimations();
    enter.pause();
    enter.currentTime = 0;
    await expect(enter.effect?.getTiming().duration).toBe(150);
    await expect(getComputedStyle(panel).opacity).toBe('0');
    await expect(getComputedStyle(panel).translate).toMatch(/^(none|0px)$/);
    enter.finish();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(panel.isConnected).toBe(false));
  },
};

export const TriggerState: Story = {
  name: 'Trigger state on el-button',
  render: () => ({
    moduleMetadata: { imports: IMPORTS },
    template: `
      <div style="min-height: 12rem; padding: 1rem">
        <el-popover ariaLabel="Shipping">
          <el-button elPopoverTrigger variant="outline">Shipping</el-button>
          <el-popover-panel>
            <p style="margin: 0">Ships in 2 working days from Rotterdam.</p>
          </el-popover-panel>
        </el-popover>
      </div>
    `,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Shipping' });
    const host = canvasElement.querySelector('el-button');

    await step('The native button carries the popover state', async () => {
      await expect(trigger.localName).toBe('button');
      await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(host).not.toHaveAttribute('aria-expanded');
    });

    await step('Open and close', async () => {
      await userEvent.click(trigger);
      const dialog = await canvas.findByRole('dialog', { name: 'Shipping' });
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(trigger).toHaveAttribute('aria-controls', dialog.id);
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
      await expect(trigger).not.toHaveAttribute('aria-controls');
    });
  },
};
