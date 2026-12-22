import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import {
  ChangeDetectionStrategy,
  Component,
  signal,
  viewChild,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  NgForm,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { disabled, form, FormField, required } from '@angular/forms/signals';
import { ElTextarea } from '../textarea/textarea';
import { ElInput } from './input';

interface Ticket {
  email: string;
  details: string;
}

@Component({
  selector: 'el-signal-form-story',
  imports: [ElInput, ElTextarea, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      (submit)="$event.preventDefault(); send()"
      style="display: grid; gap: 0.75rem; max-width: 24rem"
    >
      <el-input [formField]="ticket.email" ariaLabel="Email" type="email" />
      <el-textarea [formField]="ticket.details" ariaLabel="Details" />
      <label
        ><input type="checkbox" (change)="locked.set(!locked())" /> Lock</label
      >
      <button type="submit">Send</button>
      <output data-testid="model"
        >{{ model().email }}|{{ model().details }}</output
      >
    </form>
  `,
})
class SignalFormStory {
  readonly locked = signal(false);
  readonly model = signal<Ticket>({ email: '', details: '' });
  readonly ticket = form(this.model, (path) => {
    required(path.email, { message: 'Enter your email' });
    required(path.details);
    disabled(path.details, () => this.locked());
  });

  send(): void {
    this.ticket().markAsTouched();
    this.ticket().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

@Component({
  selector: 'el-reactive-form-story',
  imports: [ElInput, ElTextarea, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      [formGroup]="ticket"
      (ngSubmit)="send()"
      style="display: grid; gap: 0.75rem; max-width: 24rem"
    >
      <el-input formControlName="email" ariaLabel="Email" type="email" #email />
      <el-textarea formControlName="details" ariaLabel="Details" #details />
      <button type="submit">Send</button>
      <button type="button" (click)="ticket.reset()">Reset</button>
      <button type="button" (click)="ticket.disable()">Lock</button>
    </form>
  `,
})
class ReactiveFormStory {
  readonly ticket = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    details: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });
  private readonly email = viewChild.required<ElInput>('email');
  private readonly details = viewChild.required<ElTextarea>('details');

  send(): void {
    this.ticket.markAllAsTouched();
    if (this.ticket.controls.email.invalid) {
      this.email().focus();
    } else if (this.ticket.controls.details.invalid) {
      this.details().focus();
    }
  }
}

@Component({
  selector: 'el-template-form-story',
  imports: [ElInput, ElTextarea, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form #f="ngForm" style="display: grid; gap: 0.75rem; max-width: 24rem">
      <el-input name="email" [(ngModel)]="email" required ariaLabel="Email" />
      <el-textarea
        name="details"
        [(ngModel)]="details"
        [disabled]="locked()"
        ariaLabel="Details"
      />
      <output data-testid="model">{{ email }}|{{ f.valid }}</output>
    </form>
  `,
})
class TemplateFormStory {
  email = '';
  details = 'Printer on floor 3 is jammed';
  readonly locked = signal(true);
  readonly ngForm = viewChild.required(NgForm);
}

const meta: Meta = {
  title: 'Components/Input/Forms',
};

export default meta;
type Story = StoryObj;

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-signal-form-story />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const email = canvas.getByRole('textbox', { name: 'Email' });
    const details = canvas.getByRole('textbox', { name: 'Details' });
    const model = canvas.getByTestId('model');

    await step(
      'Typing writes to the form model; required reaches the native control',
      async () => {
        await expect(email).toBeRequired();
        await userEvent.type(email, 'ana@example.com');
        await expect(model).toHaveTextContent('ana@example.com|');
        await expect(email).not.toHaveAttribute('aria-invalid');
      },
    );

    await step('The error shows once the invalid control is left', async () => {
      await userEvent.click(details);
      await expect(details).not.toHaveAttribute('aria-invalid');
      await userEvent.tab();
      await expect(details).toHaveAttribute('aria-invalid', 'true');
      await expect(canvasElement.querySelector('el-textarea')).toHaveClass(
        'el-textarea--error',
      );
    });

    await step('Submit focuses the first invalid control', async () => {
      await userEvent.clear(email);
      await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
      await waitFor(() => expect(email).toHaveFocus());
      await expect(email).toHaveAttribute('aria-invalid', 'true');
    });

    await step('Disabled comes from the form', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Lock' }));
      await expect(details).toBeDisabled();
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-reactive-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const email = canvas.getByRole('textbox', { name: 'Email' });
    const details = canvas.getByRole('textbox', { name: 'Details' });

    await step(
      'Submit marks the controls touched and focuses the first invalid one',
      async () => {
        await userEvent.type(email, 'ana@example.com');
        await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
        await waitFor(() => expect(details).toHaveFocus());
        await expect(details).toHaveAttribute('aria-invalid', 'true');
        await expect(email).not.toHaveAttribute('aria-invalid');
      },
    );

    await step('Reset clears the value and the error state', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() => expect(email).toHaveValue(''));
      await expect(details).not.toHaveAttribute('aria-invalid');
      await expect(email).not.toHaveAttribute('aria-invalid');
    });
  },
};

export const ReactiveFormsDisabled: Story = {
  name: 'Reactive forms, disabled from the form',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-reactive-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    await step('group.disable() disables both native controls', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() =>
        expect(canvas.getByRole('textbox', { name: 'Email' })).toBeDisabled(),
      );
      await expect(
        canvas.getByRole('textbox', { name: 'Details' }),
      ).toBeDisabled();
    });
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-template-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const email = canvas.getByRole('textbox', { name: 'Email' });
    const details = canvas.getByRole('textbox', { name: 'Details' });
    const model = canvas.getByTestId('model');

    await step(
      'ngModel writes the initial value and reads typing back',
      async () => {
        await waitFor(() =>
          expect(details).toHaveValue('Printer on floor 3 is jammed'),
        );
        await expect(model).toHaveTextContent('|false');
        await userEvent.type(email, 'ana@example.com');
        await waitFor(() =>
          expect(model).toHaveTextContent('ana@example.com|true'),
        );
      },
    );

    await step('Disabled reaches the native control', async () => {
      await expect(details).toBeDisabled();
    });

    await step(
      'The required error shows after leaving the control empty',
      async () => {
        await userEvent.clear(email);
        await userEvent.tab();
        await expect(email).toHaveAttribute('aria-invalid', 'true');
      },
    );
  },
};
