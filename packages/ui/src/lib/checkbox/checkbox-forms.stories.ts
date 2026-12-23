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
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { disabled, form, FormField, required } from '@angular/forms/signals';
import { ElSlideToggle } from '../slide-toggle/slide-toggle';
import { ElCheckbox } from './checkbox';

interface Signup {
  terms: boolean;
  digest: boolean;
}

@Component({
  selector: 'el-checkbox-signal-form-story',
  imports: [ElCheckbox, ElSlideToggle, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      (submit)="$event.preventDefault(); send()"
      style="display: grid; gap: 0.75rem; max-width: 24rem"
    >
      <el-checkbox [formField]="signup.terms">Accept the terms</el-checkbox>
      <el-slide-toggle [formField]="signup.digest"
        >Weekly digest</el-slide-toggle
      >
      <label
        ><input type="checkbox" (change)="locked.set(!locked())" /> Lock</label
      >
      <button type="submit">Send</button>
      <output data-testid="model"
        >{{ model().terms }}|{{ model().digest }}</output
      >
    </form>
  `,
})
class SignalFormStory {
  readonly locked = signal(false);
  readonly model = signal<Signup>({ terms: false, digest: false });
  readonly signup = form(this.model, (path) => {
    required(path.terms, { message: 'Accept the terms to continue' });
    disabled(path.digest, () => this.locked());
  });

  send(): void {
    this.signup().markAsTouched();
    this.signup().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

@Component({
  selector: 'el-checkbox-reactive-form-story',
  imports: [ElCheckbox, ElSlideToggle, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      [formGroup]="signup"
      (ngSubmit)="send()"
      style="display: grid; gap: 0.75rem; max-width: 24rem"
    >
      <el-checkbox formControlName="terms" #terms>Accept the terms</el-checkbox>
      <el-slide-toggle formControlName="digest">Weekly digest</el-slide-toggle>
      <button type="submit">Send</button>
      <button type="button" (click)="signup.reset()">Reset</button>
      <button type="button" (click)="signup.disable()">Lock</button>
      <output data-testid="model"
        >{{ signup.getRawValue().terms }}|{{
          signup.getRawValue().digest
        }}</output
      >
    </form>
  `,
})
class ReactiveFormStory {
  readonly signup = new FormGroup({
    terms: new FormControl(false, {
      nonNullable: true,
      validators: Validators.requiredTrue,
    }),
    digest: new FormControl(true, { nonNullable: true }),
  });
  private readonly terms = viewChild.required<ElCheckbox>('terms');

  send(): void {
    this.signup.markAllAsTouched();
    if (this.signup.controls.terms.invalid) {
      this.terms().focus();
    }
  }
}

@Component({
  selector: 'el-checkbox-template-form-story',
  imports: [ElCheckbox, ElSlideToggle, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form #f="ngForm" style="display: grid; gap: 0.75rem; max-width: 24rem">
      <el-checkbox name="terms" [(ngModel)]="terms"
        >Accept the terms</el-checkbox
      >
      <el-slide-toggle name="digest" [(ngModel)]="digest" [disabled]="locked()"
        >Weekly digest</el-slide-toggle
      >
      <output data-testid="model">{{ terms }}|{{ digest }}</output>
    </form>
  `,
})
class TemplateFormStory {
  terms = false;
  digest = true;
  readonly locked = signal(true);
}

@Component({
  selector: 'el-checkbox-mixed-form-story',
  imports: [ElCheckbox, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-checkbox [formField]="prefs.all" [indeterminate]="true"
      >All notifications</el-checkbox
    >
    <output data-testid="model">{{ model().all }}</output>
  `,
})
class MixedFormStory {
  readonly model = signal({ all: false });
  readonly prefs = form(this.model);
}

const meta: Meta = {
  title: 'Components/Checkbox/Forms',
};

export default meta;
type Story = StoryObj;

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-checkbox-signal-form-story />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const terms = canvas.getByRole('checkbox', { name: 'Accept the terms' });
    const digest = canvas.getByRole('switch', { name: 'Weekly digest' });
    const model = canvas.getByTestId('model');

    await step(
      'Clicking writes to the form model; required reaches the native control',
      async () => {
        await expect(terms).toBeRequired();
        await userEvent.click(digest);
        await expect(model).toHaveTextContent('false|true');
        await expect(digest).toBeChecked();
      },
    );

    await step('The error shows once the unchecked box is left', async () => {
      await userEvent.click(terms);
      await userEvent.click(terms);
      await expect(model).toHaveTextContent('false|true');
      await userEvent.tab();
      await expect(terms).toHaveAttribute('aria-invalid', 'true');
      await expect(
        canvasElement.querySelector('el-checkbox label'),
      ).toHaveClass('el-checkbox--error');
    });

    await step('Submit focuses the first invalid control', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
      await waitFor(() => expect(terms).toHaveFocus());
    });

    await step('Checking the box clears the error', async () => {
      await userEvent.click(terms);
      await expect(model).toHaveTextContent('true|true');
      await expect(terms).not.toHaveAttribute('aria-invalid');
    });

    await step('Disabled comes from the form', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Lock' }));
      await expect(digest).toBeDisabled();
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-checkbox-reactive-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const terms = canvas.getByRole('checkbox', { name: 'Accept the terms' });
    const digest = canvas.getByRole('switch', { name: 'Weekly digest' });
    const model = canvas.getByTestId('model');

    await step('The form writes the initial values', async () => {
      await waitFor(() => expect(digest).toBeChecked());
      await expect(terms).not.toBeChecked();
    });

    await step(
      'Submit marks the controls touched and focuses the invalid one',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
        await waitFor(() => expect(terms).toHaveFocus());
        await expect(terms).toHaveAttribute('aria-invalid', 'true');
        await expect(digest).not.toHaveAttribute('aria-invalid');
      },
    );

    await step('Clicking writes back to the form', async () => {
      await userEvent.click(terms);
      await userEvent.click(digest);
      await waitFor(() => expect(model).toHaveTextContent('true|false'));
      await expect(terms).not.toHaveAttribute('aria-invalid');
    });

    await step('Reset clears the values and the error state', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() => expect(terms).not.toBeChecked());
      await expect(digest).toBeChecked();
      await expect(terms).not.toHaveAttribute('aria-invalid');
    });

    await step('group.disable() disables both native controls', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(terms).toBeDisabled());
      await expect(digest).toBeDisabled();
    });
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-checkbox-template-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const terms = canvas.getByRole('checkbox', { name: 'Accept the terms' });
    const digest = canvas.getByRole('switch', { name: 'Weekly digest' });
    const model = canvas.getByTestId('model');

    await step(
      'ngModel writes the initial value and reads clicks back',
      async () => {
        await waitFor(() => expect(digest).toBeChecked());
        await userEvent.click(terms);
        await waitFor(() => expect(model).toHaveTextContent('true|true'));
      },
    );

    await step('Disabled reaches the native control', async () => {
      await expect(digest).toBeDisabled();
    });
  },
};

