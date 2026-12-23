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
  type ValidationErrors,
} from '@angular/forms';
import { disabled, form, FormField, validate } from '@angular/forms/signals';
// Storybook loads the tokens globally; the vitest runner does not, and the
// durations come from them.
import '../../styles/tokens.scss';
import { provideElMotion } from '../motion/motion';
import { ElDateRangePicker, type ElDateRange } from './date-range-picker';

function localDay(date: Date | null | undefined): string {
  if (!date) {
    return 'none';
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function localRange(range: ElDateRange | null | undefined): string {
  return `${localDay(range?.start)}..${localDay(range?.end)}`;
}

/** Both ends are needed; a reactive forms validator for the range value. */
function bothEnds(control: {
  value: ElDateRange | null;
}): ValidationErrors | null {
  const value = control.value;
  return value?.start && value?.end ? null : { required: true };
}

const formStyle =
  'display: grid; gap: 0.75rem; max-width: 22rem; min-height: 40rem; align-content: start';

@Component({
  selector: 'el-date-range-picker-signal-form-story',
  imports: [ElDateRangePicker, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate (submit)="$event.preventDefault(); send()" [style]="style">
      <el-date-range-picker
        [formField]="trip.dates"
        ariaLabel="Trip dates, required"
        placeholder="Pick the trip dates"
      />
      <ul data-testid="errors">
        @for (error of trip.dates().errors(); track error.kind) {
          <li>{{ error.kind }}: {{ error.message }}</li>
        }
      </ul>
      <label
        ><input type="checkbox" (change)="locked.set(!locked())" /> Lock
        dates</label
      >
      <button type="submit">Send</button>
      <output data-testid="model">{{ range(model().dates) }}</output>
    </form>
  `,
})
class SignalFormStory {
  readonly style = formStyle;
  readonly range = localRange;
  readonly locked = signal(false);
  readonly model = signal<{ dates: ElDateRange }>({
    dates: { start: null, end: null },
  });
  readonly trip = form(this.model, (path) => {
    validate(path.dates, ({ value }) =>
      value().start && value().end
        ? undefined
        : { kind: 'required', message: 'Pick both days' },
    );
    disabled(path.dates, () => this.locked());
  });

  send(): void {
    this.trip().markAsTouched();
    this.trip().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

@Component({
  selector: 'el-date-range-picker-reactive-form-story',
  imports: [ElDateRangePicker, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate [formGroup]="trip" (ngSubmit)="send()" [style]="style">
      <el-date-range-picker
        formControlName="dates"
        ariaLabel="Trip dates, required"
        placeholder="Pick the trip dates"
        #dates
      />
      <button type="submit">Send</button>
      <button type="button" (click)="trip.reset()">Reset</button>
      <button type="button" (click)="trip.disable()">Lock</button>
      <output data-testid="model"
        >{{ range(trip.controls.dates.value) }}|{{
          trip.controls.dates.errors?.['parse'] ? 'parse' : ''
        }}</output
      >
    </form>
  `,
})
class ReactiveFormStory {
  readonly style = formStyle;
  readonly range = localRange;
  readonly trip = new FormGroup({
    dates: new FormControl<ElDateRange | null>(
      { start: new Date(2026, 9, 26), end: new Date(2026, 9, 28) },
      bothEnds,
    ),
  });
  private readonly dates = viewChild.required<ElDateRangePicker>('dates');

  send(): void {
    this.trip.markAllAsTouched();
    if (this.trip.controls.dates.invalid) {
      this.dates().focus();
    }
  }
}

@Component({
  selector: 'el-date-range-picker-template-form-story',
  imports: [ElDateRangePicker, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate #f="ngForm" [style]="style">
      <el-date-range-picker
        name="dates"
        [(ngModel)]="dates"
        ariaLabel="Trip dates"
      />
      <output data-testid="model">{{ range(dates) }}|{{ f.dirty }}</output>
    </form>
  `,
})
class TemplateFormStory {
  readonly style = formStyle;
  readonly range = localRange;
  dates: ElDateRange = { start: new Date(2026, 3, 3), end: null };
}

const meta: Meta = {
  title: 'Components/Date Range Picker/Forms',
  decorators: [applicationConfig({ providers: [provideElMotion()] })],
};

export default meta;
type Story = StoryObj;

async function typeBound(
  panel: HTMLElement,
  userEvent: {
    clear: (el: Element) => Promise<void>;
    type: (el: Element, text: string) => Promise<void>;
  },
  bound: 'Start' | 'End',
  [day, month, year]: [string, string, string],
): Promise<void> {
  const fields = within(panel);
  for (const [label, text] of [
    [`${bound} day`, day],
    [`${bound} month`, month],
    [`${bound} year`, year],
  ] as const) {
    const field = fields.getByLabelText(label);
    await userEvent.clear(field);
    await userEvent.type(field, text);
  }
}

export const SignalForms: Story = {
  name: 'Signal forms',
  render: () => ({
    moduleMetadata: { imports: [SignalFormStory] },
    template: `<el-date-range-picker-signal-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: /^Trip dates/ });
    const model = canvas.getByTestId('model');
    const errors = canvas.getByTestId('errors');

    await step('Opening and closing it empty shows the error', async () => {
      await userEvent.click(trigger);
      await waitFor(() =>
        expect(trigger).toHaveAttribute('aria-expanded', 'true'),
      );
      await expect(trigger).not.toHaveAttribute('aria-invalid');
      await userEvent.keyboard('{Escape}');
      await waitFor(() =>
        expect(trigger).toHaveAttribute('aria-invalid', 'true'),
      );
      await expect(trigger).toHaveFocus();
    });

    await step('An end that is not a date is a parse error', async () => {
      await userEvent.click(trigger);
      const panel = await canvas.findByRole('dialog');
      await typeBound(panel, userEvent, 'Start', ['10', '08', '2026']);
      await typeBound(panel, userEvent, 'End', ['32', '08', '2026']);
      await userEvent.click(model);
      await waitFor(() =>
        expect(errors).toHaveTextContent(
          'The end date 32-08-2026 is not a date',
        ),
      );
      await expect(trigger).toHaveTextContent('10-08-2026 – 32-08-2026');
      // The start was a date, so it is already in the model.
      await expect(model).toHaveTextContent('2026-08-10..none');
    });

    await step('Fixing it writes both local days', async () => {
      await userEvent.click(trigger);
      const panel = await canvas.findByRole('dialog');
      await typeBound(panel, userEvent, 'End', ['14', '08', '2026']);
      await userEvent.click(model);
      await waitFor(() =>
        expect(model).toHaveTextContent('2026-08-10..2026-08-14'),
      );
      await expect(errors).toBeEmptyDOMElement();
      await expect(trigger).not.toHaveAttribute('aria-invalid');
    });

    await step('Disabled comes from the form', async () => {
      await userEvent.click(
        canvas.getByRole('checkbox', { name: 'Lock dates' }),
      );
      await expect(trigger).toBeDisabled();
    });
  },
};

export const ReactiveForms: Story = {
  name: 'Reactive forms',
  render: () => ({
    moduleMetadata: { imports: [ReactiveFormStory] },
    template: `<el-date-range-picker-reactive-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: /^Trip dates/ });
    const model = canvas.getByTestId('model');

    await step('The initial range shows in the trigger', async () => {
      await waitFor(() =>
        expect(trigger).toHaveTextContent('26-10-2026 – 28-10-2026'),
      );
    });

    await step(
      'Picking two days in the calendar writes the range',
      async () => {
        await userEvent.click(trigger);
        const panel = await canvas.findByRole('dialog');
        const [october] = within(panel).getAllByRole('grid');
        const pick = (name: string) =>
          within(october)
            .getAllByRole('gridcell', { name })
            .find(
              (day) => !day.classList.contains('el-calendar__day--outside'),
            );
        await userEvent.click(pick('24') as HTMLElement);
        await userEvent.click(pick('31') as HTMLElement);
        await waitFor(() =>
          expect(model).toHaveTextContent('2026-10-24..2026-10-31|'),
        );
        await expect(trigger).toHaveFocus();
      },
    );

    await step('Reset writes null, read as an empty range', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() =>
        expect(trigger).toHaveTextContent('Pick the trip dates'),
      );
      await expect(model).toHaveTextContent('none..none|');
    });

    await step(
      'A start that is not a date reaches errors as parse',
      async () => {
        await userEvent.click(trigger);
        const panel = await canvas.findByRole('dialog');
        await typeBound(panel, userEvent, 'Start', ['29', '02', '2026']);
        await userEvent.keyboard('{Escape}');
        await waitFor(() => expect(model).toHaveTextContent('|parse'));
        await expect(trigger).toHaveAttribute('aria-invalid', 'true');
      },
    );

    await step('Reset also clears the typed text', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() =>
        expect(trigger).toHaveTextContent('Pick the trip dates'),
      );
      await expect(trigger).not.toHaveTextContent('29-02-2026');
      await expect(model).toHaveTextContent('none..none|');
      await expect(trigger).not.toHaveAttribute('aria-invalid');
    });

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
    template: `<el-date-range-picker-template-form-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: /^Trip dates/ });
    const model = canvas.getByTestId('model');

    await step('ngModel writes the half-filled range', async () => {
      await waitFor(() => expect(trigger).toHaveTextContent('03-04-2026'));
      await expect(model).toHaveTextContent('2026-04-03..none|false');
    });

    await step('Typing the end reads the range back', async () => {
      await userEvent.click(trigger);
      const panel = await canvas.findByRole('dialog');
      await typeBound(panel, userEvent, 'End', ['06', '04', '2026']);
      await userEvent.keyboard('{Escape}');
      await waitFor(() =>
        expect(model).toHaveTextContent('2026-04-03..2026-04-06|true'),
      );
    });
  },
};
