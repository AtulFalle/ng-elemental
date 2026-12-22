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
import { ElSegmentedButton, ElSegmentedButtonItem } from './segmented-button';

@Component({
  selector: 'el-segmented-signal-form-story',
  imports: [ElSegmentedButton, ElSegmentedButtonItem, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      (submit)="$event.preventDefault(); send()"
      style="display: grid; gap: 0.75rem; max-width: 24rem; justify-items: start"
    >
      <el-segmented-button [formField]="report.period" ariaLabel="Period">
        <el-segmented-button-item value="day">Day</el-segmented-button-item>
        <el-segmented-button-item value="week">Week</el-segmented-button-item>
        <el-segmented-button-item value="month">Month</el-segmented-button-item>
      </el-segmented-button>
      @if (report.period().touched() && report.period().errors().length) {
        <p data-testid="error">{{ report.period().errors()[0].message }}</p>
      }
      <label
        ><input type="checkbox" (change)="locked.set(!locked())" /> Lock</label
      >
      <button type="submit">Send</button>
      <output data-testid="model">{{ model().period }}</output>
    </form>
  `,
})
class SignalFormStory {
  readonly locked = signal(false);
  readonly model = signal({ period: '' });
  readonly report = form(this.model, (path) => {
    required(path.period, { message: 'Pick a period' });
    disabled(path.period, () => this.locked());
  });

  send(): void {
    this.report().markAsTouched();
    this.report().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

@Component({
  selector: 'el-segmented-reactive-form-story',
  imports: [ElSegmentedButton, ElSegmentedButtonItem, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      [formGroup]="report"
      (ngSubmit)="send()"
      style="display: grid; gap: 0.75rem; max-width: 24rem; justify-items: start"
    >
      <el-segmented-button formControlName="period" ariaLabel="Period" #period>
        <el-segmented-button-item value="day">Day</el-segmented-button-item>
        <el-segmented-button-item value="week">Week</el-segmented-button-item>
        <el-segmented-button-item value="month">Month</el-segmented-button-item>
      </el-segmented-button>
      <button type="submit">Send</button>
      <button type="button" (click)="report.reset()">Reset</button>
      <button type="button" (click)="report.disable()">Lock</button>
      <output data-testid="model">{{ report.getRawValue().period }}</output>
    </form>
  `,
})
class ReactiveFormStory {
  readonly report = new FormGroup({
    period: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });
  private readonly period = viewChild.required<ElSegmentedButton>('period');

  send(): void {
    this.report.markAllAsTouched();
    if (this.report.invalid) {
      this.period().focus();
    }
  }
}

@Component({
  selector: 'el-segmented-template-form-story',
  imports: [ElSegmentedButton, ElSegmentedButtonItem, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      #f="ngForm"
      style="display: grid; gap: 0.75rem; max-width: 24rem; justify-items: start"
    >
      <el-segmented-button
        name="period"
        [(ngModel)]="period"
        required
        ariaLabel="Period"
      >
        <el-segmented-button-item value="day">Day</el-segmented-button-item>
        <el-segmented-button-item value="week">Week</el-segmented-button-item>
        <el-segmented-button-item value="month">Month</el-segmented-button-item>
      </el-segmented-button>
      <button type="button">After</button>
      <output data-testid="model">{{ period }}|{{ f.valid }}</output>
    </form>
  `,
})
class TemplateFormStory {
  period = 'week';
}

const meta: Meta = {
  title: 'Components/Segmented Button/Forms',
};

export default meta;
type Story = StoryObj;

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-segmented-signal-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Period' });
    const day = canvas.getByRole('radio', { name: 'Day' });
    const week = canvas.getByRole('radio', { name: 'Week' });
    const model = canvas.getByTestId('model');

    await step('With nothing picked, the first item takes Tab', async () => {
      await expect(group).toHaveAttribute('aria-required', 'true');
      await expect(day).toHaveAttribute('tabindex', '0');
      await expect(week).toHaveAttribute('tabindex', '-1');
    });

    await step('Submit focuses the control and shows the error', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
      await waitFor(() => expect(day).toHaveFocus());
      await expect(group).toHaveAttribute('aria-invalid', 'true');
      await expect(canvas.getByTestId('error')).toHaveTextContent(
        'Pick a period',
      );
    });

    await step('Picking an item writes to the form model', async () => {
      await userEvent.click(week);
      await expect(model).toHaveTextContent('week');
      await expect(week).toHaveAttribute('aria-checked', 'true');
      await expect(group).not.toHaveAttribute('aria-invalid');
    });

    await step('Disabled comes from the form', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Lock' }));
      await expect(group).toHaveAttribute('aria-disabled', 'true');
      await expect(day).toHaveAttribute('aria-disabled', 'true');
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-segmented-reactive-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Period' });
    const day = canvas.getByRole('radio', { name: 'Day' });
    const week = canvas.getByRole('radio', { name: 'Week' });
    const model = canvas.getByTestId('model');

    await step('Submit marks the control touched and focuses it', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
      await waitFor(() => expect(day).toHaveFocus());
      await expect(group).toHaveAttribute('aria-invalid', 'true');
    });

    await step('Space picks the focused item', async () => {
      await userEvent.keyboard(' ');
      await waitFor(() => expect(model).toHaveTextContent('day'));
      await expect(group).not.toHaveAttribute('aria-invalid');
    });

    await step('Arrow keys change the value in the form', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await waitFor(() => expect(model).toHaveTextContent('week'));
      await expect(week).toHaveFocus();
    });

    await step('Reset clears the value and the error state', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() =>
        expect(week).toHaveAttribute('aria-checked', 'false'),
      );
      await expect(group).not.toHaveAttribute('aria-invalid');
    });

    await step('group.disable() disables every item', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() =>
        expect(group).toHaveAttribute('aria-disabled', 'true'),
      );
      await expect(week).toHaveAttribute('aria-disabled', 'true');
    });
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-segmented-template-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const day = canvas.getByRole('radio', { name: 'Day' });
    const week = canvas.getByRole('radio', { name: 'Week' });
    const model = canvas.getByTestId('model');

    await step(
      'ngModel writes the initial value and reads changes back',
      async () => {
        await waitFor(() =>
          expect(week).toHaveAttribute('aria-checked', 'true'),
        );
        await expect(model).toHaveTextContent('week|true');
        await userEvent.click(day);
        await waitFor(() => expect(model).toHaveTextContent('day|true'));
      },
    );

    await step('Leaving the control marks it touched', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
      await expect(canvas.getByRole('radiogroup')).toHaveClass('ng-touched');
    });
  },
};

export const ReadOnly: Story = {
  name: 'Read-only',
  render: () => ({
    moduleMetadata: { imports: [ElSegmentedButton, ElSegmentedButtonItem] },
    template: `
      <el-segmented-button value="month" readonly ariaLabel="Billing period">
        <el-segmented-button-item value="month">Monthly</el-segmented-button-item>
        <el-segmented-button-item value="year">Yearly</el-segmented-button-item>
      </el-segmented-button>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const monthly = canvas.getByRole('radio', { name: 'Monthly' });
    const yearly = canvas.getByRole('radio', { name: 'Yearly' });

    await step('Clicks and arrow keys keep the choice', async () => {
      await expect(canvas.getByRole('radiogroup')).toHaveAttribute(
        'aria-readonly',
        'true',
      );
      await userEvent.click(yearly);
      await expect(monthly).toHaveAttribute('aria-checked', 'true');
      monthly.focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(monthly).toHaveAttribute('aria-checked', 'true');
      await expect(monthly).toHaveFocus();
    });
  },
};
