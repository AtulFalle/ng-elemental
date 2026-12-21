import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not, and the
// indicator takes its duration from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElSegmentedButton, ElSegmentedButtonItem } from './segmented-button';
import { SegmentedButtonStoryHost } from '../../stories/segmented-button.story-host';

const meta: Meta<SegmentedButtonStoryHost> = {
  title: 'Components/Segmented Button',
  component: SegmentedButtonStoryHost,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    disabled: { control: 'boolean' },
    disableGrid: { control: 'boolean' },
    ariaLabel: { control: 'text' },
  },
  args: {
    variant: 'secondary',
    size: 'md',
    disabled: false,
    disableGrid: false,
    ariaLabel: 'View mode',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: {
      imports: [SegmentedButtonStoryHost],
    },
    template: `
      <el-segmented-button-story-host
        [variant]="variant"
        [size]="size"
        [disabled]="disabled"
        [disableGrid]="disableGrid"
        [ariaLabel]="ariaLabel"
      />
    `,
  }),
};

export default meta;
type Story = StoryObj<SegmentedButtonStoryHost>;

/** The indicator covers `item` (or its bottom edge, for tabs) once it stops moving. */
async function expectIndicatorOn(
  root: Element,
  indicatorClass: string,
  item: Element,
): Promise<void> {
  await waitFor(() => {
    const mark = root
      .querySelector(`.${indicatorClass}`)
      ?.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    expect(Math.abs((mark?.left ?? -999) - box.left)).toBeLessThan(1);
    expect(Math.abs((mark?.width ?? 0) - box.width)).toBeLessThan(1);
    expect(Math.abs((mark?.bottom ?? -999) - box.bottom)).toBeLessThan(1.5);
  });
}

const reduced = applicationConfig({
  providers: [provideElMotion({ reducedMotion: 'always' })],
});

export const Default: Story = {};

export const Primary: Story = {
  args: { variant: 'primary' },
};

export const Secondary: Story = {
  args: { variant: 'secondary' },
};

export const Ghost: Story = {
  args: { variant: 'ghost' },
};

export const Small: Story = {
  args: { size: 'sm' },
};

export const Large: Story = {
  args: { size: 'lg' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const WithDisabledItem: Story = {
  args: { disableGrid: true },
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  parameters: { docs: { codePanel: true } },
  render: () => ({
    moduleMetadata: { imports: [SegmentedButtonStoryHost] },
    template: `
      <div style="display:flex;flex-direction:column;gap:1rem">
        <el-segmented-button-story-host ariaLabel="View mode" />
        <el-segmented-button-story-host ariaLabel="Disabled" [disabled]="true" />
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const list = canvas.getAllByRole('radio', { name: 'List' })[0];
    const grid = canvas.getAllByRole('radio', { name: 'Grid' })[0];
    const disabledList = canvas.getAllByRole('radio', { name: 'List' })[1];

    await step('Pointer: select segment', async () => {
      await userEvent.click(grid);
      await expect(grid).toBeChecked();
    });

    await step('Keyboard: Arrow keys move selection', async () => {
      list.focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(grid).toBeChecked();
    });

    await step('Disabled group is inert', async () => {
      await expect(disabledList).toHaveAttribute('aria-disabled', 'true');
      const onClick = fn();
      disabledList.addEventListener('click', onClick);
      await userEvent.click(disabledList);
      await expect(onClick).not.toHaveBeenCalled();
    });
  },
};

// Arrow keys are handled once, on the group: one press moves one item.
export const KeyboardOneStepPerPress: Story = {
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole('radio', { name: 'List' });
    const grid = canvas.getByRole('radio', { name: 'Grid' });
    const board = canvas.getByRole('radio', { name: 'Board' });

    list.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(grid).toBeChecked();
    await expect(grid).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    await expect(board).toBeChecked();

    await userEvent.keyboard('{ArrowRight}');
    await expect(list).toBeChecked();
    await expect(list).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    await expect(board).toBeChecked();
    await expect(board).toHaveAttribute('tabindex', '0');
    await expect(list).toHaveAttribute('tabindex', '-1');
  },
};

const SLIDE_TEMPLATE = `<el-segmented-button [(value)]="view" [indicator]="indicator" ariaLabel="Show invoices">
  <el-segmented-button-item value="all">All</el-segmented-button-item>
  <el-segmented-button-item value="unpaid">Unpaid</el-segmented-button-item>
  <el-segmented-button-item value="overdue">Overdue by 30 days</el-segmented-button-item>
</el-segmented-button>`;
const slide =
  (template: string, indicator = 'slide') =>
  () => ({
    props: { view: 'all', indicator },
    moduleMetadata: { imports: [ElSegmentedButton, ElSegmentedButtonItem] },
    template,
  });

/** One thumb moves between the options and takes each one's width. */
export const SlidingIndicator: Story = {
  render: slide(SLIDE_TEMPLATE),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const option = (name: string) => canvas.getByRole('radio', { name });
    const group = canvas.getByRole('radiogroup');
    const mark = 'el-segmented-button__indicator';
    await expectIndicatorOn(canvasElement, mark, option('All'));
    await userEvent.click(option('Overdue by 30 days'));
    await waitFor(() => expect(group).toHaveAttribute('data-el-sliding'));
    await expectIndicatorOn(canvasElement, mark, option('Overdue by 30 days'));
    await expect(
      getComputedStyle(option('Overdue by 30 days')).backgroundColor,
    ).toBe('rgba(0, 0, 0, 0)');

    // Resizing moves it along without animating.
    group.style.width = '36rem';
    await waitFor(() => expect(group).not.toHaveAttribute('data-el-sliding'));
    await expectIndicatorOn(canvasElement, mark, option('Overdue by 30 days'));
  },
};

export const SlidingIndicatorRtl: Story = {
  render: slide(`<div dir="rtl">${SLIDE_TEMPLATE}</div>`),
  play: async ({ canvas, canvasElement, userEvent }) => {
    for (const name of ['Unpaid', 'Overdue by 30 days', 'All']) {
      const option = canvas.getByRole('radio', { name });
      await userEvent.click(option);
      await expectIndicatorOn(
        canvasElement,
        'el-segmented-button__indicator',
        option,
      );
    }
  },
};

/** `indicator="instant"`: the selected option has its own background. */
export const InstantIndicator: Story = {
  render: slide(SLIDE_TEMPLATE, 'instant'),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvasElement.querySelector('.el-segmented-button__indicator'),
    ).toBeNull();
    await expect(
      getComputedStyle(canvas.getByRole('radio', { name: 'All' }))
        .backgroundColor,
    ).not.toBe('rgba(0, 0, 0, 0)');
  },
};

export const IndicatorReducedMotion: Story = {
  ...InstantIndicator,
  render: slide(SLIDE_TEMPLATE),
  decorators: [reduced],
};
