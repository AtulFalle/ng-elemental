import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElDialog } from './dialog';
import { ElDialogClose } from './dialog-close';
import {
  DialogServiceStoryHost,
  DialogStoryHost,
  DialogWizardStoryHost,
} from '../../stories/dialog.story-host';

const meta: Meta<DialogStoryHost> = {
  title: 'Components/Dialog',
  component: DialogStoryHost,
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    title: { control: 'text' },
    closable: { control: 'boolean' },
    closeOnBackdrop: { control: 'boolean' },
    closeOnEscape: { control: 'boolean' },
  },
  args: {
    title: 'Edit profile',
    size: 'md',
    closable: true,
    closeOnBackdrop: true,
    closeOnEscape: true,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: {
      imports: [DialogStoryHost],
    },
    template: `
      <el-dialog-story-host
        [title]="title"
        [size]="size"
        [closable]="closable"
        [closeOnBackdrop]="closeOnBackdrop"
        [closeOnEscape]="closeOnEscape"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<DialogStoryHost>;

export const Default: Story = {};

export const Small: Story = {
  args: { size: 'sm', title: 'Confirm' },
};

export const Large: Story = {
  args: { size: 'lg' },
};

export const CustomHeader: Story = {
  render: () => ({
    props: { open: false },
    moduleMetadata: {
      imports: [ElDialog, ElDialogClose, ElButton],
    },
    template: `
      <el-button (click)="open = true">Custom header</el-button>
      <el-dialog [open]="open" (openChange)="open = $event" size="sm">
        <div elDialogHeader>Discard draft?</div>
        <div elDialogContent>
          Unsaved paragraphs will be lost.
        </div>
        <div elDialogFooter>
          <el-button elDialogClose variant="ghost">Keep editing</el-button>
          <el-button (click)="open = false">Discard</el-button>
        </div>
      </el-dialog>
    `,
  }),
};

export const Service: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [DialogServiceStoryHost],
    },
    template: `<el-dialog-service-story-host />`,
  }),
};

export const Wizard: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [DialogWizardStoryHost],
    },
    template: `<el-dialog-wizard-story-host />`,
  }),
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Open dialog' });

    await step('Pointer opens a named dialog', async () => {
      await userEvent.click(trigger);
      const dialog = await canvas.findByRole('dialog', { name: 'Edit profile' });
      await expect(dialog).toBeVisible();
      await expect(
        canvas.getByRole('button', { name: 'Close' }),
      ).toBeInTheDocument();
    });

    await step('Escape closes and restores focus', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(canvas.queryByRole('dialog', { name: 'Edit profile' })).not.toBeInTheDocument());
      await expect(trigger).toHaveFocus();
    });

    await step('Keyboard: Tab stays in the dialog', async () => {
      trigger.focus();
      await userEvent.keyboard('{Enter}');
      const dialog = await canvas.findByRole('dialog', { name: 'Edit profile' });
      await expect(dialog).toBeVisible();
      await userEvent.tab();
      await expect(dialog.contains(document.activeElement)).toBe(true);
    });

    await step('Close is named and dismisses', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
      await waitFor(() => expect(canvas.queryByRole('dialog', { name: 'Edit profile' })).not.toBeInTheDocument());
      await expect(trigger).toHaveFocus();
    });
  },
};

const reducedMotion = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

const MOTION_TEMPLATE = `
  <button type="button" (click)="open = true">Edit invoice</button>
  <el-dialog [(open)]="open" [animated]="animated" title="INV-2041">
    <p elDialogContent>Due 21 January</p>
  </el-dialog>`;
const motionStory = (animated = true) => () => ({
  props: { open: false, animated },
  moduleMetadata: { imports: [ElDialog] },
  template: MOTION_TEMPLATE,
});

/** The panel stays while it animates out, but focus is back at once and the panel cannot be used. */
export const EnterAndLeave: Story = {
  render: motionStory(),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Edit invoice' });
    await userEvent.click(trigger);
    const panel = await canvas.findByRole('dialog', { name: 'INV-2041' });
    await waitFor(() => expect(panel.getAnimations().length).toBeGreaterThan(0));
    await expect(panel.contains(document.activeElement)).toBe(true);
    await waitFor(() => expect(panel.getAnimations()).toHaveLength(0));
    const size = [panel.offsetWidth, panel.offsetHeight];

    await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(panel).toBeInTheDocument();
    await expect(panel.inert).toBe(true);
    await expect(panel.getAnimations().length).toBeGreaterThan(0);
    // Same layout on the way out.
    await expect([panel.offsetWidth, panel.offsetHeight]).toEqual(size);
    await waitFor(() =>
      expect(canvasElement.querySelector('.el-dialog')).toBeNull(),
    );
  },
};

/** `[animated]="false"`: there and gone at once. */
export const NotAnimated: Story = {
  render: motionStory(false),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit invoice' }));
    const panel = await canvas.findByRole('dialog', { name: 'INV-2041' });
    await expect(panel.getAnimations()).toHaveLength(0);
    await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(panel).not.toBeInTheDocument(), {
      timeout: 60,
    });
  },
};

/** Fades in 150 ms and does not move. */
export const ReducedMotion: Story = {
  render: motionStory(),
  decorators: [reducedMotion],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit invoice' }));
    const panel = await canvas.findByRole('dialog', { name: 'INV-2041' });
    const style = getComputedStyle(panel);
    await expect(style.transform).toBe('none');
    await expect(style.transitionDuration).toMatch(/^0\.15s/);
    await waitFor(() => expect(panel.getAnimations()).toHaveLength(0));
    await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(panel).not.toBeInTheDocument());
  },
};

/** A panel opened from the service animates out too, and then its component is destroyed. */
export const ServiceLeave: Story = {
  ...Service,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open with service' }));
    const panel = await waitFor(() => {
      const element = document.querySelector<HTMLElement>('.el-dialog');
      expect(element).not.toBeNull();
      return element as HTMLElement;
    });
    await waitFor(() => expect(panel.getAnimations()).toHaveLength(0));
    panel.querySelector<HTMLButtonElement>('.el-dialog__close button')?.click();
    await waitFor(() => expect(panel.inert).toBe(true));
    await expect(panel).toBeInTheDocument();
    await waitFor(() =>
      expect(document.querySelector('el-dialog-outlet')).toBeNull(),
    );
  },
};
