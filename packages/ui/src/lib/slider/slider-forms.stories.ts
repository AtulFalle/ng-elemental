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
import {
  disabled,
  form,
  FormField,
  max,
  minError,
  validate,
} from '@angular/forms/signals';
import { ElSlider } from './slider';

@Component({
  selector: 'el-slider-signal-form-story',
  imports: [ElSlider, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      (submit)="$event.preventDefault(); send()"
      style="display: grid; gap: 0.75rem; max-width: 24rem"
    >
      <el-slider [formField]="plan.seats" showValue ariaLabel="Seats" />
      @if (plan.seats().touched() && plan.seats().errors().length) {
        <p data-testid="error">{{ plan.seats().errors()[0].message }}</p>
      }
      <label
        ><input type="checkbox" (change)="locked.set(!locked())" /> Lock</label
      >
      <button type="submit">Send</button>
      <output data-testid="model">{{ model().seats }}</output>
    </form>
  `,
})
class SignalFormStory {
  readonly locked = signal(false);
  readonly model = signal({ seats: 1 });
  readonly plan = form(this.model, (path) => {
    // A max() rule sets the slider's max. A min() rule would set its min the same way;
    // this check keeps the track starting at 0 instead.
    max(path.seats, 20);
    validate(path.seats, ({ value }) =>
      value() < 2
        ? minError(2, { message: 'A team plan starts at 2 seats' })
        : undefined,
    );
    disabled(path.seats, () => this.locked());
  });

  send(): void {
    this.plan().markAsTouched();
    this.plan().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

@Component({
  selector: 'el-slider-reactive-form-story',
  imports: [ElSlider, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      [formGroup]="plan"
      (ngSubmit)="send()"
      style="display: grid; gap: 0.75rem; max-width: 24rem"
    >
      <el-slider
        formControlName="seats"
        [max]="20"
        showValue
        ariaLabel="Seats"
        #seats
      />
      <button type="submit">Send</button>
      <button type="button" (click)="plan.reset()">Reset</button>
      <button type="button" (click)="plan.disable()">Lock</button>
      <output data-testid="model">{{ plan.getRawValue().seats }}</output>
    </form>
  `,
})
class ReactiveFormStory {
  readonly plan = new FormGroup({
    seats: new FormControl(1, {
      nonNullable: true,
      validators: Validators.min(2),
    }),
  });
  private readonly seats = viewChild.required<ElSlider>('seats');

  send(): void {
    this.plan.markAllAsTouched();
    if (this.plan.invalid) {
      this.seats().focus();
    }
  }
}

@Component({
  selector: 'el-slider-template-form-story',
  imports: [ElSlider, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form #f="ngForm" style="display: grid; gap: 0.75rem; max-width: 24rem">
      <el-slider
        name="volume"
        [(ngModel)]="volume"
        [step]="10"
        ariaLabel="Volume"
      />
      <button type="button">After</button>
      <output data-testid="model">{{ volume }}|{{ f.valid }}</output>
    </form>
  `,
})
class TemplateFormStory {
  volume = 40;
}

const meta: Meta = {
  title: 'Components/Slider/Forms',
};

export default meta;
type Story = StoryObj;

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-slider-signal-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const thumb = canvas.getByRole('slider', { name: 'Seats' });
    const model = canvas.getByTestId('model');

    await step('The form writes the value and the max rule', async () => {
      await waitFor(() => expect(thumb).toHaveAttribute('aria-valuenow', '1'));
      await expect(thumb).toHaveAttribute('aria-valuemax', '20');
    });

    await step('Submit focuses the thumb and shows the error', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
      await waitFor(() => expect(thumb).toHaveFocus());
      await expect(thumb).toHaveAttribute('aria-invalid', 'true');
      await expect(canvas.getByTestId('error')).toHaveTextContent(
        'A team plan starts at 2 seats',
      );
    });

    await step('Arrow keys write to the form model', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(model).toHaveTextContent('2');
      await expect(thumb).not.toHaveAttribute('aria-invalid');
    });

    await step('Disabled comes from the form', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Lock' }));
      await expect(thumb).toBeDisabled();
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-slider-reactive-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const thumb = canvas.getByRole('slider', { name: 'Seats' });
    const model = canvas.getByTestId('model');

    await step('Submit marks the slider touched and focuses it', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
      await waitFor(() => expect(thumb).toHaveFocus());
      await expect(thumb).toHaveAttribute('aria-invalid', 'true');
    });

    await step('End moves to the maximum and fixes the value', async () => {
      await userEvent.keyboard('{End}');
      await waitFor(() => expect(model).toHaveTextContent('20'));
      await expect(thumb).toHaveAttribute('aria-valuenow', '20');
      await expect(thumb).not.toHaveAttribute('aria-invalid');
    });

    await step('Reset brings back the first value', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() => expect(thumb).toHaveAttribute('aria-valuenow', '1'));
      await expect(model).toHaveTextContent('1');
      await expect(thumb).not.toHaveAttribute('aria-invalid');
    });

    await step('group.disable() disables the thumb', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(thumb).toBeDisabled());
    });
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-slider-template-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const thumb = canvas.getByRole('slider', { name: 'Volume' });
    const model = canvas.getByTestId('model');

    await step(
      'ngModel writes the initial value and reads changes back',
      async () => {
        await waitFor(() =>
          expect(thumb).toHaveAttribute('aria-valuenow', '40'),
        );
        thumb.focus();
        await userEvent.keyboard('{ArrowRight}');
        await waitFor(() => expect(model).toHaveTextContent('50|true'));
      },
    );

    await step('Leaving the slider marks it touched', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
      await expect(canvas.getByRole('slider').closest('el-slider')).toHaveClass(
        'ng-touched',
      );
    });
  },
};

export const ReadOnly: Story = {
  name: 'Read-only',
  render: () => ({
    moduleMetadata: { imports: [ElSlider] },
    template: `
      <el-slider [value]="60" readonly showValue ariaLabel="Storage used" style="max-width: 24rem" />
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const thumb = canvas.getByRole('slider', { name: 'Storage used' });

    await step('The thumb takes focus but keys keep the value', async () => {
      await expect(thumb).toHaveAttribute('aria-readonly', 'true');
      thumb.focus();
      await expect(thumb).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}{End}');
      await expect(thumb).toHaveAttribute('aria-valuenow', '60');
    });
  },
};
