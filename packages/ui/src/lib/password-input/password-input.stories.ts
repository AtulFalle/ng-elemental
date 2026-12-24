import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
import { ElPasswordInput } from './password-input';

interface PasswordArgs {
  autocomplete: 'current-password' | 'new-password';
  toggle: boolean;
  capsLockHint: boolean;
  strength: number | null;
  size: 'sm' | 'md' | 'lg';
  disabled: boolean;
  valueChange: (value: string) => void;
}

const field = (root: HTMLElement) =>
  root.querySelector('.el-password-input__control') as HTMLInputElement;

const meta: Meta<PasswordArgs> = {
  title: 'Components/Password Input',
  argTypes: {
    autocomplete: {
      control: 'select',
      options: ['current-password', 'new-password'],
    },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    strength: { control: { type: 'number', min: 0, max: 4 } },
  },
  args: {
    autocomplete: 'current-password',
    toggle: true,
    capsLockHint: false,
    strength: null,
    size: 'md',
    disabled: false,
    valueChange: fn(),
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElPasswordInput] },
    template: `<div style="max-width: 20rem">
      <el-password-input ariaLabel="Password" [autocomplete]="autocomplete"
        [toggle]="toggle" [capsLockHint]="capsLockHint" [strength]="strength"
        [size]="size" [disabled]="disabled" (valueChange)="valueChange($event)" />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<PasswordArgs>;

/** The button shows the text, says so with aria-pressed, and keeps the caret. */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const input = field(canvasElement);
    await expect(input).toHaveAttribute('type', 'password');
    await expect(input).toHaveAttribute('autocomplete', 'current-password');
    await expect(input).toHaveAttribute('name', 'password');

    await userEvent.type(input, 'tulip-harbour-42');
    await expect(args.valueChange).toHaveBeenLastCalledWith('tulip-harbour-42');
    input.setSelectionRange(5, 5);

    const toggle = canvas.getByRole('button', { name: 'Show password' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(input).toHaveAttribute('type', 'text');
    // Same element, same caret, focus still in the field.
    await expect(field(canvasElement)).toBe(input);
    await expect(input).toHaveFocus();
    await expect(input.selectionStart).toBe(5);
    await expect(input).toHaveValue('tulip-harbour-42');

    await userEvent.click(toggle);
    await expect(input).toHaveAttribute('type', 'password');
  },
};

/** The toggle is a tab stop after the field and works with Space and Enter. */
export const Keyboard: Story = {
  play: async ({ canvas, canvasElement }) => {
    const input = field(canvasElement);
    await userEvent.click(input);
    await userEvent.tab();
    const toggle = canvas.getByRole('button', { name: 'Show password' });
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  },
};

/** With `capsLockHint`, the field says when Caps Lock is on. */
export const CapsLock: Story = {
  name: 'Caps Lock hint',
  args: { capsLockHint: true },
  play: async ({ canvas, canvasElement }) => {
    const input = field(canvasElement);
    await userEvent.click(input);
    input.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'A',
        modifierCapsLock: true,
        bubbles: true,
      }),
    );
    const hint = await canvas.findByText('Caps Lock is on');
    await expect(input.getAttribute('aria-describedby')).toContain(hint.id);
    input.dispatchEvent(
      new KeyboardEvent('keyup', { key: 'CapsLock', bubbles: true }),
    );
    await waitFor(() =>
      expect(canvas.queryByText('Caps Lock is on')).toBeNull(),
    );
  },
};

@Component({
  selector: 'el-password-strength-story',
  imports: [ElPasswordInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div style="max-width: 20rem">
    <el-password-input
      ariaLabel="New password"
      autocomplete="new-password"
      [strength]="score()"
      [(value)]="password"
    />
  </div>`,
})
class StrengthStory {
  readonly password = signal('');
  /** A stand-in for a real check such as zxcvbn on your side: length and variety. */
  readonly score = computed(() => {
    const p = this.password();
    if (!p) {
      return null;
    }
    const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter((r) =>
      r.test(p),
    ).length;
    return Math.min(4, Math.floor(p.length / 4) + kinds - 2);
  });
}

/** The app scores the password; the meter shows the score and says it in words. */
export const Strength: Story = {
  name: 'Strength from the app',
  render: () => ({
    moduleMetadata: { imports: [StrengthStory] },
    template: `<el-password-strength-story />`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const input = field(canvasElement);
    await expect(input).toHaveAttribute('autocomplete', 'new-password');
    await expect(canvas.queryByText(/^Strength/)).toBeNull();

    await userEvent.type(input, 'abc');
    const label = await canvas.findByText('Strength: Very weak');
    await expect(input.getAttribute('aria-describedby')).toContain(label.id);
    await expect(
      canvasElement.querySelectorAll('.el-password-input__segment--on'),
    ).toHaveLength(1);

    await userEvent.type(input, 'DEF-1234-ghij');
    await expect(await canvas.findByText('Strength: Strong')).toBeVisible();
    await expect(
      canvasElement.querySelectorAll('.el-password-input__segment--on'),
    ).toHaveLength(4);
  },
};

export const WithoutToggle: Story = {
  name: 'Without the toggle',
  args: { toggle: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, canvasElement }) => {
    await expect(field(canvasElement)).toBeDisabled();
    await expect(
      canvas.getByRole('button', { name: 'Show password' }),
    ).toBeDisabled();
  },
};

