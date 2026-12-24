import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { form, FormField, minLength, required } from '@angular/forms/signals';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { ElField } from '../field/field';
import { ElOtpInput } from './otp-input';

interface OtpArgs {
  length: number;
  characters: 'digits' | 'alphanumeric';
  separatorAfter: number;
  disabled: boolean;
  error: boolean;
  valueChange: (value: string) => void;
  completed: (value: string) => void;
}

const control = (root: HTMLElement) =>
  root.querySelector('.el-otp-input__control') as HTMLInputElement;
const boxText = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('.el-otp-input__box')).map(
    (b) => b.textContent?.trim() ?? '',
  );

const meta: Meta<OtpArgs> = {
  title: 'Components/One-time Code',
  argTypes: {
    characters: { control: 'select', options: ['digits', 'alphanumeric'] },
  },
  args: {
    length: 6,
    characters: 'digits',
    separatorAfter: 0,
    disabled: false,
    error: false,
    valueChange: fn(),
    completed: fn(),
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElOtpInput] },
    template: `<el-otp-input [length]="length" [characters]="characters"
      [separatorAfter]="separatorAfter" [disabled]="disabled" [error]="error"
      (valueChange)="valueChange($event)" (completed)="completed($event)" />`,
  }),
};

export default meta;
type Story = StoryObj<OtpArgs>;

/** Screen readers get one field; the boxes are hidden from them. */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const input = canvas.getByRole('textbox', { name: 'Verification code' });
    await expect(canvas.getAllByRole('textbox')).toHaveLength(1);
    await expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    await expect(input).toHaveAttribute('inputmode', 'numeric');
    // No maxlength: it would cut a pasted "731-024" before it is cleaned.
    await expect(input).not.toHaveAttribute('maxlength');
    await expect(
      canvasElement.querySelector('.el-otp-input__boxes'),
    ).toHaveAttribute('aria-hidden', 'true');

    await userEvent.click(input);
    await userEvent.keyboard('48a2');
    // Letters are dropped when the code is digits only.
    await expect(args.valueChange).toHaveBeenLastCalledWith('482');
    await expect(boxText(canvasElement)).toEqual(['4', '8', '2', '', '', '']);
    await expect(
      canvasElement.querySelectorAll('.el-otp-input__box')[3],
    ).toHaveClass('el-otp-input__box--active');

    await userEvent.keyboard('{Backspace}');
    await expect(args.valueChange).toHaveBeenLastCalledWith('48');

    await userEvent.keyboard('2913');
    await expect(args.completed).toHaveBeenCalledWith('482913');
    await expect(args.completed).toHaveBeenCalledTimes(1);
    // More typing does not go past the length.
    await userEvent.keyboard('7');
    await expect(input).toHaveValue('482913');
  },
};

/** Pasting the whole code fills every box, whatever spaces or dashes it has. */
export const Paste: Story = {
  args: { separatorAfter: 3 },
  play: async ({ args, canvas, canvasElement }) => {
    const input = canvas.getByRole('textbox', { name: 'Verification code' });
    await userEvent.click(input);
    await userEvent.paste('Your code: 731-024');
    await expect(input).toHaveValue('731024');
    await expect(boxText(canvasElement)).toEqual([
      '7',
      '3',
      '1',
      '0',
      '2',
      '4',
    ]);
    await expect(args.completed).toHaveBeenCalledWith('731024');
    await expect(
      canvasElement.querySelectorAll('.el-otp-input__separator'),
    ).toHaveLength(1);
  },
};

/** Codes with letters are shown in capitals. */
export const Letters: Story = {
  args: { characters: 'alphanumeric', length: 8, separatorAfter: 4 },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Verification code' });
    await expect(input).toHaveAttribute('inputmode', 'text');
    await userEvent.click(input);
    await userEvent.keyboard('k7pq-x2m9');
    await expect(args.completed).toHaveBeenCalledWith('K7PQX2M9');
  },
};

export const Error: Story = {
  name: 'Wrong code',
  args: { error: true },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Verification code' }),
    ).toHaveAttribute('aria-invalid', 'true');
    await expect(canvasElement.querySelector('el-otp-input')).toHaveClass(
      'el-otp-input--error',
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Verification code' }),
    ).toBeDisabled();
  },
};

