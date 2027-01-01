import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElField } from '../field/field';
import { provideElMotion } from '../motion/motion';
import { ElDateTimePicker } from './date-time-picker';
import { ElTimePicker } from './time-picker';

const formStyle =
  'display: grid; gap: 0.75rem; max-width: 20rem; min-height: 26rem; align-content: start';

@Component({
  selector: 'el-time-picker-signal-form-story',
  imports: [ElTimePicker, ElField, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate (submit)="$event.preventDefault(); send()" [style]="style">
      <el-field label="Opening time">
        <el-time-picker [formField]="shift.opens" hourCycle="24" />
      </el-field>
      <ul data-testid="errors">
        @for (error of shift.opens().errors(); track error.kind) {
          <li>{{ error.kind }}: {{ error.message }}</li>
        }
      </ul>
      <button type="submit">Save</button>
      <output data-testid="model">{{ model().opens ?? 'none' }}</output>
    </form>
  `,
})
class SignalFormStory {
  readonly style = formStyle;
  readonly model = signal<{ opens: string | null }>({ opens: null });
  readonly shift = form(this.model, (path) => {
    required(path.opens, { message: 'Enter an opening time.' });
  });

  send(): void {
    this.shift().markAsTouched();
    this.shift().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

@Component({
  selector: 'el-time-picker-reactive-form-story',
  imports: [ElTimePicker, ElDateTimePicker, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate [formGroup]="booking" [style]="style">
      <el-time-picker formControlName="pickup" ariaLabel="Pickup" hourCycle="24" />
      <el-date-time-picker formControlName="delivery" ariaLabel="Delivery" hourCycle="24" locale="en-GB" />
      <button type="button" (click)="booking.reset()">Reset</button>
      <button type="button" (click)="booking.disable()">Lock</button>
      <output data-testid="model"
        >{{ booking.controls.pickup.value ?? 'none' }}|{{ booking.controls.pickup.valid }}|{{
          booking.controls.delivery.value ? 'date' : 'none'
        }}</output
      >
    </form>
  `,
})
class ReactiveFormStory {
  readonly style = formStyle;
  readonly booking = new FormGroup({
    pickup: new FormControl<string | null>('10:00', Validators.required),
    delivery: new FormControl<Date | null>(new Date(2027, 0, 12, 14, 30)),
  });
}

@Component({
  selector: 'el-time-picker-template-form-story',
  imports: [ElTimePicker, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate #f="ngForm" [style]="style">
      <el-time-picker name="alarm" [(ngModel)]="alarm" required ariaLabel="Alarm" hourCycle="12" />
      <output data-testid="model">{{ alarm ?? 'none' }}|{{ f.valid }}</output>
    </form>
  `,
})
class TemplateFormStory {
  readonly style = formStyle;
  alarm: string | null = '07:15';
}

const meta: Meta = {
  title: 'Components/Time Picker/Forms',
  decorators: [applicationConfig({ providers: [provideElMotion()] })],
};

export default meta;
type Story = StoryObj;

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-time-picker-signal-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const field = canvas.getByRole('combobox', { name: /Opening time/ });
    const model = canvas.getByTestId('model');
    const errors = canvas.getByTestId('errors');

    await step('Saving empty shows the required message and focuses the field', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
      await waitFor(() => expect(field).toHaveFocus());
      await expect(field).toHaveAttribute('aria-invalid', 'true');
      await expect(field).toHaveAccessibleDescription('Enter an opening time.');
    });

    await step('Text that is not a time is a parse error for the form, not a value', async () => {
      await userEvent.type(field, '25:00');
      await userEvent.tab();
      await waitFor(() => expect(errors).toHaveTextContent('parse'));
      await expect(field).toHaveAccessibleDescription('25:00 is not a time. Use HH:mm.');
      await expect(model).toHaveTextContent('none');
    });

    await step('A time in range writes the model and clears the errors', async () => {
      await userEvent.clear(field);
      await userEvent.type(field, '0730');
      await userEvent.tab();
      await waitFor(() => expect(model).toHaveTextContent('07:30'));
      await expect(errors).toBeEmptyDOMElement();
      await expect(field).not.toHaveAttribute('aria-invalid');
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-time-picker-reactive-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const field = canvas.getByRole('combobox', { name: 'Pickup' });
    const model = canvas.getByTestId('model');

    await step('The control value shows, and typing writes it back', async () => {
      await expect(field).toHaveValue('10:00');
      await expect(
        canvas.getByRole('button', { name: /^Delivery, 12 Jan 2027, 14:30/ }),
      ).toBeVisible();
      await userEvent.clear(field);
      await userEvent.type(field, '11:15');
      await userEvent.tab();
      await expect(model).toHaveTextContent('11:15|true|date');
    });

    await step('Reset clears both, and disable reaches both', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await expect(field).toHaveValue('');
      await expect(model).toHaveTextContent('none|false|none');
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await expect(field).toBeDisabled();
      await expect(canvas.getByRole('button', { name: /^Delivery/ })).toBeDisabled();
    });
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-time-picker-template-form-story />`,
  }),
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Alarm' });
    const model = canvas.getByTestId('model');
    await waitFor(() => expect(field).toHaveValue('07:15 AM'));
    await userEvent.click(field);
    field.focus();
    (field as HTMLInputElement).setSelectionRange(0, 0);
    await userEvent.keyboard('{ArrowUp}');
    await expect(model).toHaveTextContent('08:15|true');
  },
};
