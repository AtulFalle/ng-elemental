import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { ElSnackbar } from './snackbar';
import { provideElMotion } from '../motion/motion';
import {
  SnackbarBulkStoryHost,
  SnackbarServiceStoryHost,
  SnackbarStoryHost,
} from '../../stories/snackbar.story-host';

const meta: Meta<SnackbarStoryHost> = {
  title: 'Components/Snackbar',
  component: SnackbarStoryHost,
  argTypes: {
    color: {
      control: 'select',
      options: ['neutral', 'success', 'error', 'warning', 'info'],
    },
    message: { control: 'text' },
    action: { control: 'text' },
    duration: { control: 'number' },
    dismissible: { control: 'boolean' },
    position: {
      control: 'select',
      options: ['bottom', 'top'],
    },
  },
  args: {
    color: 'neutral',
    message: 'File deleted',
    action: 'Undo',
    duration: 4000,
    dismissible: true,
    position: 'bottom',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: {
      imports: [SnackbarStoryHost],
    },
    template: `
      <el-snackbar-story-host
        [message]="message"
        [action]="action"
        [color]="color"
        [duration]="duration"
        [dismissible]="dismissible"
        [position]="position"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<SnackbarStoryHost>;

export const Default: Story = {};

export const Success: Story = {
  args: { color: 'success', message: 'Saved', action: '' },
};

export const Error: Story = {
  args: { color: 'error', message: 'Could not save', action: 'Retry' },
};

export const Top: Story = {
  args: { position: 'top', message: 'Pinned to the top' },
};

export const Sticky: Story = {
  args: { duration: 0, message: 'Stays until dismissed' },
};

export const Service: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [SnackbarServiceStoryHost],
    },
    template: `<el-snackbar-service-story-host />`,
  }),
};

export const BulkActions: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [SnackbarBulkStoryHost],
    },
    template: `<el-snackbar-bulk-story-host />`,
  }),
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    moduleMetadata: { imports: [SnackbarStoryHost] },
    template: `<el-snackbar-story-host message="File deleted" action="Undo" [duration]="0" />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Show snackbar' });

    await step('Pointer opens snackbar', async () => {
      await userEvent.click(trigger);
      await expect(canvas.getByText('File deleted')).toBeVisible();
    });

    const undo = canvas.getByRole('button', { name: 'Undo' });
    const onUndo = fn();
    undo.addEventListener('click', onUndo);

    await step('Action is named and clickable', async () => {
      await userEvent.click(undo);
      await expect(onUndo).toHaveBeenCalledTimes(1);
    });

    await step('Keyboard opens snackbar again', async () => {
      trigger.focus();
      await userEvent.keyboard('{Enter}');
      await expect(canvas.getByText('File deleted')).toBeVisible();
    });

    await step('Dismiss closes the bar', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
      await waitFor(() => expect(canvas.queryByText('File deleted')).not.toBeInTheDocument());
    });
  },
};

const reducedMotion = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

const motionStory = () => ({
  props: { open: true },
  moduleMetadata: { imports: [ElSnackbar] },
  template: `<el-snackbar [(open)]="open" [duration]="0" message="Invoice sent" />`,
});
const bar = (root: Element) =>
  root.querySelector('.el-snackbar') as HTMLElement;

export const EnterAndLeave: Story = {
  render: motionStory,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const element = bar(canvasElement);
    await expect(element.getAnimations().length).toBeGreaterThan(0);
    await waitFor(() => expect(element.getAnimations()).toHaveLength(0));
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    await waitFor(() => expect(element.inert).toBe(true));
    await expect(element).toBeInTheDocument();
    await waitFor(() => expect(element).not.toBeInTheDocument());
  },
};

export const ReducedMotion: Story = {
  render: motionStory,
  decorators: [reducedMotion],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const element = bar(canvasElement);
    await expect(getComputedStyle(element).animationDuration).toBe('0.15s');
    await expect(getComputedStyle(element).translate).toMatch(/^(none|0px)/);
    await waitFor(() => expect(element.getAnimations()).toHaveLength(0));
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    await waitFor(() => expect(element).not.toBeInTheDocument());
  },
};

/** Opened from the service: the bar animates out, then its component is destroyed. */
export const ServiceLeave: Story = {
  ...Service,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Open with service' }),
    );
    const element = await waitFor(() => {
      const found = bar(document.body);
      expect(found).not.toBeNull();
      return found;
    });
    await waitFor(() => expect(element.getAnimations()).toHaveLength(0));
    element
      .querySelector<HTMLButtonElement>('.el-snackbar__close button')
      ?.click();
    await waitFor(() => expect(element.inert).toBe(true));
    await expect(element).toBeInTheDocument();
    await waitFor(() =>
      expect(document.querySelector('body > el-snackbar')).toBeNull(),
    );
  },
};
