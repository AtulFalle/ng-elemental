import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElField } from '../field/field';
import { ElColorArea } from './color-area';
import { EL_COLOR_SWATCHES, ElColorPicker } from './color-picker';

const meta: Meta<ElColorPicker> = {
  title: 'Components/Color Picker',
  component: ElColorPicker,
  args: { value: '#2563eb' },
  render: (args) => ({
    props: { ...args, swatches: EL_COLOR_SWATCHES },
    moduleMetadata: { imports: [ElColorPicker, ElField] },
    template: `<div style="max-width: 20rem; min-height: 30rem;">
      <el-field label="Brand colour">
        <el-color-picker [(value)]="value" [swatches]="swatches" [alpha]="alpha" [format]="format ?? 'hex'" />
      </el-field>
      <output data-testid="value">{{ value ?? 'none' }}</output>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElColorPicker>;

export const Default: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Brand colour #2563eb' });

    await step('The trigger shows the swatch and the value', async () => {
      await expect(trigger).toHaveTextContent('#2563eb');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    await step('Opening focuses the area, a labelled 2D slider', async () => {
      await userEvent.click(trigger);
      const area = canvas.getByRole('slider', { name: 'Colour, saturation and brightness' });
      await waitFor(() => expect(area).toHaveFocus());
      await expect(area).toHaveAttribute('aria-valuetext', 'Saturation 84%, brightness 92%');
      await expect(canvas.getByRole('slider', { name: 'Colour, hue' })).toHaveAttribute(
        'aria-valuenow',
        '221',
      );
    });

    await step('Arrow keys move 1%, Shift+arrow 10%', async () => {
      const area = canvas.getByRole('slider', { name: 'Colour, saturation and brightness' });
      await userEvent.keyboard('{ArrowLeft}');
      await expect(area).toHaveAttribute('aria-valuetext', 'Saturation 83%, brightness 92%');
      await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
      await expect(area).toHaveAttribute('aria-valuetext', 'Saturation 83%, brightness 82%');
      await expect(canvas.getByTestId('value')).not.toHaveTextContent('#2563eb');
    });

    await step('A swatch sets the colour and shows as pressed', async () => {
      const green = canvas.getByRole('button', { name: '#16a34a' });
      await userEvent.click(green);
      await expect(canvas.getByTestId('value')).toHaveTextContent('#16a34a');
      await expect(green).toHaveAttribute('aria-pressed', 'true');
    });

    await step('Escape closes and returns focus to the trigger', async () => {
      await userEvent.keyboard('{Escape}');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toHaveFocus();
      await expect(trigger).toHaveTextContent('#16a34a');
    });
  },
};

export const HexAndRgbFields: Story = {
  name: 'Hex and RGB fields',
  play: async ({ canvas, userEvent, step }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Brand colour/ }));
    const hex = canvas.getByRole('textbox', { name: 'Hex' });

    await step('A hex colour is read on Enter', async () => {
      await userEvent.clear(hex);
      await userEvent.type(hex, 'dc2626{Enter}');
      await expect(canvas.getByTestId('value')).toHaveTextContent('#dc2626');
      await expect(canvas.getByRole('textbox', { name: 'Red' })).toHaveValue('220');
    });

    await step('Text that is not hex is marked and explained, and the value stays', async () => {
      await userEvent.clear(hex);
      await userEvent.type(hex, '#12345z{Enter}');
      await expect(hex).toHaveAttribute('aria-invalid', 'true');
      await expect(hex).toHaveAccessibleDescription('Enter a hex colour like #2563eb.');
      await expect(canvas.getByTestId('value')).toHaveTextContent('#dc2626');
    });

    await step('An RGB channel changes the colour', async () => {
      const blue = canvas.getByRole('textbox', { name: 'Blue' });
      await userEvent.clear(blue);
      await userEvent.type(blue, '255');
      await expect(canvas.getByTestId('value')).toHaveTextContent('#dc26ff');
      await expect(hex).toHaveValue('#dc26ff');
    });
  },
};

export const HueSlider: Story = {
  name: 'Hue slider',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Brand colour/ }));
    const hue = canvas.getByRole('slider', { name: 'Colour, hue' });
    hue.focus();
    await userEvent.keyboard('{Home}');
    await expect(hue).toHaveAttribute('aria-valuenow', '0');
    await expect(hue).toHaveAttribute('aria-valuetext', '0 degrees');
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}');
    await expect(hue).toHaveAttribute('aria-valuenow', '10');
  },
};

export const AlphaAndRgbFormat: Story = {
  name: 'Alpha, rgb() format',
  args: { value: 'rgb(37 99 235 / 0.5)', alpha: true, format: 'rgb' },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: /^Brand colour/ });
    await expect(trigger).toHaveTextContent('rgb(37 99 235 / 0.5)');
    await userEvent.click(trigger);
    const opacity = canvas.getByRole('slider', { name: 'Colour, opacity' });
    await expect(opacity).toHaveAttribute('aria-valuetext', '50%');
    opacity.focus();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByTestId('value')).toHaveTextContent('rgb(37 99 235)');
  },
};

export const OklchFormat: Story = {
  name: 'oklch() format',
  args: { value: 'oklch(54.6% 0.215 262.9)', format: 'oklch' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Brand colour/ }));
    await expect(canvas.getByRole('textbox', { name: 'Hex' })).toHaveValue('#2563eb');
    canvas.getByRole('slider', { name: 'Colour, hue' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByTestId('value')).toHaveTextContent(/^oklch\(/);
  },
};

export const Empty: Story = {
  args: { value: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^Brand colour/ })).toHaveTextContent(
      'Pick a colour',
    );
  },
};

export const SwatchOnly: Story = {
  name: 'Swatch only',
  render: () => ({
    moduleMetadata: { imports: [ElColorPicker] },
    template: `<div style="min-height: 28rem;">
      <el-color-picker swatchOnly ariaLabel="Primary" value="#7c3aed" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Primary, #7c3aed' });
    await expect(trigger.getBoundingClientRect().width).toBeLessThan(48);
  },
};

export const InlineArea: Story = {
  name: 'Inline area, dark colour',
  render: () => ({
    props: { value: '#111827', swatches: EL_COLOR_SWATCHES },
    moduleMetadata: { imports: [ElColorArea] },
    template: `<el-color-area label="Text colour" [(value)]="value" [swatches]="swatches" alpha />
      <output data-testid="value">{{ value }}</output>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const area = canvas.getByRole('slider', { name: 'Text colour, saturation and brightness' });
    const handle = canvasElement.querySelector('.el-color-area__handle') as HTMLElement;
    // Two rings in the two text colours keep the handle visible on any colour.
    await expect(getComputedStyle(handle).boxShadow.split('px').length).toBeGreaterThan(4);
    const box = area.getBoundingClientRect();
    await userEvent.pointer({
      keys: '[MouseLeft]',
      target: area,
      coords: { x: box.right - 1, y: box.top + 1 },
    });
    await expect(canvas.getByTestId('value')).not.toHaveTextContent('#111827');
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElColorPicker] },
    template: `<el-color-picker ariaLabel="Brand colour" [value]="value" disabled />`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^Brand colour/ })).toBeDisabled();
  },
};

export const InsideScrollArea: Story = {
  name: 'Inside a scroll area',
  render: () => ({
    moduleMetadata: { imports: [ElColorPicker] },
    template: `<div data-testid="list" style="block-size: 10rem; overflow: auto; border: 1px solid var(--el-color-outline-variant); padding: 0.5rem;">
      <p style="block-size: 7rem; margin: 0;">Surface, Outline and Text sit above this row.</p>
      <el-color-picker swatchOnly ariaLabel="Primary" value="#2563eb" />
      <p style="block-size: 7rem; margin: 0;">More rows below.</p>
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const list = canvas.getByTestId('list');
    const trigger = canvas.getByRole('button', { name: 'Primary, #2563eb' });
    await userEvent.click(trigger);
    const panel = canvasElement.querySelector('.el-color-picker__panel') as HTMLElement;

    await step('The panel is not clipped by the scroll area and starts at the button', async () => {
      const box = panel.getBoundingClientRect();
      await expect(box.bottom).toBeGreaterThan(list.getBoundingClientRect().bottom);
      await expect(box.left).toBe(trigger.getBoundingClientRect().left);
      const hit = document.elementFromPoint(box.left + 20, box.bottom - 20);
      await expect(panel.contains(hit)).toBe(true);
    });

    await step('Once its content has rendered, the panel does not cover the button', async () => {
      await waitFor(() => {
        const box = panel.getBoundingClientRect();
        const button = trigger.getBoundingClientRect();
        expect(box.top >= button.bottom || box.bottom <= button.top).toBe(true);
      });
    });

    await step('It follows the button when the list scrolls', async () => {
      const before = panel.getBoundingClientRect().top;
      list.scrollTop = 24;
      list.dispatchEvent(new Event('scroll'));
      await waitFor(() => expect(panel.getBoundingClientRect().top).toBeCloseTo(before - 24, 0));
    });
  },
};
