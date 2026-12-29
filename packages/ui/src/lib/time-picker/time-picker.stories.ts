import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElField } from '../field/field';
import { provideElMotion } from '../motion/motion';
import { ElTimePicker } from './time-picker';

const space = 'min-height: 20rem; width: 100%; max-width: 18rem;';

const meta: Meta<ElTimePicker> = {
  title: 'Components/Time Picker',
  component: ElTimePicker,
  argTypes: {
    hourCycle: { control: 'select', options: [undefined, 12, 24] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    step: { control: 'number' },
    seconds: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
  },
  args: {
    value: '14:30',
    hourCycle: 24,
    step: 30,
    min: '08:00',
    max: '18:00',
    seconds: false,
    size: 'md',
    disabled: false,
    readonly: false,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElTimePicker, ElField] },
    template: `<div style="${space}">
      <el-field label="Pickup time" description="Every 30 minutes, 08:00 to 18:00.">
        <el-time-picker
          [(value)]="value"
          [hourCycle]="hourCycle"
          [step]="step"
          [min]="min"
          [max]="max"
          [seconds]="seconds"
          [size]="size"
          [disabled]="disabled"
          [readonly]="readonly"
        />
      </el-field>
      <output data-testid="value">{{ value ?? 'none' }}</output>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElTimePicker>;

export const Default: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const field = canvas.getByRole('combobox', { name: 'Pickup time' });

    await step('The value shows as 24-hour text', async () => {
      await expect(field).toHaveValue('14:30');
      await expect(field).toHaveAttribute('aria-expanded', 'false');
    });

    await step('Alt+Down opens the list with the value selected and in view', async () => {
      await userEvent.click(field);
      await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
      const list = canvas.getByRole('listbox', { name: 'Times' });
      await expect(field).toHaveAttribute('aria-expanded', 'true');
      const selected = canvas.getByRole('option', { selected: true });
      await expect(selected).toHaveTextContent('14:30');
      await expect(field).toHaveAttribute('aria-activedescendant', selected.id);
      await waitFor(() => expect(list.scrollTop).toBeGreaterThan(0));
    });

    await step('Times outside min and max are disabled', async () => {
      await expect(canvas.getByRole('option', { name: '07:30' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      await expect(canvas.getByRole('option', { name: '18:30' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    });

    await step('Down moves through the list and Enter picks the time', async () => {
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
      await expect(field).toHaveValue('15:30');
      await expect(canvas.getByTestId('value')).toHaveTextContent('15:30');
      await expect(field).toHaveAttribute('aria-expanded', 'false');
      await expect(field).toHaveFocus();
    });

    await step('Down stops at the last time inside the range', async () => {
      await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
      for (let i = 0; i < 8; i++) {
        await userEvent.keyboard('{ArrowDown}');
      }
      await userEvent.keyboard('{Enter}');
      await expect(field).toHaveValue('18:00');
    });

    await step('Escape closes the list without picking', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Show times' }));
      await expect(field).toHaveAttribute('aria-expanded', 'true');
      await userEvent.keyboard('{ArrowUp}{Escape}');
      await expect(field).toHaveAttribute('aria-expanded', 'false');
      await expect(field).toHaveValue('18:00');
    });

    await step('Clicking a time picks it', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Show times' }));
      await userEvent.click(canvas.getByRole('option', { name: '09:00' }));
      await expect(field).toHaveValue('09:00');
      await expect(canvas.getByTestId('value')).toHaveTextContent('09:00');
    });
  },
};

export const ArrowKeysChangeTheSegment: Story = {
  name: 'Arrow keys change the segment',
  play: async ({ canvas, userEvent, step }) => {
    const field = canvas.getByRole<HTMLInputElement>('combobox', { name: 'Pickup time' });

    await step('Up in the hours adds an hour and keeps the hours selected', async () => {
      await userEvent.click(field);
      field.setSelectionRange(1, 1);
      await userEvent.keyboard('{ArrowUp}');
      await expect(field).toHaveValue('15:30');
      await expect([field.selectionStart, field.selectionEnd]).toEqual([0, 2]);
      await expect(canvas.getByTestId('value')).toHaveTextContent('15:30');
    });

    await step('Down in the minutes takes a minute and wraps inside the hour', async () => {
      field.setSelectionRange(4, 4);
      await userEvent.keyboard('{ArrowDown}');
      await expect(field).toHaveValue('15:29');
      await expect([field.selectionStart, field.selectionEnd]).toEqual([3, 5]);
      field.setSelectionRange(3, 3);
      await userEvent.keyboard('{ArrowUp}{ArrowUp}');
      await expect(field).toHaveValue('15:31');
    });
  },
};

export const Typing: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const field = canvas.getByRole('combobox', { name: 'Pickup time' });

    await step('Typed 930 becomes 09:30 when the field is left', async () => {
      await userEvent.clear(field);
      await userEvent.type(field, '930');
      await userEvent.tab();
      await expect(field).toHaveValue('09:30');
      await expect(canvas.getByTestId('value')).toHaveTextContent('09:30');
    });

    await step('Text that is not a time keeps the value and shows a message', async () => {
      await userEvent.clear(field);
      await userEvent.type(field, 'noon');
      await userEvent.tab();
      await expect(field).toHaveAttribute('aria-invalid', 'true');
      await expect(field).toHaveAccessibleDescription(
        /noon is not a time\. Use HH:mm\./,
      );
      await expect(canvas.getByTestId('value')).toHaveTextContent('09:30');
    });

    await step('An empty field is null', async () => {
      await userEvent.clear(field);
      await userEvent.tab();
      await expect(canvas.getByTestId('value')).toHaveTextContent('none');
      await expect(field).not.toHaveAttribute('aria-invalid');
    });
  },
};

export const OutOfRange: Story = {
  name: 'Out of range',
  args: { value: '17:00' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElTimePicker] },
    template: `<div style="${space}">
      <el-time-picker ariaLabel="End" [(value)]="value" hourCycle="24" min="08:00" max="18:00" />
      <output data-testid="value">{{ value ?? 'none' }}</output>
    </div>`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const field = canvas.getByRole('combobox', { name: 'End' });

    await step('A typed 19:00 shows an error and keeps the value', async () => {
      await userEvent.clear(field);
      await userEvent.type(field, '19:00{Enter}');
      await expect(field).toHaveAttribute('aria-invalid', 'true');
      await expect(
        canvas.getByText('Choose a time between 08:00 and 18:00.'),
      ).toBeVisible();
      await expect(field).toHaveAccessibleErrorMessage(
        'Choose a time between 08:00 and 18:00.',
      );
      await expect(canvas.getByTestId('value')).toHaveTextContent('17:00');
    });

    await step('A time inside the range clears it', async () => {
      await userEvent.clear(field);
      await userEvent.type(field, '1745{Enter}');
      await expect(field).toHaveValue('17:45');
      await expect(field).not.toHaveAttribute('aria-invalid');
      await expect(
        canvas.queryByText('Choose a time between 08:00 and 18:00.'),
      ).not.toBeInTheDocument();
    });
  },
};

export const TwelveHour: Story = {
  name: '12-hour',
  args: { hourCycle: 12, value: '14:30', min: null, max: null },
  play: async ({ canvas, userEvent, step }) => {
    const field = canvas.getByRole<HTMLInputElement>('combobox', { name: 'Pickup time' });

    await step('The time shows with AM or PM', async () => {
      await expect(field).toHaveValue('02:30 PM');
      await expect(field).toHaveAttribute('placeholder', 'hh:mm AM');
    });

    await step('Up on the period moves 12 hours', async () => {
      await userEvent.click(field);
      field.setSelectionRange(7, 7);
      await userEvent.keyboard('{ArrowDown}');
      await expect(field).toHaveValue('02:30 AM');
      await expect(canvas.getByTestId('value')).toHaveTextContent('02:30');
    });

    await step('Typed "5:15 pm" is read as 17:15', async () => {
      await userEvent.clear(field);
      await userEvent.type(field, '5:15 pm{Enter}');
      await expect(field).toHaveValue('05:15 PM');
      await expect(canvas.getByTestId('value')).toHaveTextContent('17:15');
    });
  },
};

export const LocaleHourCycle: Story = {
  name: 'Hour cycle from the locale',
  render: () => ({
    moduleMetadata: { imports: [ElTimePicker] },
    template: `<div style="${space} display: grid; gap: 0.75rem;">
      <el-time-picker ariaLabel="en-US" locale="en-US" value="18:45" />
      <el-time-picker ariaLabel="de-DE" locale="de-DE" value="18:45" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'en-US' })).toHaveValue('06:45 PM');
    await expect(canvas.getByRole('combobox', { name: 'de-DE' })).toHaveValue('18:45');
  },
};

