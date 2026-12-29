import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';
import { ElField } from '../field/field';
import { ElDateTimePicker } from './date-time-picker';

const space = 'min-height: 26rem; width: 100%; max-width: 22rem;';

/** The local date and time of a value, so a test can see if a time zone moved it. */
function stamp(date: Date | null | undefined): string {
  if (!date) {
    return 'none';
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const meta: Meta<ElDateTimePicker> = {
  title: 'Components/Time Picker/Date and time',
  component: ElDateTimePicker,
  argTypes: {
    hourCycle: { control: 'select', options: [undefined, 12, 24] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    step: { control: 'number' },
    disabled: { control: 'boolean' },
  },
  args: {
    value: new Date(2027, 0, 12, 14, 30),
    hourCycle: 24,
    step: 30,
    locale: 'en-GB',
    size: 'md',
    disabled: false,
  },
  render: (args) => ({
    props: { ...args, stamp },
    moduleMetadata: { imports: [ElDateTimePicker] },
    template: `<div style="${space}">
      <el-date-time-picker
        ariaLabel="Delivery"
        [(value)]="value"
        [hourCycle]="hourCycle"
        [step]="step"
        [locale]="locale"
        [min]="min"
        [max]="max"
        [size]="size"
        [disabled]="disabled"
      />
      <output data-testid="value">{{ stamp(value) }}</output>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElDateTimePicker>;

const dayCell = (panel: HTMLElement, label: string) =>
  Array.from(panel.querySelectorAll<HTMLElement>('.el-calendar__day')).find(
    (cell) =>
      cell.textContent?.trim() === label &&
      !cell.classList.contains('el-calendar__day--outside'),
  ) as HTMLElement;

export const Default: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: /^Delivery, / });

    await step('The trigger shows the date and time', async () => {
      await expect(trigger).toHaveTextContent('12 Jan 2027, 14:30');
    });

    await step('Opening shows the calendar and the times, value in view', async () => {
      await userEvent.click(trigger);
      const panel = canvas.getByRole('dialog', { name: 'Delivery' });
      await expect(within(panel).getByRole('grid')).toBeVisible();
      const list = within(panel).getByRole('listbox', { name: 'Times' });
      await expect(
        within(list).getByRole('option', { selected: true }),
      ).toHaveTextContent('14:30');
      await waitFor(() => expect(list.scrollTop).toBeGreaterThan(0));
    });

    await step('Picking a day keeps the time and moves focus to the times', async () => {
      const panel = canvas.getByRole('dialog', { name: 'Delivery' });
      await userEvent.click(dayCell(panel, '20'));
      await expect(canvas.getByTestId('value')).toHaveTextContent('2027-01-20 14:30');
      await waitFor(() =>
        expect(within(panel).getByRole('listbox', { name: 'Times' })).toHaveFocus(),
      );
    });

    await step('Arrow keys and Enter pick a time and close the panel', async () => {
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
      await expect(canvas.getByTestId('value')).toHaveTextContent('2027-01-20 15:30');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toHaveFocus();
    });

    await step('Escape closes without changing the value', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await userEvent.keyboard('{Escape}');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(canvas.getByTestId('value')).toHaveTextContent('2027-01-20 15:30');
    });
  },
};

export const Empty: Story = {
  args: { value: null },
  play: async ({ canvas, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: /^Delivery, / });
    await expect(trigger).toHaveTextContent('Select date and time');

    await step('A day alone does not set the value; a time then does', async () => {
      await userEvent.click(trigger);
      const panel = canvas.getByRole('dialog', { name: 'Delivery' });
      const grid = within(panel).getByRole('grid');
      const first = grid.querySelector<HTMLElement>(
        '.el-calendar__day:not(.el-calendar__day--outside)',
      ) as HTMLElement;
      await userEvent.click(first);
      await expect(canvas.getByTestId('value')).toHaveTextContent('none');
      await userEvent.click(within(panel).getByRole('option', { name: '09:00' }));
      await expect(canvas.getByTestId('value')).toHaveTextContent(/ 09:00$/);
    });
  },
};

export const TwelveHour: Story = {
  name: '12-hour',
  args: { hourCycle: 12, locale: 'en-US' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^Delivery, / })).toHaveTextContent(
      'Jan 12, 2027, 02:30 PM',
    );
  },
};

export const MinAndMax: Story = {
  name: 'Min and max',
  args: {
    value: new Date(2027, 0, 12, 14, 30),
    min: new Date(2027, 0, 12, 9, 0),
    max: new Date(2027, 0, 20, 17, 0),
  },
  play: async ({ canvas, userEvent, step }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Delivery, / }));
    const panel = canvas.getByRole('dialog', { name: 'Delivery' });

    await step('On the first day, times before min are disabled', async () => {
      await expect(within(panel).getByRole('option', { name: '08:30' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      await expect(
        within(panel).getByRole('option', { name: '09:00' }),
      ).not.toHaveAttribute('aria-disabled');
    });

    await step('Days outside the range are disabled', async () => {
      await expect(dayCell(panel, '11')).toBeDisabled();
      await expect(dayCell(panel, '21')).toBeDisabled();
    });

    await step('On the last day, times after max are disabled', async () => {
      await userEvent.click(dayCell(panel, '20'));
      await expect(within(panel).getByRole('option', { name: '17:30' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      await expect(canvas.getByTestId('value')).toHaveTextContent('2027-01-20 14:30');
    });
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^Delivery, / })).toBeDisabled();
  },
};

export const Narrow: Story = {
  name: 'Narrow screen',
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: (args) => ({
    props: { ...args, stamp },
    moduleMetadata: { imports: [ElDateTimePicker] },
    template: `<div style="width: 20rem; min-height: 40rem;">
      <el-date-time-picker ariaLabel="Delivery" [(value)]="value" hourCycle="24" locale="en-GB" />
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Delivery, / }));
    await expect(canvas.getByRole('listbox', { name: 'Times' })).toBeVisible();
  },
};

export const InAField: Story = {
  name: 'In a field',
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElDateTimePicker, ElField] },
    template: `<div style="${space}">
      <el-field label="Delivery" error="Pick a slot on a weekday.">
        <el-date-time-picker [(value)]="value" hourCycle="24" locale="en-GB" />
      </el-field>
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Delivery 12 Jan 2027, 14:30' });
    await expect(trigger).toHaveAttribute('aria-invalid', 'true');
    await expect(trigger).toHaveAccessibleErrorMessage('Pick a slot on a weekday.');
    await userEvent.click(trigger);
    await expect(canvas.getByRole('dialog', { name: 'Delivery' })).toBeVisible();
  },
};
