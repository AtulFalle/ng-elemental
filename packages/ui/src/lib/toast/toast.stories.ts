import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElStack } from '../stack/stack';
import { ElToast } from './toast';
import { ElToastService } from './toast.service';
import { ElToaster } from './toaster';

@Component({
  selector: 'el-toast-interactions-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton, ElStack, ElToast, ElToaster],
  template: `
    <el-toaster />
    <el-stack gap="3">
      <el-button (click)="show()">Show toast</el-button>
      <el-toast color="success" title="Saved">Your changes were written.</el-toast>
    </el-stack>
  `,
})
class ToastInteractionsHost {
  private readonly toast = inject(ElToastService);

  protected show(): void {
    this.toast.show('Saved to your library.', {
      color: 'success',
      title: 'Saved',
      duration: 0,
    });
  }
}

const meta: Meta<ElToast> = {
  title: 'Components/Toast',
  component: ElToast,
  argTypes: {
    color: {
      control: 'select',
      options: ['neutral', 'success', 'error', 'warning', 'info'],
    },
    title: { control: 'text' },
    dismissible: { control: 'boolean' },
  },
  args: {
    color: 'neutral',
    title: '',
    dismissible: true,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: {
      imports: [ElToast],
    },
    template: `<el-toast
      [color]="color"
      [title]="title"
      [dismissible]="dismissible"
    >Saved to your library.</el-toast>`,
  }),
};

export default meta;
type Story = StoryObj<ElToast>;

export const Neutral: Story = {};

export const Success: Story = {
  args: { color: 'success', title: 'Saved' },
};

export const Error: Story = {
  args: { color: 'error', title: 'Could not save' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElToast] },
    template: `<el-toast [color]="color" [title]="title">Check your connection and try again.</el-toast>`,
  }),
};

export const Warning: Story = {
  args: { color: 'warning', title: 'Unsaved changes' },
};

export const Info: Story = {
  args: { color: 'info' },
};

export const NoDismiss: Story = {
  args: { dismissible: false },
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    moduleMetadata: { imports: [ToastInteractionsHost] },
    template: `<el-toast-interactions-host />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    await step('Presentational toast uses role status', async () => {
      const status = canvas.getByRole('status');
      await expect(status).toHaveTextContent('Saved');
    });

    await step('Service toast appears and dismisses', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Show toast' }));
      const toast = await canvas.findByText('Saved to your library.');
      await expect(toast).toBeVisible();
      const dismissButtons = canvas.getAllByRole('button', { name: 'Dismiss' });
      await userEvent.click(dismissButtons[dismissButtons.length - 1]);
      await waitFor(() => expect(canvas.queryByText('Saved to your library.')).not.toBeInTheDocument());
    });
  },
};

const reducedMotion = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

const items = () =>
  Array.from(document.querySelectorAll<HTMLElement>('.el-toaster__item'));
const interactions = {
  render: () => ({
    moduleMetadata: { imports: [ToastInteractionsHost] },
    template: `<el-toast-interactions-host />`,
  }),
};

/** A new toast pushes the others up; a dismissed one collapses before it goes. */
export const EnterAndLeave: Story = {
  ...interactions,
  play: async ({ canvas, userEvent }) => {
    const show = canvas.getByRole('button', { name: 'Show toast' });
    await userEvent.click(show);
    await userEvent.click(show);
    await waitFor(() => expect(items()).toHaveLength(2));
    await waitFor(() =>
      expect(items()[1].getAnimations().length).toBeGreaterThan(0),
    );
    await waitFor(() => expect(items()[1].getAnimations()).toHaveLength(0));
    const [first] = items();
    const full = first.offsetHeight;
    first.querySelector<HTMLButtonElement>('.el-toast__close button')?.click();
    await waitFor(() => expect(first.inert).toBe(true));
    await waitFor(() => {
      expect(first.offsetHeight).toBeLessThan(full);
      expect(first.isConnected).toBe(true);
    });
    await waitFor(() => expect(items()).toHaveLength(1));
    items()[0]
      .querySelector<HTMLButtonElement>('.el-toast__close button')
      ?.click();
    await waitFor(() => expect(items()).toHaveLength(0));
  },
};

export const ReducedMotion: Story = {
  ...interactions,
  decorators: [reducedMotion],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show toast' }));
    await waitFor(() => expect(items()).toHaveLength(1));
    const [item] = items();
    await expect(getComputedStyle(item).animationName).toMatch(
      /el-toaster-fade$/,
    );
    await expect(getComputedStyle(item).animationDuration).toBe('0.15s');
    item.querySelector<HTMLButtonElement>('.el-toast__close button')?.click();
    await waitFor(() => expect(items()).toHaveLength(0));
  },
};