@Component({
  selector: 'el-otp-signal-form-story',
  imports: [ElOtpInput, ElField, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form
    novalidate
    (submit)="$event.preventDefault(); check().markAsTouched()"
    style="display: grid; gap: 0.75rem; justify-items: start"
  >
    <el-field label="Code from your authenticator app">
      <el-otp-input
        [formField]="check.code"
        (completed)="verified.set($event)"
      />
    </el-field>
    <button type="submit">Verify</button>
    <output data-testid="verified">{{ verified() }}</output>
  </form>`,
})
class SignalFormStory {
  readonly model = signal({ code: '' });
  readonly check = form(this.model, (path) => {
    required(path.code, { message: 'Enter the 6-digit code.' });
    minLength(path.code, 6, { message: 'Enter all 6 digits.' });
  });
  readonly verified = signal('');
}

/** With signal forms, the field label names the input and errors show under it. */
export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-otp-signal-form-story />`,
  }),
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', {
      name: 'Code from your authenticator app',
    });
    await userEvent.click(canvas.getByRole('button', { name: 'Verify' }));
    await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
    await expect(canvas.getByText('Enter the 6-digit code.')).toBeVisible();
    await userEvent.type(input, '123');
    await expect(await canvas.findByText('Enter all 6 digits.')).toBeVisible();
    await userEvent.type(input, '456');
    await expect(canvas.getByTestId('verified')).toHaveTextContent('123456');
    await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid'));
  },
};

export const Narrow: Story = {
  name: 'At 320 px, right to left',
  render: () => ({
    moduleMetadata: { imports: [ElOtpInput] },
    template: `<div dir="rtl" style="width: 288px">
      <el-otp-input ariaLabel="رمز التحقق" [separatorAfter]="3" [value]="'12'" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('el-otp-input') as HTMLElement;
    await expect(host.getBoundingClientRect().width).toBeLessThanOrEqual(288);
    const boxes = canvasElement.querySelectorAll('.el-otp-input__box');
    // Codes read left to right in every language.
    await expect(boxes[0].getBoundingClientRect().left).toBeLessThan(
      boxes[1].getBoundingClientRect().left,
    );
    await expect(control(canvasElement)).toHaveValue('12');
  },
};

@Component({
  selector: 'el-otp-reactive-form-story',
  imports: [ElOtpInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div style="display: grid; gap: 0.75rem; justify-items: start">
    <el-otp-input ariaLabel="Code from your text message" [formControl]="code" />
    <button type="button" (click)="code.markAsTouched()">Verify</button>
    <button type="button" (click)="code.setValue('424242')">Paste 424242</button>
    <button type="button" (click)="code.reset()">Reset</button>
    <button type="button" (click)="code.disable()">Lock</button>
    <output data-testid="value">{{ code.value }}</output>
  </div>`,
})
class ReactiveFormStory {
  readonly code = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(6)],
  });
}

/** With a reactive `FormControl`: value both ways, errors once touched, reset and disable. */
export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-otp-reactive-form-story />`,
  }),
  play: async ({ canvas, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Code from your text message' });

    await step('Typing reaches the control and setValue reaches the input', async () => {
      await userEvent.type(input, '12');
      await waitFor(() => expect(canvas.getByTestId('value')).toHaveTextContent('12'));
      await userEvent.click(canvas.getByRole('button', { name: 'Paste 424242' }));
      await waitFor(() => expect(input).toHaveValue('424242'));
    });

    await step('The error shows once touched and reset clears it', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Verify' }));
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid'));
    });

    await step('disable() disables the input', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(input).toBeDisabled());
    });
  },
};

@Component({
  selector: 'el-otp-template-form-story',
  imports: [ElOtpInput, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form #f="ngForm" style="display: grid; gap: 0.75rem; justify-items: start">
    <el-otp-input name="code" ariaLabel="Recovery code" [(ngModel)]="code" required [disabled]="locked()" />
    <button type="button" (click)="locked.set(!locked())">Lock</button>
    <output data-testid="model">{{ code }}|{{ f.valid }}</output>
  </form>`,
})
class TemplateFormStory {
  code = '';
  readonly locked = signal(false);
}

/** With `ngModel`: the value goes both ways, `required` and `disabled` come from the form. */
export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-otp-template-form-story />`,
  }),
  play: async ({ canvas, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Recovery code' });
    const model = canvas.getByTestId('model');

    await step('The required error shows after leaving it empty', async () => {
      await userEvent.click(input);
      await userEvent.tab();
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
      await expect(model).toHaveTextContent('|false');
    });

    await step('Typing reaches the model', async () => {
      await userEvent.type(input, '908172');
      await waitFor(() => expect(model).toHaveTextContent('908172|true'));
      await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid'));
    });

    await step('Disabled reaches the native control', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(input).toBeDisabled());
    });
  },
};
