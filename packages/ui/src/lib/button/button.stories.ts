import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { provideElMotion } from '../motion/motion';
import { ElButton } from './button';

const meta: Meta<ElButton> = {
  title: 'Components/Button',
  component: ElButton,
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'primary',
        'secondary',
        'outline',
        'ghost',
        'destructive',
        'icon',
      ],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    disabled: { control: 'boolean' },
    type: {
      control: 'select',
      options: ['button', 'submit', 'reset'],
    },
    iconStart: { control: 'text' },
    iconEnd: { control: 'text' },
    ariaLabel: { control: 'text' },
    loading: { control: 'boolean' },
    loadingLabel: { control: 'text' },
    loadingStyle: { control: 'select', options: ['inline', 'morph'] },
    success: { control: 'boolean' },
    successLabel: { control: 'text' },
  },
  args: {
    variant: 'primary',
    size: 'md',
    disabled: false,
    type: 'button',
    iconStart: '',
    iconEnd: '',
    ariaLabel: '',
    loading: false,
    loadingLabel: 'Loading',
    loadingStyle: 'inline',
    success: false,
    successLabel: 'Done',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: {
      imports: [ElButton],
    },
    template: `<el-button
      [variant]="variant"
      [size]="size"
      [disabled]="disabled"
      [type]="type"
      [iconStart]="iconStart"
      [iconEnd]="iconEnd"
      [ariaLabel]="ariaLabel"
      [loading]="loading"
      [loadingLabel]="loadingLabel"
      [loadingStyle]="loadingStyle"
      [success]="success"
      [successLabel]="successLabel"
    >Button</el-button>`,
  }),
};

export default meta;
type Story = StoryObj<ElButton>;

export const Default: Story = {};

export const WithIconStart: Story = {
  args: { iconStart: 'plus' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElButton] },
    template: `<el-button variant="primary" iconStart="plus">Add item</el-button>`,
  }),
};

export const WithIconEnd: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElButton] },
    template: `<el-button variant="secondary" iconEnd="arrow-right">Next</el-button>`,
  }),
};

export const Primary: Story = {
  args: { variant: 'primary' },
};

export const Secondary: Story = {
  args: { variant: 'secondary' },
};

export const Ghost: Story = {
  args: { variant: 'ghost' },
};

export const Outline: Story = {
  args: { variant: 'outline' },
};

export const Destructive: Story = {
  args: { variant: 'destructive' },
};

export const Small: Story = {
  args: { size: 'sm' },
};

export const Medium: Story = {
  args: { size: 'md' },
};

export const Large: Story = {
  args: { size: 'lg' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const IconOnly: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElButton] },
    template: `<el-button
      variant="icon"
      size="md"
      iconStart="more-vertical"
      ariaLabel="More actions"
    ></el-button>`,
  }),
};

export const Loading: Story = {
  args: {
    loading: true,
    loadingLabel: 'Saving',
  },
  play: async ({ canvasElement }) => {
    const spinner = canvasElement.querySelector('.el-button__icon');
    await expect(spinner?.querySelector('svg')).not.toBeNull();
    // It holds still for people who prefer reduced motion.
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    await expect(spinner && getComputedStyle(spinner).animationName).toMatch(
      still ? 'none' : 'el-button-spin',
    );
  },
};

