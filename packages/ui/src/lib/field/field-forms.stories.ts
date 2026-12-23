import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  email,
  form,
  FormField,
  minLength,
  required,
} from '@angular/forms/signals';
import { ElInput } from '../input/input';
import { ElTextarea } from '../textarea/textarea';
import { ElField } from './field';

interface Signup {
  email: string;
  team: string;
}

@Component({
  selector: 'el-field-signal-story',
  imports: [ElField, ElInput, ElTextarea, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      (submit)="$event.preventDefault(); send()"
      style="display: grid; gap: 1rem; max-width: 24rem"
    >
      <el-field label="Work email" description="We send the invite here.">
        <el-input [formField]="signup.email" type="email" />
      </el-field>
      <el-field label="Team name">
        <el-textarea [formField]="signup.team" [rows]="1" />
      </el-field>
      <button type="submit">Create team</button>
    </form>
  `,
})
class SignalFieldStory {
  readonly model = signal<Signup>({ email: '', team: '' });
  readonly signup = form(this.model, (path) => {
    required(path.email, { message: 'Enter your work email.' });
    email(path.email);
    minLength(path.team, 3);
  });

  send(): void {
    this.signup().markAsTouched();
  }
}

@Component({
  selector: 'el-field-reactive-story',
  imports: [ElField, ElInput, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      [formGroup]="signup"
      style="display: grid; gap: 1rem; max-width: 24rem"
    >
      <el-field label="Work email">
        <el-input formControlName="email" type="email" />
      </el-field>
      <button type="submit">Create team</button>
      <button type="reset" (click)="signup.reset()">Start over</button>
    </form>
  `,
})
class ReactiveFieldStory {
  readonly signup = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });
}

@Component({
  selector: 'el-field-template-story',
  imports: [ElField, ElInput, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate style="display: grid; gap: 1rem; max-width: 24rem">
      <el-field label="Work email">
        <el-input name="email" [(ngModel)]="email" required />
      </el-field>
    </form>
  `,
})
class TemplateFieldStory {
  email = '';
}

const meta: Meta = {
  title: 'Components/Field/Forms',
};

export default meta;
type Story = StoryObj;

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFieldStory] },
    template: `<el-field-signal-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const emailBox = canvas.getByRole('textbox', { name: /Work email/ });
    const team = canvas.getByRole('textbox', { name: /Team name/ });

    await step('Required comes from the form and shows the mark', async () => {
      await expect(emailBox).toBeRequired();
      await expect(
        canvas.getAllByText('*', { selector: '.el-field__required' }),
      ).toHaveLength(1);
    });

    await step('No error before the field was touched', async () => {
      await expect(emailBox).toHaveAccessibleDescription(
        'We send the invite here.',
      );
      await expect(emailBox).not.toHaveAttribute('aria-errormessage');
    });

    await step('Sending shows every error, with the form message', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Create team' }),
      );
      await waitFor(() =>
        expect(emailBox).toHaveAccessibleDescription(
          'We send the invite here. Enter your work email.',
        ),
      );
      await expect(emailBox).toHaveAttribute('aria-invalid', 'true');
      await expect(emailBox.getAttribute('aria-errormessage')).toBeTruthy();
    });

    await step(
      'The message follows the first error the form reports',
      async () => {
        await userEvent.type(emailBox, 'ana@');
        await waitFor(() =>
          expect(emailBox).toHaveAccessibleDescription(
            'We send the invite here. Enter an email address like name@example.com.',
          ),
        );
        await userEvent.type(team, 'Ops');
        await expect(team).not.toHaveAttribute('aria-invalid');
        await userEvent.clear(team);
        await userEvent.type(team, 'Op');
        await waitFor(() =>
          expect(team).toHaveAccessibleDescription(
            'Use at least 3 characters.',
          ),
        );
      },
    );

    await step('A valid value clears the error', async () => {
      await userEvent.type(emailBox, 'example.com');
      await waitFor(() =>
        expect(emailBox).toHaveAccessibleDescription(
          'We send the invite here.',
        ),
      );
      await expect(emailBox).not.toHaveAttribute('aria-invalid');
      await expect(emailBox).not.toHaveAttribute('aria-errormessage');
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFieldStory] },
    template: `<el-field-reactive-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const emailBox = canvas.getByRole('textbox', { name: /Work email/ });

    await step('The error shows once the empty control is left', async () => {
      await userEvent.click(emailBox);
      await expect(emailBox).not.toHaveAttribute('aria-invalid');
      await userEvent.tab();
      await waitFor(() =>
        expect(emailBox).toHaveAttribute('aria-invalid', 'true'),
      );
      await expect(emailBox).toHaveAccessibleDescription(/\S/);
      await expect(emailBox.getAttribute('aria-errormessage')).toBeTruthy();
    });

    await step('Reset hides the error again', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Start over' }));
      await waitFor(() => expect(emailBox).not.toHaveAttribute('aria-invalid'));
      await expect(emailBox).not.toHaveAttribute('aria-errormessage');
    });

    await step(
      'Sending shows the error without touching the control',
      async () => {
        await userEvent.click(
          canvas.getByRole('button', { name: 'Create team' }),
        );
        await waitFor(() =>
          expect(emailBox).toHaveAttribute('aria-invalid', 'true'),
        );
      },
    );
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFieldStory] },
    template: `<el-field-template-story />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const emailBox = canvas.getByRole('textbox', { name: /Work email/ });

    await step('required on ngModel shows the mark', async () => {
      await waitFor(() =>
        expect(
          canvasElement.querySelector('.el-field__required'),
        ).not.toBeNull(),
      );
    });

    await step('The error shows after leaving the control empty', async () => {
      await userEvent.click(emailBox);
      await userEvent.tab();
      await waitFor(() =>
        expect(emailBox).toHaveAttribute('aria-invalid', 'true'),
      );
      await expect(emailBox).toHaveAccessibleDescription(/\S/);
    });

    await step('Typing a value clears it', async () => {
      await userEvent.type(emailBox, 'ana@example.com');
      await waitFor(() => expect(emailBox).not.toHaveAttribute('aria-invalid'));
    });
  },
};
