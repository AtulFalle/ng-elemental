import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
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
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElAutocomplete, ElAutocompleteItem } from './autocomplete';

interface Trip {
  from: string;
  to: string;
}

@Component({
  selector: 'el-autocomplete-signal-form-story',
  imports: [ElAutocomplete, ElAutocompleteItem, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      (submit)="$event.preventDefault(); send()"
      style="display: grid; gap: 0.75rem; max-width: 20rem; min-height: 22rem"
    >
      <el-autocomplete [formField]="trip.from" ariaLabel="From">
        <el-autocomplete-item value="BOM" label="Mumbai (BOM)"
          >Mumbai (BOM)</el-autocomplete-item
        >
        <el-autocomplete-item value="LIS" label="Lisbon (LIS)"
          >Lisbon (LIS)</el-autocomplete-item
        >
        <el-autocomplete-item value="OSL" label="Oslo (OSL)"
          >Oslo (OSL)</el-autocomplete-item
        >
        <el-autocomplete-item value="YYZ" label="Toronto (YYZ)"
          >Toronto (YYZ)</el-autocomplete-item
        >
      </el-autocomplete>
      <el-autocomplete [formField]="trip.to" ariaLabel="To">
        <el-autocomplete-item value="BOM" label="Mumbai (BOM)"
          >Mumbai (BOM)</el-autocomplete-item
        >
        <el-autocomplete-item value="LIS" label="Lisbon (LIS)"
          >Lisbon (LIS)</el-autocomplete-item
        >
        <el-autocomplete-item value="OSL" label="Oslo (OSL)"
          >Oslo (OSL)</el-autocomplete-item
        >
        <el-autocomplete-item value="YYZ" label="Toronto (YYZ)"
          >Toronto (YYZ)</el-autocomplete-item
        >
      </el-autocomplete>
      <label
        ><input type="checkbox" (change)="locked.set(!locked())" /> Lock
        destination</label
      >
      <button type="submit">Search</button>
      <output data-testid="model">{{ model().from }}|{{ model().to }}</output>
    </form>
  `,
})
class SignalFormStory {
  readonly locked = signal(false);
  readonly model = signal<Trip>({ from: '', to: '' });
  readonly trip = form(this.model, (path) => {
    required(path.from, { message: 'Choose where you leave from' });
    required(path.to);
    disabled(path.to, () => this.locked());
  });

  send(): void {
    this.trip().markAsTouched();
    this.trip().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

@Component({
  selector: 'el-autocomplete-reactive-form-story',
  imports: [ElAutocomplete, ElAutocompleteItem, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      [formGroup]="trip"
      (ngSubmit)="send()"
      style="display: grid; gap: 0.75rem; max-width: 20rem; min-height: 22rem"
    >
      <el-autocomplete formControlName="from" ariaLabel="From" #from>
        <el-autocomplete-item value="BOM" label="Mumbai (BOM)"
          >Mumbai (BOM)</el-autocomplete-item
        >
        <el-autocomplete-item value="LIS" label="Lisbon (LIS)"
          >Lisbon (LIS)</el-autocomplete-item
        >
        <el-autocomplete-item value="OSL" label="Oslo (OSL)"
          >Oslo (OSL)</el-autocomplete-item
        >
        <el-autocomplete-item value="YYZ" label="Toronto (YYZ)"
          >Toronto (YYZ)</el-autocomplete-item
        >
      </el-autocomplete>
      <el-autocomplete formControlName="to" ariaLabel="To">
        <el-autocomplete-item value="BOM" label="Mumbai (BOM)"
          >Mumbai (BOM)</el-autocomplete-item
        >
        <el-autocomplete-item value="LIS" label="Lisbon (LIS)"
          >Lisbon (LIS)</el-autocomplete-item
        >
        <el-autocomplete-item value="OSL" label="Oslo (OSL)"
          >Oslo (OSL)</el-autocomplete-item
        >
        <el-autocomplete-item value="YYZ" label="Toronto (YYZ)"
          >Toronto (YYZ)</el-autocomplete-item
        >
      </el-autocomplete>
      <button type="submit">Search</button>
      <button type="button" (click)="trip.reset()">Reset</button>
      <button type="button" (click)="trip.controls.to.setValue('OSL')">
        Fly to Oslo
      </button>
      <button type="button" (click)="trip.disable()">Lock</button>
      <output data-testid="model"
        >{{ trip.value.from }}|{{ trip.value.to }}</output
      >
    </form>
  `,
})
class ReactiveFormStory {
  readonly trip = new FormGroup({
    from: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    to: new FormControl('LIS', { nonNullable: true }),
  });
  private readonly from = viewChild.required<ElAutocomplete>('from');

  send(): void {
    this.trip.markAllAsTouched();
    if (this.trip.controls.from.invalid) {
      this.from().focus();
    }
  }
}

@Component({
  selector: 'el-autocomplete-template-form-story',
  imports: [ElAutocomplete, ElAutocompleteItem, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      #f="ngForm"
      style="display: grid; gap: 0.75rem; max-width: 20rem; min-height: 22rem"
    >
      <el-autocomplete name="from" [(ngModel)]="from" required ariaLabel="From">
        <el-autocomplete-item value="BOM" label="Mumbai (BOM)"
          >Mumbai (BOM)</el-autocomplete-item
        >
        <el-autocomplete-item value="LIS" label="Lisbon (LIS)"
          >Lisbon (LIS)</el-autocomplete-item
        >
        <el-autocomplete-item value="OSL" label="Oslo (OSL)"
          >Oslo (OSL)</el-autocomplete-item
        >
        <el-autocomplete-item value="YYZ" label="Toronto (YYZ)"
          >Toronto (YYZ)</el-autocomplete-item
        >
      </el-autocomplete>
      <el-autocomplete
        name="to"
        [(ngModel)]="to"
        [disabled]="locked()"
        ariaLabel="To"
      >
        <el-autocomplete-item value="BOM" label="Mumbai (BOM)"
          >Mumbai (BOM)</el-autocomplete-item
        >
        <el-autocomplete-item value="LIS" label="Lisbon (LIS)"
          >Lisbon (LIS)</el-autocomplete-item
        >
        <el-autocomplete-item value="OSL" label="Oslo (OSL)"
          >Oslo (OSL)</el-autocomplete-item
        >
        <el-autocomplete-item value="YYZ" label="Toronto (YYZ)"
          >Toronto (YYZ)</el-autocomplete-item
        >
      </el-autocomplete>
      <output data-testid="model">{{ from }}|{{ f.valid }}</output>
    </form>
  `,
})
class TemplateFormStory {
  from = '';
  to = 'YYZ';
  readonly locked = signal(true);
}

const meta: Meta = {
  title: 'Components/Autocomplete/Forms',
  decorators: [applicationConfig({ providers: [provideElMotion()] })],
};

export default meta;
type Story = StoryObj;

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-autocomplete-signal-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const from = canvas.getByRole('combobox', { name: 'From' });
    const to = canvas.getByRole('combobox', { name: 'To' });
    const model = canvas.getByTestId('model');

    await step('Required reaches the native field', async () => {
      await expect(from).toBeRequired();
    });

    await step('Typing opens the list without marking it touched', async () => {
      await userEvent.type(from, 'lis');
      await waitFor(() =>
        expect(from).toHaveAttribute('aria-expanded', 'true'),
      );
      await expect(from).not.toHaveAttribute('aria-invalid');
    });

    await step('Closing the list without a pick shows the error', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(from).toHaveAttribute('aria-invalid', 'true'));
      await expect(from).toHaveValue('');
    });

    await step('Picking writes the value to the form model', async () => {
      await userEvent.type(from, 'lis');
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(model).toHaveTextContent('LIS|'));
      await expect(from).toHaveValue('Lisbon (LIS)');
      await expect(from).not.toHaveAttribute('aria-invalid');
    });

    await step('Submit focuses the first invalid control', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Search' }));
      await waitFor(() => expect(to).toHaveFocus());
      await expect(to).toHaveAttribute('aria-invalid', 'true');
    });

    await step('Disabled comes from the form', async () => {
      await userEvent.click(
        canvas.getByRole('checkbox', { name: 'Lock destination' }),
      );
      await expect(to).toBeDisabled();
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-autocomplete-reactive-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const from = canvas.getByRole('combobox', { name: 'From' });
    const to = canvas.getByRole('combobox', { name: 'To' });
    const model = canvas.getByTestId('model');

    await step('The initial value shows as its label', async () => {
      await waitFor(() => expect(to).toHaveValue('Lisbon (LIS)'));
    });

    await step(
      'Submit marks the controls touched and focuses the invalid one',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Search' }));
        await waitFor(() => expect(from).toHaveFocus());
        await expect(from).toHaveAttribute('aria-invalid', 'true');
      },
    );

    await step('setValue from the page updates the text shown', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Fly to Oslo' }),
      );
      await waitFor(() => expect(to).toHaveValue('Oslo (OSL)'));
    });

    await step('Picking writes the value', async () => {
      await userEvent.type(from, 'mum');
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(model).toHaveTextContent('BOM|OSL'));
    });

    await step(
      'Reset clears the value, the shown text and the error',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
        await waitFor(() => expect(from).toHaveValue(''));
        await expect(to).toHaveValue('Lisbon (LIS)');
        await expect(model).toHaveTextContent('|LIS');
        await expect(from).not.toHaveAttribute('aria-invalid');
      },
    );

    await step('group.disable() disables both fields', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(from).toBeDisabled());
      await expect(to).toBeDisabled();
    });
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-autocomplete-template-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const from = canvas.getByRole('combobox', { name: 'From' });
    const to = canvas.getByRole('combobox', { name: 'To' });
    const model = canvas.getByTestId('model');

    await step('ngModel writes the initial value', async () => {
      await waitFor(() => expect(to).toHaveValue('Toronto (YYZ)'));
      await expect(to).toBeDisabled();
      await expect(model).toHaveTextContent('|false');
    });

    await step('Leaving the field empty shows the required error', async () => {
      from.focus();
      await userEvent.tab();
      await waitFor(() => expect(from).toHaveAttribute('aria-invalid', 'true'));
    });

    await step('Picking reads the value back', async () => {
      await userEvent.type(from, 'tor');
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(model).toHaveTextContent('YYZ|true'));
      await expect(from).not.toHaveAttribute('aria-invalid');
    });
  },
};
