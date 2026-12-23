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
import { disabled, form, FormField, required } from '@angular/forms/signals';
import { ElField } from '../field/field';
import { ElInput } from '../input/input';
import { ElInputGroup, ElInputGroupAddon } from './input-group';

const groupImports = [ElField, ElInput, ElInputGroup, ElInputGroupAddon];

@Component({
  selector: 'el-input-group-signal-story',
  imports: [...groupImports, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      (submit)="$event.preventDefault(); deposit().markAsTouched()"
      style="display: grid; gap: 1rem; max-width: 24rem"
    >
      <el-field
        label="Deposit"
        description="Taken when the booking is confirmed."
      >
        <el-input-group>
          <span elInputGroupStart>$</span>
          <el-input [formField]="deposit.amount" />
        </el-input-group>
      </el-field>
      <label>
        <input type="checkbox" [formField]="deposit.waive" />
        Waive the deposit
      </label>
      <button type="submit">Book</button>
    </form>
  `,
})
class SignalGroupStory {
  readonly deposit = form(signal({ amount: '', waive: false }), (path) => {
    required(path.amount, { message: 'Enter the deposit, or waive it.' });
    disabled(path.amount, { when: ({ valueOf }) => valueOf(path.waive) });
  });
}

@Component({
  selector: 'el-input-group-reactive-story',
  imports: [...groupImports, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      [formGroup]="booking"
      style="display: grid; gap: 1rem; max-width: 24rem"
    >
      <el-field label="Deposit">
        <el-input-group>
          <span elInputGroupStart>$</span>
          <el-input formControlName="deposit" />
        </el-input-group>
      </el-field>
      <button type="button" (click)="booking.controls.deposit.disable()">
        Lock
      </button>
    </form>
  `,
})
class ReactiveGroupStory {
  readonly booking = new FormGroup({
    deposit: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });
}

@Component({
  selector: 'el-input-group-template-story',
  imports: [...groupImports, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate style="display: grid; gap: 1rem; max-width: 24rem">
      <el-field label="Deposit">
        <el-input-group>
          <span elInputGroupStart>$</span>
          <el-input name="deposit" [(ngModel)]="deposit" required />
        </el-input-group>
      </el-field>
    </form>
  `,
})
class TemplateGroupStory {
  deposit = '';
}

const meta: Meta = {
  title: 'Components/Input Group/Forms',
};

export default meta;
type Story = StoryObj;

function group(canvasElement: HTMLElement): HTMLElement {
  return canvasElement.querySelector('el-input-group') as HTMLElement;
}

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalGroupStory] },
    template: `<el-input-group-signal-story />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const amount = canvas.getByRole('textbox', { name: /Deposit/ });

    await step('Addon text and hint are read with the input', async () => {
      await waitFor(() =>
        expect(amount).toHaveAccessibleDescription(
          '$ Taken when the booking is confirmed.',
        ),
      );
    });

    await step(
      'Sending the form shows the error on the whole group',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Book' }));
        await waitFor(() =>
          expect(group(canvasElement)).toHaveClass('el-input-group--error'),
        );
        await expect(amount).toHaveAccessibleDescription(
          '$ Taken when the booking is confirmed. Enter the deposit, or waive it.',
        );
      },
    );

    await step('A value clears the error', async () => {
      await userEvent.type(amount, '250');
      await waitFor(() =>
        expect(group(canvasElement)).not.toHaveClass('el-input-group--error'),
      );
    });

    await step('Disabling the field disables the group', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: /Waive/ }));
      await waitFor(() => expect(amount).toBeDisabled());
      await expect(group(canvasElement)).toHaveClass(
        'el-input-group--disabled',
      );
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveGroupStory] },
    template: `<el-input-group-reactive-story />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const amount = canvas.getByRole('textbox', { name: /Deposit/ });

    await step(
      'Leaving the empty control shows the error on the group',
      async () => {
        await userEvent.click(canvas.getByText('$'));
        await expect(amount).toHaveFocus();
        await userEvent.tab();
        await waitFor(() =>
          expect(group(canvasElement)).toHaveClass('el-input-group--error'),
        );
        await expect(amount).toHaveAttribute('aria-invalid', 'true');
      },
    );

    await step('disable() disables the group', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(amount).toBeDisabled());
      await expect(group(canvasElement)).toHaveClass(
        'el-input-group--disabled',
      );
    });
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateGroupStory] },
    template: `<el-input-group-template-story />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const amount = canvas.getByRole('textbox', { name: /Deposit/ });

    await step(
      'Leaving the empty control shows the error on the group',
      async () => {
        await userEvent.click(amount);
        await userEvent.tab();
        await waitFor(() =>
          expect(group(canvasElement)).toHaveClass('el-input-group--error'),
        );
      },
    );

    await step('Typing a value clears it', async () => {
      await userEvent.type(amount, '250');
      await waitFor(() =>
        expect(group(canvasElement)).not.toHaveClass('el-input-group--error'),
      );
    });
  },
};
