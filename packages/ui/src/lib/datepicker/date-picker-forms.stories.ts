import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';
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
  minDate,
  required,
} from '@angular/forms/signals';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElDatePicker } from './date-picker';

/** The local calendar day of a date, so a test can see if a time zone moved it. */
function localDay(date: Date | null | undefined): string {
  if (!date) {
    return 'none';
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const formStyle =
  'display: grid; gap: 0.75rem; max-width: 22rem; min-height: 34rem; align-content: start';

interface Booking {
  checkIn: Date | null;
}

@Component({
  selector: 'el-date-picker-signal-form-story',
  imports: [ElDatePicker, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate (submit)="$event.preventDefault(); send()" [style]="style">
      <el-date-picker
        [formField]="booking.checkIn"
        ariaLabel="Check-in date, required"
        placeholder="Pick a day"
      />
      <ul data-testid="errors">
        @for (error of booking.checkIn().errors(); track error.kind) {
          <li>{{ error.kind }}: {{ error.message }}</li>
        }
      </ul>
      <label
        ><input type="checkbox" (change)="locked.set(!locked())" /> Lock
        check-in</label
      >
      <button type="submit">Send</button>
      <output data-testid="model">{{ day(model().checkIn) }}</output>
    </form>
  `,
})
class SignalFormStory {
  readonly style = formStyle;
  readonly day = localDay;
  readonly locked = signal(false);
  readonly model = signal<Booking>({ checkIn: null });
  readonly booking = form(this.model, (path) => {
    required(path.checkIn, { message: 'Pick a check-in day' });
    minDate(path.checkIn, new Date(2026, 0, 1), {
      message: 'Bookings open on 1 January 2026',
    });
    disabled(path.checkIn, () => this.locked());
  });

  send(): void {
    this.booking().markAsTouched();
    this.booking().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

@Component({
  selector: 'el-date-picker-reactive-form-story',
  imports: [ElDatePicker, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate [formGroup]="booking" (ngSubmit)="send()" [style]="style">
      <el-date-picker
        formControlName="checkIn"
        ariaLabel="Check-in date, required"
        placeholder="Pick a day"
        #checkIn
      />
      <button type="submit">Send</button>
      <button type="button" (click)="booking.reset()">Reset</button>
      <button type="button" (click)="setDstDay()">Set 29 March</button>
      <button type="button" (click)="booking.disable()">Lock</button>
      <output data-testid="model"
        >{{ day(booking.controls.checkIn.value) }}|{{
          booking.controls.checkIn.errors?.['parse'] ? 'parse' : ''
        }}</output
      >
    </form>
  `,
})
class ReactiveFormStory {
  readonly style = formStyle;
  readonly day = localDay;
  readonly booking = new FormGroup({
    checkIn: new FormControl<Date | null>(null, Validators.required),
  });
  private readonly checkIn = viewChild.required<ElDatePicker>('checkIn');

  setDstDay(): void {
    // The day clocks change in much of Europe: a date-only value must stay on the 29th.
    this.booking.controls.checkIn.setValue(new Date(2026, 2, 29));
  }

  send(): void {
    this.booking.markAllAsTouched();
    if (this.booking.controls.checkIn.invalid) {
      this.checkIn().focus();
    }
  }
}

@Component({
  selector: 'el-date-picker-template-form-story',
  imports: [ElDatePicker, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate #f="ngForm" [style]="style">
      <el-date-picker
        name="checkIn"
        [(ngModel)]="checkIn"
        required
        ariaLabel="Check-in date, required"
      />
      <el-date-picker
        name="checkOut"
        [(ngModel)]="checkOut"
        [disabled]="true"
        ariaLabel="Check-out date"
      />
      <output data-testid="model">{{ day(checkIn) }}|{{ f.valid }}</output>
    </form>
  `,
})
class TemplateFormStory {
  readonly style = formStyle;
  readonly day = localDay;
  checkIn: Date | null = null;
  checkOut: Date | null = new Date(2026, 5, 12);
}

const meta: Meta = {
  title: 'Components/Date Picker/Forms',
  decorators: [applicationConfig({ providers: [provideElMotion()] })],
};

export default meta;
type Story = StoryObj;

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-date-picker-signal-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: /^Check-in date/ });
    const model = canvas.getByTestId('model');
    const errors = canvas.getByTestId('errors');

    await step('Opening the panel does not mark it touched', async () => {
      await userEvent.click(trigger);
      await waitFor(() =>
        expect(trigger).toHaveAttribute('aria-expanded', 'true'),
      );
      await expect(trigger).not.toHaveAttribute('aria-invalid');
    });

    await step('Closing it empty shows the required error', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() =>
        expect(trigger).toHaveAttribute('aria-invalid', 'true'),
      );
      await expect(trigger).toHaveFocus();
      await expect(errors).toHaveTextContent('required');
    });

    await step(
      'Text that is not a date is a parse error, not null',
      async () => {
        await userEvent.click(trigger);
        const panel = await canvas.findByRole('dialog');
        const fields = within(panel);
        await userEvent.type(fields.getByLabelText('Day'), '31');
        await userEvent.type(fields.getByLabelText('Month'), '02');
        await userEvent.type(fields.getByLabelText('Year'), '2026');
        await userEvent.click(model);
        await waitFor(() => expect(errors).toHaveTextContent('parse'));
        await expect(errors).toHaveTextContent('31-02-2026 is not a date');
        await expect(trigger).toHaveTextContent('31-02-2026');
        await expect(model).toHaveTextContent('none');
      },
    );

    await step(
      'A real date writes the local day and clears the errors',
      async () => {
        await userEvent.click(trigger);
        const panel = await canvas.findByRole('dialog');
        const day = within(panel).getByLabelText('Day');
        await userEvent.clear(day);
        await userEvent.type(day, '28');
        await userEvent.click(model);
        await waitFor(() =>
          expect(model).toHaveTextContent('2026-02-28 00:00'),
        );
        await expect(trigger).toHaveTextContent('28-02-2026');
        await expect(errors).toBeEmptyDOMElement();
        await expect(trigger).not.toHaveAttribute('aria-invalid');
      },
    );

    await step('minDate() reaches the calendar', async () => {
      await userEvent.click(trigger);
      const panel = await canvas.findByRole('dialog');
      const fields = within(panel);
      const year = fields.getByLabelText('Year');
      await userEvent.clear(year);
      await userEvent.type(year, '2025');
      await userEvent.click(model);
      // A day before the minimum is not taken: the fields go back to the value.
      await waitFor(() => expect(model).toHaveTextContent('2026-02-28 00:00'));
    });

    await step('Disabled comes from the form', async () => {
      await userEvent.click(
        canvas.getByRole('checkbox', { name: 'Lock check-in' }),
      );
      await expect(trigger).toBeDisabled();
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-date-picker-reactive-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: /^Check-in date/ });
    const model = canvas.getByTestId('model');

    await step(
      'Submit marks it touched and focuses the invalid picker',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(trigger).toHaveAttribute('aria-invalid', 'true');
      },
    );

    await step('A date set by the form stays on its day', async () => {
      await userEvent.click(
        canvas.getByRole('button', { name: 'Set 29 March' }),
      );
      await waitFor(() => expect(trigger).toHaveTextContent('29-03-2026'));
      await expect(model).toHaveTextContent('2026-03-29 00:00|');
      await expect(trigger).not.toHaveAttribute('aria-invalid');
    });

    await step(
      'Picking a day in the calendar writes local midnight',
      async () => {
        await userEvent.click(trigger);
        const panel = await canvas.findByRole('dialog');
        const grid = within(panel).getByRole('grid');
        const days = within(grid).getAllByRole('gridcell', { name: '30' });
        const inMonth = days.find(
          (day) => !day.classList.contains('el-calendar__day--outside'),
        );
        await userEvent.click(inMonth as HTMLElement);
        await waitFor(() =>
          expect(model).toHaveTextContent('2026-03-30 00:00|'),
        );
        await expect(trigger).toHaveFocus();
      },
    );

    await step('Text that is not a date reaches errors as parse', async () => {
      await userEvent.click(trigger);
      const panel = await canvas.findByRole('dialog');
      const month = within(panel).getByLabelText('Month');
      await userEvent.clear(month);
      await userEvent.type(month, '13');
      await userEvent.keyboard('{Escape}');
      await waitFor(() =>
        expect(model).toHaveTextContent('2026-03-30 00:00|parse'),
      );
      await expect(trigger).toHaveTextContent('30-13-2026');
      await expect(trigger).toHaveAttribute('aria-invalid', 'true');
    });

    await step(
      'Reset clears the value, the shown text and the error',
      async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
        await waitFor(() => expect(trigger).toHaveTextContent('Pick a day'));
        await expect(model).toHaveTextContent('none|');
        await expect(trigger).not.toHaveAttribute('aria-invalid');
      },
    );

    await step('group.disable() disables the trigger', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Lock' }));
      await waitFor(() => expect(trigger).toBeDisabled());
    });
  },
};

export const TemplateDrivenForms: Story = {
  name: 'Template-driven forms',
  render: () => ({
    moduleMetadata: { imports: [TemplateFormStory] },
    template: `<el-date-picker-template-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const checkIn = canvas.getByRole('button', { name: /^Check-in date/ });
    const checkOut = canvas.getByRole('button', { name: /^Check-out date/ });
    const model = canvas.getByTestId('model');

    await step('ngModel writes the initial date', async () => {
      await waitFor(() => expect(checkOut).toHaveTextContent('12-06-2026'));
      await expect(checkOut).toBeDisabled();
      await expect(model).toHaveTextContent('none|false');
    });

    await step('Leaving the closed picker empty shows the error', async () => {
      checkIn.focus();
      await userEvent.tab();
      await waitFor(() =>
        expect(checkIn).toHaveAttribute('aria-invalid', 'true'),
      );
    });

    await step('Typing a date reads the value back', async () => {
      await userEvent.click(checkIn);
      const panel = await canvas.findByRole('dialog');
      const fields = within(panel);
      await userEvent.type(fields.getByLabelText('Day'), '05');
      await userEvent.type(fields.getByLabelText('Month'), '11');
      await userEvent.type(fields.getByLabelText('Year'), '2026');
      await userEvent.keyboard('{Escape}');
      await waitFor(() =>
        expect(model).toHaveTextContent('2026-11-05 00:00|true'),
      );
      await expect(checkIn).not.toHaveAttribute('aria-invalid');
    });
  },
};
