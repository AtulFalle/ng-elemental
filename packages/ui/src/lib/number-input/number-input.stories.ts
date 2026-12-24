import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, max, min, required } from '@angular/forms/signals';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { ElField } from '../field/field';
import { ElNumberInput } from './number-input';

interface NumberArgs {
  value: number | null;
  min: number | null;
  max: number | null;
  step: number;
  precision: number | null;
  size: 'sm' | 'md' | 'lg';
  buttons: boolean;
  disabled: boolean;
  valueChange: (value: number | null) => void;
}

const control = (root: HTMLElement) =>
  root.querySelector('.el-number-input__control') as HTMLInputElement;

const meta: Meta<NumberArgs> = {
  title: 'Components/Number Input',
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: {
    value: 2,
    min: 1,
    max: 20,
    step: 1,
    precision: null,
    size: 'md',
    buttons: true,
    disabled: false,
    valueChange: fn(),
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElNumberInput] },
    template: `<div style="max-width: 12rem">
      <el-number-input ariaLabel="Seats" [value]="value" [min]="min" [max]="max"
        [step]="step" [precision]="precision" [size]="size" [buttons]="buttons"
        [disabled]="disabled" (valueChange)="valueChange($event)" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<NumberArgs>;

/** Arrow keys step by one, Page Up and Page Down by ten, Home and End go to the limits. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const spin = canvas.getByRole('spinbutton', { name: 'Seats' });
    await expect(spin).toHaveAttribute('aria-valuenow', '2');
    await expect(spin).toHaveAttribute('aria-valuemin', '1');
    await expect(spin).toHaveAttribute('aria-valuemax', '20');
    await expect(spin).toHaveValue('2');

    await userEvent.click(spin);
    await userEvent.keyboard('{ArrowUp}');
    await expect(args.valueChange).toHaveBeenLastCalledWith(3);
    await userEvent.keyboard('{PageUp}');
    await expect(args.valueChange).toHaveBeenLastCalledWith(13);
    await userEvent.keyboard('{PageUp}');
    await expect(args.valueChange).toHaveBeenLastCalledWith(20);
    await userEvent.keyboard('{Home}');
    await expect(args.valueChange).toHaveBeenLastCalledWith(1);
    await userEvent.keyboard('{ArrowDown}');
    await expect(spin).toHaveAttribute('aria-valuenow', '1');
    await userEvent.keyboard('{End}');
    await expect(args.valueChange).toHaveBeenLastCalledWith(20);
    await expect(spin).toHaveValue('20');
  },
};

/** Typed text is checked when the field loses focus: kept inside the limits, empty is null. */
export const Typing: Story = {
  name: 'Typing, limits and empty',
  play: async ({ args, canvas }) => {
    const spin = canvas.getByRole('spinbutton', { name: 'Seats' });
    await userEvent.clear(spin);
    await expect(args.valueChange).toHaveBeenLastCalledWith(null);
    await expect(spin).not.toHaveAttribute('aria-valuenow');

    await userEvent.type(spin, '45');
    await expect(args.valueChange).toHaveBeenLastCalledWith(45);
    await userEvent.tab();
    await expect(args.valueChange).toHaveBeenLastCalledWith(20);
    await expect(spin).toHaveValue('20');

    // Text that is not a number goes back to the last number.
    await userEvent.clear(spin);
    await userEvent.type(spin, '7abc');
    await userEvent.tab();
    await expect(spin).toHaveValue('7');

    await userEvent.clear(spin);
    await userEvent.tab();
    await expect(args.valueChange).toHaveBeenLastCalledWith(null);
    await expect(spin).toHaveValue('');
  },
};

/** The buttons step too; they are not tab stops and turn off at the limits. */
export const Buttons: Story = {
  args: { value: 19 },
  play: async ({ args, canvas }) => {
    const plus = canvas.getByRole('button', { name: 'Increase' });
    const minus = canvas.getByRole('button', { name: 'Decrease' });
    await expect(plus).toHaveAttribute('tabindex', '-1');
    await userEvent.click(plus);
    await expect(args.valueChange).toHaveBeenLastCalledWith(20);
    await expect(plus).toBeDisabled();
    await userEvent.click(minus);
    await expect(args.valueChange).toHaveBeenLastCalledWith(19);
  },
};

/** German uses a comma for decimals and a dot for thousands. */
export const Locale: Story = {
  name: 'German locale and a currency',
  render: () => ({
    props: { price: 1299.5, euro: { style: 'currency', currency: 'EUR' } },
    moduleMetadata: { imports: [ElNumberInput] },
    template: `<div style="max-width: 14rem">
      <el-number-input ariaLabel="Preis" locale="de-DE" [precision]="2" [step]="0.5"
        [min]="0" [formatOptions]="euro" [(value)]="price" />
      <output data-testid="price">{{ price }}</output>
    </div>`,
  }),
  play: async ({ canvas }) => {
    const spin = canvas.getByRole('spinbutton', { name: 'Preis' });
    await expect(spin).toHaveValue('1.299,50\u00A0€');
    await expect(spin).toHaveAttribute('aria-valuetext', '1.299,50\u00A0€');

    // While focused the text is plain, with the locale's decimal sign.
    await userEvent.click(spin);
    await expect(spin).toHaveValue('1299,5');
    await userEvent.clear(spin);
    await userEvent.type(spin, '2,125');
    await userEvent.tab();
    await expect(canvas.getByTestId('price')).toHaveTextContent('2.13');
    await expect(spin).toHaveValue('2,13\u00A0€');
  },
};

/** Scrolling the page over the field never changes the number. */
export const Wheel: Story = {
  name: 'Mouse wheel',
  play: async ({ args, canvas }) => {
    const spin = canvas.getByRole('spinbutton', { name: 'Seats' });
    await userEvent.click(spin);
    spin.dispatchEvent(
      new WheelEvent('wheel', {
        deltaY: -100,
        bubbles: true,
        cancelable: true,
      }),
    );
    await expect(spin).toHaveValue('2');
    await expect(args.valueChange).not.toHaveBeenCalled();
  },
};

export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElNumberInput] },
    template: `<div style="display: grid; gap: 0.75rem; max-width: 12rem">
      <el-number-input size="sm" ariaLabel="Small" [value]="1" />
      <el-number-input ariaLabel="Medium" [value]="2" />
      <el-number-input size="lg" ariaLabel="Large" [value]="3" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const fields = Array.from(
      canvasElement.querySelectorAll('.el-number-input__field'),
    ).map((f) => f.getBoundingClientRect().height);
    await expect(fields).toEqual([32, 40, 48]);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('spinbutton', { name: 'Seats' }),
    ).toBeDisabled();
    await expect(
      canvas.getByRole('button', { name: 'Increase' }),
    ).toBeDisabled();
  },
};