export const MixedState: Story = {
  name: 'Mixed state in a form',
  render: () => ({
    moduleMetadata: { imports: [MixedFormStory] },
    template: `<el-checkbox-mixed-form-story />`,
  }),
  play: async ({ canvas, step }) => {
    const all = canvas.getByRole('checkbox', { name: 'All notifications' });

    await step(
      'The form value stays boolean while the box shows mixed',
      async () => {
        await expect(all).toHaveAttribute('aria-checked', 'mixed');
        await expect((all as HTMLInputElement).indeterminate).toBe(true);
        await expect(canvas.getByTestId('model')).toHaveTextContent('false');
      },
    );
  },
};

export const ReadOnly: Story = {
  name: 'Read-only',
  render: () => ({
    moduleMetadata: { imports: [ElCheckbox, ElSlideToggle] },
    template: `
      <div style="display: grid; gap: 0.75rem">
        <el-checkbox [checked]="true" readonly>Billing contact</el-checkbox>
        <el-slide-toggle readonly>Two-step sign-in</el-slide-toggle>
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const box = canvas.getByRole('checkbox', { name: 'Billing contact' });
    const toggle = canvas.getByRole('switch', { name: 'Two-step sign-in' });

    await step('Clicks and Space do not change the value', async () => {
      await expect(box).toHaveAttribute('aria-readonly', 'true');
      await userEvent.click(box);
      await expect(box).toBeChecked();
      await userEvent.click(toggle);
      await expect(toggle).not.toBeChecked();
      await userEvent.keyboard(' ');
      await expect(toggle).not.toBeChecked();
      await expect(toggle).toHaveFocus();
    });
  },
};