export const LongLabel: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElButton] },
    template: `<div style="max-width: 16rem;">
      <el-button variant="secondary">
        Save shipping preferences and billing profile changes
      </el-button>
    </div>`,
  }),
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    moduleMetadata: { imports: [ElButton] },
    template: `<div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center">
      <el-button>Button</el-button>
      <el-button variant="outline">Outline</el-button>
      <el-button variant="destructive">Delete</el-button>
      <el-button disabled>Disabled</el-button>
      <el-button loading loadingLabel="Saving">Save</el-button>
      <el-button
        variant="icon"
        iconStart="more-vertical"
        ariaLabel="More actions"
      ></el-button>
    </div>`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    const disabled = canvas.getByRole('button', { name: 'Disabled' });
    const loading = canvas.getByRole('button', { name: 'Saving' });
    const icon = canvas.getByRole('button', { name: 'More actions' });

    const onClick = fn();
    const onDisabledClick = fn();
    const onLoadingClick = fn();
    const onIconClick = fn();
    button.addEventListener('click', onClick);
    disabled.addEventListener('click', onDisabledClick);
    loading.addEventListener('click', onLoadingClick);
    icon.addEventListener('click', onIconClick);

    await step('Pointer: hover and click', async () => {
      await userEvent.hover(button);
      await userEvent.click(button);
      await expect(onClick).toHaveBeenCalledTimes(1);
    });

    await step('Keyboard: Enter and Space', async () => {
      button.focus();
      await expect(button).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(onClick).toHaveBeenCalledTimes(2);
      await userEvent.keyboard(' ');
      await expect(onClick).toHaveBeenCalledTimes(3);
    });

    await step('Disabled does not activate', async () => {
      await expect(disabled).toBeDisabled();
      await userEvent.click(disabled);
      await expect(onDisabledClick).not.toHaveBeenCalled();
    });

    await step('Loading is busy and does not activate', async () => {
      await expect(loading).toBeDisabled();
      await expect(loading).toHaveAttribute('aria-busy', 'true');
      await userEvent.click(loading);
      await expect(onLoadingClick).not.toHaveBeenCalled();
    });

    await step('Icon-only is named and clickable', async () => {
      await userEvent.hover(icon);
      await userEvent.click(icon);
      await expect(onIconClick).toHaveBeenCalledTimes(1);
    });
  },
};

