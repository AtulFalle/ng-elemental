import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fireEvent, userEvent, waitFor } from 'storybook/test';
import { clampComparePosition, ElImageCompare } from './image-compare';

/** Self-contained sample pictures: the same scene before and after an edit. */
const scene = (sky: string, ground: string, sun: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="${sky}"/><circle cx="620" cy="140" r="70" fill="${sun}"/><path d="M0 500 L260 220 L430 400 L560 280 L800 500 Z" fill="${ground}"/></svg>`,
  )}`;

const BEFORE = scene('#94a3b8', '#475569', '#e2e8f0');
const AFTER = scene('#0ea5e9', '#166534', '#fde68a');

const meta: Meta<ElImageCompare> = {
  title: 'Components/Image Compare',
  component: ElImageCompare,
  args: { position: 50, orientation: 'horizontal', step: 1, ratio: '16 / 10' },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    position: { control: { type: 'range', min: 0, max: 100 } },
  },
  render: (args) => ({
    props: { ...args, before: BEFORE, after: AFTER },
    template: `<div style="max-width: 560px"><el-image-compare [before]="before" [after]="after" beforeAlt="Hills under a grey sky" afterAlt="Hills under a blue sky with a yellow sun" [(position)]="position" [orientation]="orientation" [step]="step" [ratio]="ratio" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<ElImageCompare>;

/** The divider starts in the middle and is a labelled slider. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const slider = canvas.getByRole('slider', {
      name: 'Divider between the before and after images',
    });
    await expect(slider).toHaveAttribute('aria-valuenow', '50');
    await expect(slider).toHaveAttribute(
      'aria-valuetext',
      '50% Before, 50% After',
    );
    await expect(slider).toHaveAttribute('aria-orientation', 'horizontal');
    await expect(canvas.getByAltText('Hills under a grey sky')).toBeVisible();
    await expect(
      canvas.getByAltText('Hills under a blue sky with a yellow sun'),
    ).toBeVisible();
    const host = canvasElement.querySelector('el-image-compare') as HTMLElement;
    await expect(
      host.style.getPropertyValue('--el-image-compare-position'),
    ).toBe('50%');
  },
};

/** Arrow keys move by `step`, Page Up and Down by 10, Home and End to the edges. */
export const Keyboard: Story = {
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider');
    slider.focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(slider).toHaveAttribute('aria-valuenow', '52');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(slider).toHaveAttribute('aria-valuenow', '51');
    await userEvent.keyboard('{PageDown}');
    await expect(slider).toHaveAttribute('aria-valuenow', '61');
    await userEvent.keyboard('{PageUp}{PageUp}');
    await expect(slider).toHaveAttribute('aria-valuenow', '41');
    await userEvent.keyboard('{End}');
    await expect(slider).toHaveAttribute('aria-valuenow', '100');
    await userEvent.keyboard('{ArrowRight}');
    await expect(slider).toHaveAttribute('aria-valuenow', '100');
    await userEvent.keyboard('{Home}');
    await expect(slider).toHaveAttribute('aria-valuenow', '0');
    await expect(slider).toHaveAttribute(
      'aria-valuetext',
      '0% Before, 100% After',
    );
  },
};

/** Pressing anywhere on the picture moves the divider there; dragging follows the pointer. */
export const Drag: Story = {
  play: async ({ canvas, canvasElement }) => {
    const frame = canvasElement.querySelector(
      '.el-image-compare__frame',
    ) as HTMLElement;
    const rect = frame.getBoundingClientRect();
    const at = (fraction: number) => ({
      clientX: rect.left + rect.width * fraction,
      clientY: rect.top + rect.height / 2,
      pointerId: 1,
      button: 0,
    });
    await fireEvent.pointerDown(frame, at(0.25));
    const slider = canvas.getByRole('slider');
    await waitFor(() =>
      expect(Number(slider.getAttribute('aria-valuenow'))).toBeCloseTo(25, 0),
    );
    await expect(slider).toHaveFocus();
    await fireEvent.pointerMove(frame, at(0.8));
    await waitFor(() =>
      expect(Number(slider.getAttribute('aria-valuenow'))).toBeCloseTo(80, 0),
    );
    await fireEvent.pointerUp(frame, at(0.8));
    await fireEvent.pointerMove(frame, at(0.1));
    await waitFor(() =>
      expect(Number(slider.getAttribute('aria-valuenow'))).toBeCloseTo(80, 0),
    );
  },
};

/** Before on top, after below; Up and Down move the divider. */
export const Vertical: Story = {
  args: { orientation: 'vertical', position: 30 },
  play: async ({ canvas, canvasElement }) => {
    const slider = canvas.getByRole('slider');
    await expect(slider).toHaveAttribute('aria-orientation', 'vertical');
    slider.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(slider).toHaveAttribute('aria-valuenow', '31');
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    await expect(slider).toHaveAttribute('aria-valuenow', '29');
    await expect(canvasElement.querySelector('el-image-compare')).toHaveClass(
      'el-image-compare--vertical',
    );
  },
};

/** Custom labels, a bigger step, and labels hidden with an empty string. */
export const Labels: Story = {
  render: (args) => ({
    props: { ...args, before: BEFORE, after: AFTER },
    template: `<div style="max-width: 560px; display: grid; gap: 1rem">
      <el-image-compare [before]="before" [after]="after" beforeAlt="Unedited sample" afterAlt="Graded sample" beforeLabel="Original" afterLabel="Graded" [step]="5" ratio="16 / 10" />
      <el-image-compare [before]="before" [after]="after" beforeAlt="Unedited sample" afterAlt="Graded sample" beforeLabel="" afterLabel="" ratio="16 / 10" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const [first, second] = canvas.getAllByRole('slider');
    await expect(first).toHaveAttribute(
      'aria-valuetext',
      '50% Original, 50% Graded',
    );
    first.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(first).toHaveAttribute('aria-valuenow', '55');
    await expect(second).toHaveAttribute(
      'aria-valuetext',
      '50% before, 50% after',
    );
    const labels = canvasElement.querySelectorAll('.el-image-compare__label');
    await expect(labels).toHaveLength(2);
    await expect(labels[0]).toHaveAttribute('aria-hidden', 'true');
  },
};

/** In a right-to-left page the before image is on the right and the arrows still point the way the divider moves. */
export const RightToLeft: Story = {
  name: 'Right to left',
  render: (args) => ({
    props: { ...args, before: BEFORE, after: AFTER },
    template: `<div dir="rtl" style="max-width: 560px"><el-image-compare [before]="before" [after]="after" beforeAlt="Unedited sample" afterAlt="Graded sample" ratio="16 / 10" /></div>`,
  }),
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider');
    slider.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(slider).toHaveAttribute('aria-valuenow', '51');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(slider).toHaveAttribute('aria-valuenow', '49');
  },
};

/** 320 px wide: the frame shrinks with its container. */
export const Narrow: Story = {
  render: (args) => ({
    props: { ...args, before: BEFORE, after: AFTER },
    template: `<div style="width: 320px"><el-image-compare [before]="before" [after]="after" beforeAlt="Unedited sample" afterAlt="Graded sample" ratio="4 / 3" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector(
      '.el-image-compare__frame',
    ) as HTMLElement;
    await expect(frame.getBoundingClientRect().width).toBeLessThanOrEqual(320);
    await expect(Math.round(frame.getBoundingClientRect().height)).toBe(240);
  },
};

/** Positions are kept between 0 and 100. */
export const Helpers: Story = {
  play: async () => {
    await expect(clampComparePosition(-5)).toBe(0);
    await expect(clampComparePosition(140)).toBe(100);
    await expect(clampComparePosition(33.3333)).toBe(33.33);
    await expect(clampComparePosition(Number.NaN)).toBe(50);
  },
};
