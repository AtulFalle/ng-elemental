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
import { ElRadio, ElRadioGroup } from './radio-group';

@Component({
  selector: 'el-radio-signal-form-story',
  imports: [ElRadioGroup, ElRadio, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      (submit)="$event.preventDefault(); send()"
      style="display: grid; gap: 0.75rem; max-width: 24rem"
    >
      <el-radio-group [formField]="order.shipping" ariaLabel="Shipping">
        <el-radio value="standard">Standard</el-radio>
        <el-radio value="express">Express</el-radio>
      </el-radio-group>
      <label
        ><input type="checkbox" (change)="locked.set(!locked())" /> Lock</label
      >
      <button type="submit">Send</button>
      <output data-testid="model">{{ model().shipping }}</output>
    </form>
  `,
})
class SignalFormStory {
  readonly locked = signal(false);
  readonly model = signal({ shipping: '' });
  readonly order = form(this.model, (path) => {
    required(path.shipping, { message: 'Pick a shipping option' });
    disabled(path.shipping, () => this.locked());
  });

  send(): void {
    this.order().markAsTouched();
    this.order().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

@Component({
  selector: 'el-radio-reactive-form-story',
  imports: [ElRadioGroup, ElRadio, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      [formGroup]="order"
      (ngSubmit)="send()"
      style="display: grid; gap: 0.75rem; max-width: 24rem"
    >
      <el-radio-group formControlName="shipping" ariaLabel="Shipping" #shipping>
        <el-radio value="standard">Standard</el-radio>
        <el-radio value="express">Express</el-radio>
      </el-radio-group>
      <button type="submit">Send</button>
      <button type="button" (click)="order.reset()">Reset</button>
      <button type="button" (click)="order.disable()">Lock</button>
      <output data-testid="model">{{ order.getRawValue().shipping }}</output>
    </form>
  `,
})
class ReactiveFormStory {
  readonly order = new FormGroup({
    shipping: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });
  private readonly shipping = viewChild.required<ElRadioGroup>('shipping');

  send(): void {
    this.order.markAllAsTouched();
    if (this.order.invalid) {
      this.shipping().focus();
    }
  }
}

@Component({
  selector: 'el-radio-template-form-story',
  imports: [ElRadioGroup, ElRadio, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form #f="ngForm" style="display: grid; gap: 0.75rem; max-width: 24rem">
      <el-radio-group
        name="shipping"
        [(ngModel)]="shipping"
        required
        ariaLabel="Shipping"
      >
        <el-radio value="standard">Standard</el-radio>
        <el-radio value="express">Express</el-radio>
      </el-radio-group>
      <button type="button">After</button>
      <output data-testid="model">{{ shipping }}|{{ f.valid }}</output>
    </form>
  `,
})
class TemplateFormStory {
  shipping = 'express';
}

const meta: Meta = {
  title: 'Components/Radio/Forms',
};

export default meta;
type Story = StoryObj;

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-radio-signal-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Shipping' });
    const standard = canvas.getByRole('radio', { name: 'Standard' });
    const express = canvas.getByRole('radio', { name: 'Express' });
    const model = canvas.getByTestId('model');

    await step('Required reaches the group and each radio', async () => {
      await expect(group).toHaveAttribute('aria-required', 'true');
      await expect(standard).toBeRequired();
    });

    await step('Submit focuses the group and shows the error', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
      await waitFor(() => expect(standard).toHaveFocus());
      await expect(group).toHaveAttribute('aria-invalid', 'true');
    });

    await step('Picking a radio writes to the form model', async () => {
      await userEvent.click(express);
      await expect(model).toHaveTextContent('express');
      await expect(group).not.toHaveAttribute('aria-invalid');
    });

    await step('Disabled comes from the form', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Lock' }));
      await expect(standard).toBeDisabled();
      await expect(express).toBeDisabled();
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-radio-reactive-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Shipping' });
    const standard = canvas.getByRole('radio', { name: 'Standard' });
    const express = canvas.getByRole('radio', { name: 'Express' });
    const model = canvas.getByTestId('model');

    await step(
      'Submit marks the group touched and focuses its first radio',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
        await waitFor(() => expect(standard).toHaveFocus());
        await expect(group).toHaveAttribute('aria-invalid', 'true');
      },
    );

    await step('Arrow keys change the value in the form', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() => expect(model).toHaveTextContent('express'));
      await expect(express).toBeChecked();
      await expect(group).not.toHaveAttribute('aria-invalid');
    });

    await step('Reset clears the value and the error state', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() => expect(express).not.toBeChecked());
      await expect(group).not.toHaveAttribute('aria-invalid');
    });

    await step('group.disable() disables every radio', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(standard).toBeDisabled());
      await expect(express).toBeDisabled();
    });
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-radio-template-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const standard = canvas.getByRole('radio', { name: 'Standard' });
    const express = canvas.getByRole('radio', { name: 'Express' });
    const model = canvas.getByTestId('model');

    await step(
      'ngModel writes the initial value and reads changes back',
      async () => {
        await waitFor(() => expect(express).toBeChecked());
        await expect(model).toHaveTextContent('express|true');
        await userEvent.click(standard);
        await waitFor(() => expect(model).toHaveTextContent('standard|true'));
      },
    );

    await step('Leaving the group marks it touched', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
      await expect(canvas.getByRole('radiogroup')).toHaveClass('ng-touched');
    });
  },
};

export const ReadOnly: Story = {
  name: 'Read-only',
  render: () => ({
    moduleMetadata: { imports: [ElRadioGroup, ElRadio] },
    template: `
      <el-radio-group value="annual" readonly ariaLabel="Billing period">
        <el-radio value="monthly">Monthly</el-radio>
        <el-radio value="annual">Annual</el-radio>
      </el-radio-group>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const monthly = canvas.getByRole('radio', { name: 'Monthly' });
    const annual = canvas.getByRole('radio', { name: 'Annual' });

    await step('Clicks and arrow keys keep the choice', async () => {
      await expect(canvas.getByRole('radiogroup')).toHaveAttribute(
        'aria-readonly',
        'true',
      );
      await userEvent.click(monthly);
      await expect(annual).toBeChecked();
      annual.focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(annual).toBeChecked();
      await expect(monthly).not.toBeChecked();
    });
  },
};
