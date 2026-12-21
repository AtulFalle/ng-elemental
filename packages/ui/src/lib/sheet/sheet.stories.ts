import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElButton } from '../button/button';
import { ElSheet } from './sheet';
import { ElSheetClose } from './sheet-close';
import {
  SheetServiceStoryHost,
  SheetStoryHost,
} from '../../stories/sheet.story-host';

const meta: Meta<SheetStoryHost> = {
  title: 'Components/Sheet',
  component: SheetStoryHost,
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    side: {
      control: 'select',
      options: ['top', 'right', 'bottom', 'left'],
    },
    title: { control: 'text' },
    closable: { control: 'boolean' },
    closeOnBackdrop: { control: 'boolean' },
    closeOnEscape: { control: 'boolean' },
  },
  args: {
    title: 'Filters',
    size: 'md',
    side: 'bottom',
    closable: true,
    closeOnBackdrop: true,
    closeOnEscape: true,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: {
      imports: [SheetStoryHost],
    },
    template: `
      <el-sheet-story-host
        [title]="title"
        [size]="size"
        [side]="side"
        [closable]="closable"
        [closeOnBackdrop]="closeOnBackdrop"
        [closeOnEscape]="closeOnEscape"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<SheetStoryHost>;

export const Default: Story = {};

export const Left: Story = {
  args: { side: 'left', title: 'Details' },
};

export const Right: Story = {
  args: { side: 'right', title: 'Details' },
};

export const Top: Story = {
  args: { side: 'top', size: 'sm', title: 'Status' },
};

export const CustomHeader: Story = {
  render: () => ({
    props: { open: false },
    moduleMetadata: {
      imports: [ElSheet, ElSheetClose, ElButton],
    },
    template: `
      <el-button (click)="open = true">Custom header</el-button>
      <el-sheet [open]="open" (openChange)="open = $event" size="sm">
        <div elSheetHeader>Discard draft?</div>
        <div elSheetContent>
          Unsaved paragraphs will be lost.
        </div>
        <div elSheetFooter>
          <el-button elSheetClose variant="ghost">Keep editing</el-button>
          <el-button variant="destructive" (click)="open = false">Discard</el-button>
        </div>
      </el-sheet>
    `,
  }),
};

export const Service: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [SheetServiceStoryHost],
    },
    template: `<el-sheet-service-story-host />`,
  }),
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    moduleMetadata: { imports: [SheetStoryHost] },
    template: `<el-sheet-story-host title="Filters" side="bottom" />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Open sheet' });

    await step('Pointer opens named sheet', async () => {
      await userEvent.click(trigger);
      await expect(canvas.getByRole('dialog', { name: 'Filters' })).toBeVisible();
    });

    await step('Escape closes and restores focus', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(canvas.queryByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument());
      await expect(trigger).toHaveFocus();
    });

    await step('Keyboard: Tab stays in the sheet', async () => {
      await userEvent.click(trigger);
      const sheet = await canvas.findByRole('dialog', { name: 'Filters' });
      await userEvent.tab();
      await expect(sheet.contains(document.activeElement)).toBe(true);
      await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
    });
  },
};

const reducedMotion = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

const MOTION_TEMPLATE = `
  <button type="button" (click)="open = true">Edit invoice</button>
  <el-sheet [(open)]="open" [animated]="animated" title="INV-2041">
    <p elSheetContent>Due 21 January</p>
  </el-sheet>`;
const motionStory = (animated = true) => () => ({
  props: { open: false, animated },
  moduleMetadata: { imports: [ElSheet] },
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
      expect(canvasElement.querySelector('.el-sheet')).toBeNull(),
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
    await expect(style.animationName).toMatch(/el-sheet-fade$/);
    await expect(style.animationDuration).toBe('0.15s');
    await expect(style.translate).toBe('none');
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
      const element = document.querySelector<HTMLElement>('.el-sheet');
      expect(element).not.toBeNull();
      return element as HTMLElement;
    });
    await waitFor(() => expect(panel.getAnimations()).toHaveLength(0));
    panel.querySelector<HTMLButtonElement>('.el-sheet__close button')?.click();
    await waitFor(() => expect(panel.inert).toBe(true));
    await expect(panel).toBeInTheDocument();
    await waitFor(() =>
      expect(document.querySelector('el-sheet-outlet')).toBeNull(),
    );
  },
};