export const Seconds: Story = {
  args: { seconds: true, value: '14:30:15', step: 15 },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole<HTMLInputElement>('combobox', { name: 'Pickup time' });
    await expect(field).toHaveValue('14:30:15');
    await userEvent.click(field);
    field.setSelectionRange(7, 7);
    await userEvent.keyboard('{ArrowUp}');
    await expect(canvas.getByTestId('value')).toHaveTextContent('14:30:16');
  },
};

export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElTimePicker] },
    template: `<div style="${space} display: grid; gap: 0.75rem;">
      <el-time-picker size="sm" ariaLabel="Small" hourCycle="24" value="09:00" />
      <el-time-picker ariaLabel="Medium" hourCycle="24" value="12:30" />
      <el-time-picker size="lg" ariaLabel="Large" hourCycle="24" value="17:45" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    const small = canvas.getByRole('combobox', { name: 'Small' });
    const large = canvas.getByRole('combobox', { name: 'Large' });
    await expect(small.parentElement?.getBoundingClientRect().height).toBe(32);
    await expect(large.parentElement?.getBoundingClientRect().height).toBe(48);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Pickup time' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Show times' })).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  name: 'Read-only',
  args: { readonly: true },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Pickup time' });
    await userEvent.click(field);
    await userEvent.keyboard('{ArrowUp}{Alt>}{ArrowDown}{/Alt}');
    await expect(field).toHaveValue('14:30');
    await expect(field).toHaveAttribute('aria-expanded', 'false');
  },
};

export const RightToLeft: Story = {
  name: 'Right to left',
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElTimePicker] },
    template: `<div dir="rtl" style="${space}">
      <el-time-picker ariaLabel="Pickup time" [(value)]="value" hourCycle="24" min="08:00" max="18:00" />
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Pickup time' });
    const button = canvas.getByRole('button', { name: 'Show times' });
    await expect(button.getBoundingClientRect().right).toBeLessThan(
      field.getBoundingClientRect().left + 1,
    );
    await userEvent.click(button);
    await expect(canvas.getByRole('listbox')).toBeVisible();
  },
};

export const ReducedMotion: Story = {
  name: 'Reduced motion',
  decorators: [
    applicationConfig({ providers: [provideElMotion({ reducedMotion: 'always' })] }),
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show times' }));
    const list = canvas.getByRole('listbox');
    await expect(list).toBeVisible();
    await expect(canvas.getByRole('option', { selected: true })).toHaveTextContent('14:30');
  },
};
