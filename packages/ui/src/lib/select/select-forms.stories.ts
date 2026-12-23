import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import {
  ChangeDetectionStrategy,
  Component,
  signal,
  viewChild,
} from '@angular/core';
import { JsonPipe } from '@angular/common';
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
  required,
  validate,
} from '@angular/forms/signals';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElSelect, ElSelectItem } from './select';

interface Shipment {
  office: string;
  carriers: string[];
}

@Component({
  selector: 'el-select-signal-form-story',
  imports: [ElSelect, ElSelectItem, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      (submit)="$event.preventDefault(); send()"
      style="display: grid; gap: 0.75rem; max-width: 20rem; min-height: 22rem"
    >
      <el-select
        [formField]="shipment.office"
        ariaLabel="Office"
        placeholder="Choose an office"
      >
        <el-select-item value="pune" label="Pune">Pune</el-select-item>
        <el-select-item value="lisbon" label="Lisbon">Lisbon</el-select-item>
        <el-select-item value="oslo" label="Oslo">Oslo</el-select-item>
      </el-select>
      <el-select
        [formField]="shipment.carriers"
        multiple
        ariaLabel="Carriers"
        placeholder="Choose carriers"
      >
        <el-select-item value="dhl" label="DHL">DHL</el-select-item>
        <el-select-item value="ups" label="UPS">UPS</el-select-item>
        <el-select-item value="fedex" label="FedEx">FedEx</el-select-item>
      </el-select>
      <label
        ><input type="checkbox" (change)="locked.set(!locked())" /> Lock
        carriers</label
      >
      <button type="submit">Send</button>
      <output data-testid="model"
        >{{ model().office }}|{{ model().carriers.join(',') }}</output
      >
    </form>
  `,
})
class SignalFormStory {
  readonly locked = signal(false);
  readonly model = signal<Shipment>({ office: '', carriers: [] });
  readonly shipment = form(this.model, (path) => {
    required(path.office, { message: 'Choose an office' });
    // Signal forms' required() does not count an empty list as missing.
    validate(path.carriers, ({ value }) =>
      value().length > 0
        ? undefined
        : { kind: 'required', message: 'Choose at least one carrier' },
    );
    disabled(path.carriers, () => this.locked());
  });

  send(): void {
    this.shipment().markAsTouched();
    this.shipment().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

@Component({
  selector: 'el-select-reactive-form-story',
  imports: [ElSelect, ElSelectItem, ReactiveFormsModule, JsonPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      [formGroup]="shipment"
      (ngSubmit)="send()"
      style="display: grid; gap: 0.75rem; max-width: 20rem; min-height: 22rem"
    >
      <el-select
        formControlName="office"
        ariaLabel="Office"
        placeholder="Choose an office"
        #office
      >
        <el-select-item value="pune" label="Pune">Pune</el-select-item>
        <el-select-item value="lisbon" label="Lisbon">Lisbon</el-select-item>
        <el-select-item value="oslo" label="Oslo">Oslo</el-select-item>
      </el-select>
      <el-select
        formControlName="carriers"
        multiple
        ariaLabel="Carriers"
        placeholder="Choose carriers"
      >
        <el-select-item value="dhl" label="DHL">DHL</el-select-item>
        <el-select-item value="ups" label="UPS">UPS</el-select-item>
        <el-select-item value="fedex" label="FedEx">FedEx</el-select-item>
      </el-select>
      <button type="submit">Send</button>
      <button type="button" (click)="shipment.reset()">Reset</button>
      <button type="button" (click)="shipment.disable()">Lock</button>
      <output data-testid="model">{{ shipment.value | json }}</output>
    </form>
  `,
})
class ReactiveFormStory {
  readonly shipment = new FormGroup({
    office: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    carriers: new FormControl<string[]>(['ups'], { nonNullable: true }),
  });
  private readonly office = viewChild.required<ElSelect>('office');

  send(): void {
    this.shipment.markAllAsTouched();
    if (this.shipment.controls.office.invalid) {
      this.office().focus();
    }
  }
}

@Component({
  selector: 'el-select-template-form-story',
  imports: [ElSelect, ElSelectItem, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      #f="ngForm"
      style="display: grid; gap: 0.75rem; max-width: 20rem; min-height: 22rem"
    >
      <el-select
        name="office"
        [(ngModel)]="office"
        required
        ariaLabel="Office"
        placeholder="Choose an office"
      >
        <el-select-item value="pune" label="Pune">Pune</el-select-item>
        <el-select-item value="lisbon" label="Lisbon">Lisbon</el-select-item>
        <el-select-item value="oslo" label="Oslo">Oslo</el-select-item>
      </el-select>
      <el-select
        name="carriers"
        [(ngModel)]="carriers"
        multiple
        [disabled]="locked()"
        ariaLabel="Carriers"
      >
        <el-select-item value="dhl" label="DHL">DHL</el-select-item>
        <el-select-item value="ups" label="UPS">UPS</el-select-item>
        <el-select-item value="fedex" label="FedEx">FedEx</el-select-item>
      </el-select>
      <output data-testid="model">{{ office }}|{{ f.valid }}</output>
    </form>
  `,
})
class TemplateFormStory {
  office = '';
  carriers = ['dhl', 'fedex'];
  readonly locked = signal(true);
}

const meta: Meta = {
  title: 'Components/Select/Forms',
  decorators: [applicationConfig({ providers: [provideElMotion()] })],
};

export default meta;
type Story = StoryObj;

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-select-signal-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const office = canvas.getByRole('combobox', { name: 'Office' });
    const carriers = canvas.getByRole('combobox', { name: 'Carriers' });
    const model = canvas.getByTestId('model');

    await step('Required reaches the trigger', async () => {
      await expect(office).toHaveAttribute('aria-required', 'true');
    });

    await step('Opening the list does not mark it touched', async () => {
      await userEvent.click(office);
      await waitFor(() =>
        expect(office).toHaveAttribute('aria-expanded', 'true'),
      );
      await expect(office).not.toHaveAttribute('aria-invalid');
    });

    await step('Closing it empty shows the error', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() =>
        expect(office).toHaveAttribute('aria-invalid', 'true'),
      );
      await expect(office).toHaveFocus();
    });

    await step(
      'Picking writes to the form model and clears the error',
      async () => {
        await userEvent.click(office);
        await userEvent.click(
          await canvas.findByRole('option', { name: 'Lisbon' }),
        );
        await waitFor(() => expect(model).toHaveTextContent('lisbon|'));
        await expect(office).toHaveTextContent('Lisbon');
        await expect(office).not.toHaveAttribute('aria-invalid');
      },
    );

    await step('A multiple select writes a list', async () => {
      await userEvent.click(carriers);
      await userEvent.click(await canvas.findByRole('option', { name: 'DHL' }));
      await userEvent.click(canvas.getByRole('option', { name: 'FedEx' }));
      await waitFor(() => expect(model).toHaveTextContent('lisbon|dhl,fedex'));
      await userEvent.keyboard('{Escape}');
    });

    await step('Submit focuses the first invalid control', async () => {
      await userEvent.click(carriers);
      await userEvent.click(
        canvas.getByRole('button', { name: 'Unselect all' }),
      );
      await userEvent.keyboard('{Escape}');
      await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
      await waitFor(() => expect(carriers).toHaveFocus());
      await expect(carriers).toHaveAttribute('aria-invalid', 'true');
    });

    await step('Disabled comes from the form', async () => {
      await userEvent.click(
        canvas.getByRole('checkbox', { name: 'Lock carriers' }),
      );
      await expect(carriers).toBeDisabled();
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-select-reactive-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const office = canvas.getByRole('combobox', { name: 'Office' });
    const carriers = canvas.getByRole('combobox', { name: 'Carriers' });
    const model = canvas.getByTestId('model');

    await step('The initial list shows in the trigger', async () => {
      await waitFor(() => expect(carriers).toHaveTextContent('UPS'));
    });

    await step(
      'Submit marks the controls touched and focuses the invalid one',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
        await waitFor(() => expect(office).toHaveFocus());
        await expect(office).toHaveAttribute('aria-invalid', 'true');
      },
    );

    await step('Picking writes the value', async () => {
      await userEvent.click(office);
      await userEvent.click(
        await canvas.findByRole('option', { name: 'Oslo' }),
      );
      await waitFor(() => expect(model).toHaveTextContent('"office": "oslo"'));
      await expect(office).not.toHaveAttribute('aria-invalid');
    });

    await step(
      'Reset clears the value, the shown text and the error',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
        await waitFor(() =>
          expect(office).toHaveTextContent('Choose an office'),
        );
        await expect(office).not.toHaveTextContent('Oslo');
        await expect(carriers).toHaveTextContent('UPS');
        await expect(office).not.toHaveAttribute('aria-invalid');
      },
    );

    await step('group.disable() disables both triggers', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(office).toBeDisabled());
      await expect(carriers).toBeDisabled();
    });
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-select-template-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const office = canvas.getByRole('combobox', { name: 'Office' });
    const carriers = canvas.getByRole('combobox', { name: 'Carriers' });
    const model = canvas.getByTestId('model');

    await step('ngModel writes the initial list', async () => {
      await waitFor(() => expect(carriers).toHaveTextContent('DHL, FedEx'));
      await expect(carriers).toBeDisabled();
      await expect(model).toHaveTextContent('|false');
    });

    await step(
      'Leaving the closed select empty shows the required error',
      async () => {
        office.focus();
        await userEvent.tab();
        await waitFor(() =>
          expect(office).toHaveAttribute('aria-invalid', 'true'),
        );
      },
    );

    await step('Picking reads the value back', async () => {
      await userEvent.click(office);
      await userEvent.click(
        await canvas.findByRole('option', { name: 'Pune' }),
      );
      await waitFor(() => expect(model).toHaveTextContent('pune|true'));
      await expect(office).not.toHaveAttribute('aria-invalid');
    });
  },
};