@Component({
  selector: 'el-password-signal-form-story',
  imports: [ElPasswordInput, ElField, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form
    novalidate
    (submit)="$event.preventDefault(); account().markAsTouched()"
    style="display: grid; gap: 0.75rem; max-width: 20rem"
  >
    <el-field label="New password" description="At least 12 characters.">
      <el-password-input
        autocomplete="new-password"
        [formField]="account.password"
      />
    </el-field>
    <button type="submit">Create account</button>
    <output data-testid="model">{{ model().password.length }}</output>
  </form>`,
})
class SignalFormStory {
  readonly model = signal({ password: '' });
  readonly account = form(this.model, (path) => {
    required(path.password);
    minLength(path.password, 12);
  });
}

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-password-signal-form-story />`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Create account' }),
    );
    const input = field(canvasElement);
    await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
    await expect(canvas.getByText('Fill in this field.')).toBeVisible();
    // The label of el-field names the input.
    await expect(input).toHaveAccessibleName('New password');

    await userEvent.type(input, 'short');
    await expect(
      await canvas.findByText('Use at least 12 characters.'),
    ).toBeVisible();
    await userEvent.type(input, '-but-long-now');
    await expect(canvas.getByTestId('model')).toHaveTextContent('18');
    await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid'));
  },
};

@Component({
  selector: 'el-password-reactive-form-story',
  imports: [ElPasswordInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div style="display: grid; gap: 0.75rem; max-width: 20rem">
    <el-password-input ariaLabel="Password" [formControl]="password" />
    <button type="button" (click)="password.reset()">Clear</button>
    <output data-testid="valid">{{ password.valid }}</output>
  </div>`,
})
class ReactiveFormStory {
  readonly password = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
}

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-password-reactive-form-story />`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const input = field(canvasElement);
    await userEvent.type(input, 'hunter2');
    await expect(canvas.getByTestId('valid')).toHaveTextContent('true');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(input).toHaveValue('');
    await expect(canvas.getByTestId('valid')).toHaveTextContent('false');
  },
};

export const Narrow: Story = {
  name: 'At 320 px, right to left',
  args: { strength: 2 },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElPasswordInput] },
    template: `<div dir="rtl" style="width: 288px">
      <el-password-input ariaLabel="كلمة المرور" toggleLabel="إظهار كلمة المرور"
        [strength]="strength" />
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const toggle = canvas.getByRole('button', { name: 'إظهار كلمة المرور' });
    const input = field(canvasElement);
    // The toggle sits on the left in RTL.
    await expect(toggle.getBoundingClientRect().right).toBeLessThanOrEqual(
      input.getBoundingClientRect().left + 1,
    );
    await expect(canvas.getByText('Strength: Fair')).toBeVisible();
  },
};

@Component({
  selector: 'el-password-template-form-story',
  imports: [ElPasswordInput, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<form #f="ngForm" style="display: grid; gap: 0.75rem; max-width: 20rem">
    <el-password-input
      name="password"
      ariaLabel="Current password"
      autocomplete="current-password"
      [(ngModel)]="password"
      required
      [disabled]="locked()"
    />
    <button type="button" (click)="locked.set(!locked())">Lock</button>
    <output data-testid="model">{{ password.length }}|{{ f.valid }}</output>
  </form>`,
})
class TemplateFormStory {
  password = 'correct horse';
  readonly locked = signal(false);
}

/** With `ngModel`: the value goes both ways, `required` and `disabled` come from the form. */
export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-password-template-form-story />`,
  }),
  play: async ({ canvas, canvasElement, step }) => {
    const input = field(canvasElement);
    const model = canvas.getByTestId('model');

    await step('ngModel writes the value and reads typing back', async () => {
      await waitFor(() => expect(input).toHaveValue('correct horse'));
      await userEvent.type(input, '!');
      await waitFor(() => expect(model).toHaveTextContent('14|true'));
    });

    await step('The required error shows after leaving it empty', async () => {
      await userEvent.clear(input);
      await userEvent.tab();
      await waitFor(() => expect(model).toHaveTextContent('0|false'));
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
    });

    await step('Disabled reaches the native control', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(input).toBeDisabled());
    });
  },
};