@Component({
  selector: 'el-number-signal-form-story',
  imports: [ElNumberInput, ElField, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form
    (submit)="$event.preventDefault(); order().markAsTouched()"
    style="display: grid; gap: 0.75rem; max-width: 16rem"
  >
    <el-field label="Licences" description="Between 1 and 50.">
      <el-number-input [formField]="order.licences" />
    </el-field>
    <button type="submit">Order</button>
    <output data-testid="model">{{ model().licences ?? 'null' }}</output>
  </form>`,
})
class SignalFormStory {
  readonly model = signal<{ licences: number | null }>({ licences: 5 });
  readonly order = form(this.model, (path) => {
    required(path.licences);
    min(path.licences, 1);
    max(path.licences, 50);
  });
}

/** With signal forms: `min` and `max` from the schema reach the field, errors show in `el-field`. */
export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-number-signal-form-story />`,
  }),
  play: async ({ canvas }) => {
    const spin = canvas.getByRole('spinbutton', { name: 'Licences' });
    await expect(spin).toHaveAttribute('aria-valuemax', '50');
    await userEvent.click(spin);
    await userEvent.keyboard('{ArrowUp}');
    await expect(canvas.getByTestId('model')).toHaveTextContent('6');

    await userEvent.clear(spin);
    await userEvent.tab();
    await expect(canvas.getByTestId('model')).toHaveTextContent('null');
    await waitFor(() => expect(spin).toHaveAttribute('aria-invalid', 'true'));
    await expect(canvas.getByText('Fill in this field.')).toBeVisible();
  },
};