export const ToggleAndCurrent: Story = {
  name: 'Toggle and current',
  render: () => ({
    moduleMetadata: { imports: [ElButton] },
    props: { muted: false },
    template: `
      <div style="display: flex; gap: 0.5rem">
        <el-button variant="outline" [ariaPressed]="muted" (click)="muted = !muted">Mute</el-button>
        <el-button variant="ghost" ariaCurrent="page">Overview</el-button>
        <el-button variant="ghost">Billing</el-button>
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    await step('ariaPressed makes a toggle button', async () => {
      const mute = canvas.getByRole('button', { name: 'Mute' });
      await expect(mute).toHaveAttribute('aria-pressed', 'false');
      await userEvent.click(mute);
      await expect(mute).toHaveAttribute('aria-pressed', 'true');
    });

    await step('ariaCurrent marks the current item; other buttons get neither', async () => {
      await expect(canvas.getByRole('button', { name: 'Overview' })).toHaveAttribute(
        'aria-current',
        'page',
      );
      const billing = canvas.getByRole('button', { name: 'Billing' });
      await expect(billing).not.toHaveAttribute('aria-current');
      await expect(billing).not.toHaveAttribute('aria-pressed');
    });
  },
};

const morphRender = (variant = 'primary', size = 'md') => () => {
  const loading = signal(false);
  const success = signal(false);
  const presses = signal(0);
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    props: {
      loading,
      success,
      presses,
      save() {
        presses.update((n) => n + 1);
        loading.set(true);
        clearTimeout(timer);
        timer = setTimeout(() => {
          loading.set(false);
          success.set(true);
          timer = setTimeout(() => success.set(false), 1600);
        }, 1400);
      },
    },
    moduleMetadata: { imports: [ElButton] },
    template: `<div style="display:flex;gap:0.75rem;align-items:center">
      <el-button
        variant="${variant}"
        size="${size}"
        type="submit"
        loadingStyle="morph"
        loadingLabel="Saving invoice"
        successLabel="Saved"
        [loading]="loading()"
        [success]="success()"
        (click)="save()"
      >Save invoice</el-button>
      <el-button variant="ghost" data-testid="neighbour">Cancel</el-button>
      <output data-testid="presses">{{ presses() }}</output>
    </div>`,
  };
};

/** Closes into a round loader while saving, then opens with a check. */
export const Morph: Story = {
  render: morphRender(),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const button = canvas.getByRole('button', { name: 'Save invoice' });
    const neighbour = canvas.getByTestId('neighbour');
    const status = canvasElement.querySelector('.el-button__status');
    const before = neighbour.getBoundingClientRect().left;

    await step('Loading keeps focus, place and announces in text', async () => {
      await userEvent.click(button);
      await expect(button).toHaveAttribute('aria-busy', 'true');
      await expect(button).toHaveAttribute('aria-disabled', 'true');
      await expect(button).not.toBeDisabled();
      await expect(button).toHaveFocus();
      await expect(status).toHaveTextContent('Saving invoice');
      await expect(canvasElement.querySelector('el-loader')).not.toBeNull();
      await expect(neighbour.getBoundingClientRect().left).toBe(before);
    });

    await step('A second press while loading is ignored', async () => {
      await userEvent.click(button);
      await userEvent.keyboard('{Enter}');
      await expect(canvas.getByTestId('presses')).toHaveTextContent('1');
    });

    await step('Success shows a check and the label, focus stays', async () => {
      await waitFor(() => expect(status).toHaveTextContent('Saved'), {
        timeout: 3000,
      });
      await expect(button).not.toHaveAttribute('aria-busy');
      await expect(button).toHaveAttribute('aria-disabled', 'true');
      await expect(button).toHaveFocus();
      await expect(
        canvasElement.querySelector('.el-button__face--success'),
      ).toHaveTextContent('Saved');
      await expect(neighbour.getBoundingClientRect().left).toBe(before);
    });

    await step('Cleared by the app, it can be pressed again', async () => {
      await waitFor(() => expect(button).not.toHaveAttribute('aria-disabled'), {
        timeout: 3000,
      });
      await expect(status).toHaveTextContent('');
    });
  },
};

/** Every variant and size, mid-load. The round shape is a clip; each keeps its width. */
export const MorphVariants: Story = {
  name: 'Morph variants',
  render: () => ({
    moduleMetadata: { imports: [ElButton] },
    template: `<div style="display:grid;gap:0.75rem;justify-items:start">
      @for (size of ['sm', 'md', 'lg']; track size) {
        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center">
          @for (variant of ['primary', 'secondary', 'outline', 'ghost', 'destructive']; track variant) {
            <el-button [variant]="variant" [size]="size" loadingStyle="morph" loading>Pay invoice</el-button>
          }
          <el-button variant="icon" [size]="size" iconStart="pen" ariaLabel="Edit" loadingStyle="morph" loading />
          <el-button [size]="size" loadingStyle="morph" success successLabel="Paid">Pay invoice</el-button>
          <el-button [size]="size" [attr.data-testid]="'idle-' + size">Pay invoice</el-button>
        </div>
      }
    </div>`,
  }),
  play: async ({ canvasElement, canvas }) => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const morphs = canvasElement.querySelectorAll('.el-button--morph.el-button--loading');
    await expect(morphs).toHaveLength(18);
    for (const button of morphs) {
      await expect(button.classList.contains('el-button--round')).toBe(!still);
    }
    for (const size of ['sm', 'md', 'lg']) {
      const idle = canvas.getByTestId(`idle-${size}`).getBoundingClientRect();
      const row = canvas.getByTestId(`idle-${size}`).parentElement as HTMLElement;
      const primary = row.querySelector('el-button') as HTMLElement;
      await expect(primary.getBoundingClientRect().width).toBeCloseTo(idle.width, 0);
      await expect(primary.getBoundingClientRect().height).toBeCloseTo(idle.height, 0);
    }
  },
};

/** Under reduced motion the state changes without the shape change. */
export const MorphReducedMotion: Story = {
  name: 'Morph, reduced motion',
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  render: morphRender(),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Save invoice' });
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).not.toHaveClass('el-button--round');
    await expect(canvasElement.querySelector('el-loader')).not.toBeNull();
    await expect(button).toHaveFocus();
  },
};

/** `success` works with the inline style too: the label and icon change in place. */
export const InlineSuccess: Story = {
  name: 'Inline success',
  render: () => ({
    moduleMetadata: { imports: [ElButton] },
    template: `<el-button variant="secondary" iconStart="copy" success successLabel="Copied">Copy link</el-button>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole('button', { name: 'Copied' });
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).not.toBeDisabled();
    await expect(canvasElement.querySelector('[role="status"]')).toHaveTextContent('Copied');
  },
};