@Component({
  selector: 'el-number-reactive-form-story',
  imports: [ElNumberInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div style="display: grid; gap: 0.75rem; max-width: 12rem">
    <el-number-input ariaLabel="Quantity" [formControl]="quantity" [min]="0" />
    <button type="button" (click)="quantity.setValue(12)">Set 12</button>
    <output data-testid="value">{{ quantity.value ?? 'null' }}</output>
  </div>`,
})
class ReactiveFormStory {
  readonly quantity = new FormControl<number | null>(3);
}

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-number-reactive-form-story />`,
  }),
  play: async ({ canvas }) => {
    const spin = canvas.getByRole('spinbutton', { name: 'Quantity' });
    await expect(spin).toHaveValue('3');
    await userEvent.click(canvas.getByRole('button', { name: 'Set 12' }));
    await expect(spin).toHaveValue('12');
    await userEvent.click(spin);
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByTestId('value')).toHaveTextContent('11');
  },
};

export const Narrow: Story = {
  name: 'At 320 px, right to left',
  render: () => ({
    moduleMetadata: { imports: [ElNumberInput] },
    template: `<div dir="rtl" style="width: 288px">
      <el-number-input ariaLabel="الكمية" locale="ar-EG" [value]="1250" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const spin = canvas.getByRole('spinbutton', { name: 'الكمية' });
    // Arabic digits are shown and read back.
    await expect(spin).toHaveValue('١٬٢٥٠');
    const plus = canvas.getByRole('button', { name: 'Increase' });
    // The buttons sit on the left in RTL.
    await expect(plus.getBoundingClientRect().right).toBeLessThan(
      spin.getBoundingClientRect().left + 1,
    );
    await expect(control(canvasElement).scrollWidth).toBeLessThanOrEqual(288);
  },
};

@Component({
  selector: 'el-number-template-form-story',
  imports: [ElNumberInput, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form #f="ngForm" style="display: grid; gap: 0.75rem; max-width: 12rem">
    <el-number-input name="seats" ariaLabel="Seats" [(ngModel)]="seats" required [disabled]="locked()" />
    <button type="button" (click)="locked.set(!locked())">Lock</button>
    <output data-testid="model">{{ seats ?? 'null' }}|{{ f.valid }}</output>
  </form>`,
})
class TemplateFormStory {
  seats: number | null = 4;
  readonly locked = signal(false);
}

/** With `ngModel`: the value goes both ways, `required` and `disabled` come from the form. */
export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-number-template-form-story />`,
  }),
  play: async ({ canvas, step }) => {
    const spin = canvas.getByRole('spinbutton', { name: 'Seats' });
    const model = canvas.getByTestId('model');

    await step('ngModel writes the value and reads changes back', async () => {
      await waitFor(() => expect(spin).toHaveValue('4'));
      await userEvent.click(spin);
      await userEvent.keyboard('{ArrowUp}');
      await waitFor(() => expect(model).toHaveTextContent('5|true'));
    });

    await step('The required error shows after leaving it empty', async () => {
      await userEvent.clear(spin);
      await userEvent.tab();
      await waitFor(() => expect(model).toHaveTextContent('null|false'));
      await waitFor(() => expect(spin).toHaveAttribute('aria-invalid', 'true'));
    });

    await step('Disabled reaches the native control', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(spin).toBeDisabled());
    });
  },
};
