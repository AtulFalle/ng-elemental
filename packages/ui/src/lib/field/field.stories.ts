import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ElInput } from '../input/input';
import { ElTextarea } from '../textarea/textarea';
import { ElCheckbox } from '../checkbox/checkbox';
import { ElField } from './field';
import { ElFieldset } from './fieldset';
import { provideElFieldMessages } from './field.token';

const meta: Meta<ElField> = {
  title: 'Components/Field',
  component: ElField,
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    layout: { control: 'select', options: ['vertical', 'horizontal'] },
    required: { control: 'boolean' },
    error: { control: 'text' },
  },
  args: {
    label: 'Work email',
    description: 'We send the invoice here.',
    layout: 'vertical',
    required: false,
    error: '',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElField, ElInput] },
    template: `
      <div style="max-width: 28rem">
        <el-field [label]="label" [description]="description" [layout]="layout" [required]="required" [error]="error">
          <el-input type="email" autocomplete="email" />
        </el-field>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElField>;

export const Default: Story = {
  play: async ({ canvas, canvasElement, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Work email' });

    await step(
      'The label points at the input without an id in the template',
      async () => {
        const label = canvasElement.querySelector('label') as HTMLLabelElement;
        await expect(input.id).not.toBe('');
        await expect(label.htmlFor).toBe(input.id);
      },
    );

    await step('The description is read with the input', async () => {
      await expect(input).toHaveAccessibleDescription(
        'We send the invoice here.',
      );
      await expect(input).not.toHaveAttribute('aria-errormessage');
      await expect(input).not.toHaveAttribute('aria-invalid');
    });
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    const mark = canvasElement.querySelector('.el-field__required');
    await expect(mark).toHaveTextContent('*');
    await expect(mark).toHaveAttribute('aria-hidden', 'true');
  },
};

export const WithError: Story = {
  name: 'Error from the app',
  args: { error: 'This address is already on another account.' },
  play: async ({ canvas, canvasElement, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Work email' });
    await step(
      'The error marks the input invalid and is its error message',
      async () => {
        const error = canvasElement.querySelector(
          '.el-field__error',
        ) as HTMLElement;
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(input).toHaveAttribute('aria-errormessage', error.id);
        await expect(input.getAttribute('aria-describedby')).toContain(
          error.id,
        );
        await expect(input).toHaveAccessibleDescription(
          'We send the invoice here. This address is already on another account.',
        );
        await expect(canvasElement.querySelector('el-input')).toHaveClass(
          'el-input--error',
        );
      },
    );
  },
};

export const Horizontal: Story = {
  args: { layout: 'horizontal' },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElField, ElInput, ElTextarea] },
    template: `
      <div style="display: grid; gap: 1rem; max-width: 40rem">
        <el-field label="Company" layout="horizontal">
          <el-input autocomplete="organization" />
        </el-field>
        <el-field label="VAT number" description="Starts with the country code, such as DE." layout="horizontal">
          <el-input />
        </el-field>
        <el-field label="Notes for the courier" layout="horizontal">
          <el-textarea [rows]="3" />
        </el-field>
      </div>`,
  }),
  play: async ({ canvas, canvasElement, step }) => {
    await step(
      'Label and control sit side by side on a wide container',
      async () => {
        const field = canvasElement.querySelector('el-field') as HTMLElement;
        const label = field.querySelector('label') as HTMLElement;
        const control = field.querySelector('el-input') as HTMLElement;
        await expect(field).toHaveClass('el-field--horizontal');
        await expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(
          control.getBoundingClientRect().left,
        );
      },
    );
    await step('A textarea is labelled the same way', async () => {
      await expect(
        canvas.getByRole('textbox', { name: 'Notes for the courier' }),
      ).toBeVisible();
    });
  },
};

export const HorizontalNarrow: Story = {
  name: 'Horizontal, narrow container',
  render: () => ({
    moduleMetadata: { imports: [ElField, ElInput] },
    template: `
      <div style="width: 18rem">
        <el-field label="Company" layout="horizontal"><el-input /></el-field>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector('label') as HTMLElement;
    const control = canvasElement.querySelector('el-input') as HTMLElement;
    await expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      control.getBoundingClientRect().top + 1,
    );
  },
};

export const Fieldset: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElField, ElFieldset, ElInput, ElCheckbox] },
    template: `
      <div style="display: grid; gap: 2rem; max-width: 28rem">
        <el-fieldset legend="Delivery address" description="Where the parcel goes. We can't deliver to PO boxes.">
          <el-field label="Street and number"><el-input autocomplete="street-address" /></el-field>
          <el-field label="Postcode"><el-input autocomplete="postal-code" /></el-field>
        </el-fieldset>
        <el-fieldset legend="Delivery days" required error="Pick at least one day.">
          <el-checkbox>Monday</el-checkbox>
          <el-checkbox>Wednesday</el-checkbox>
          <el-checkbox>Friday</el-checkbox>
        </el-fieldset>
      </div>`,
  }),
  play: async ({ canvas, step }) => {
    await step(
      'Each fieldset is a named group with its description',
      async () => {
        const address = canvas.getByRole('group', { name: 'Delivery address' });
        await expect(address).toHaveAccessibleDescription(
          "Where the parcel goes. We can't deliver to PO boxes.",
        );
        await expect(
          canvas.getByRole('textbox', { name: 'Postcode' }),
        ).toBeVisible();
      },
    );
    await step(
      'A group error is read when focus enters the group',
      async () => {
        const days = canvas.getByRole('group', { name: 'Delivery days' });
        await expect(days).toHaveAccessibleDescription(
          'Pick at least one day.',
        );
      },
    );
  },
};

export const FieldsetDisabled: Story = {
  name: 'Fieldset, disabled',
  render: () => ({
    moduleMetadata: { imports: [ElField, ElFieldset, ElInput] },
    template: `
      <div style="max-width: 28rem">
        <el-fieldset legend="Billing address" description="Same as the delivery address." disabled>
          <el-field label="Street and number"><el-input /></el-field>
        </el-fieldset>
      </div>`,
  }),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Street and number' }),
    ).toBeDisabled();
  },
};

export const CustomMessages: Story = {
  name: 'Messages for the whole app',
  decorators: [
    applicationConfig({
      providers: [provideElFieldMessages({ required: 'Pflichtfeld' })],
    }),
  ],
  render: () => ({
    moduleMetadata: { imports: [ElField, ElInput] },
    props: { errors: [{ kind: 'required' }] },
    template: `
      <div style="max-width: 28rem">
        <el-field label="Firma">
          <el-input [invalid]="true" [touched]="true" [errors]="errors" />
        </el-field>
      </div>`,
  }),
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Firma' });
    await waitFor(() =>
      expect(input).toHaveAccessibleDescription('Pflichtfeld'),
    );
  },
};

export const Rtl: Story = {
  name: 'Right to left',
  render: () => ({
    moduleMetadata: { imports: [ElField, ElInput] },
    template: `
      <div dir="rtl" style="max-width: 40rem; display: grid; gap: 1rem">
        <el-field label="البريد الإلكتروني" description="نرسل الفاتورة إلى هنا." required>
          <el-input type="email" />
        </el-field>
        <el-field label="الشركة" layout="horizontal"><el-input /></el-field>
      </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('textbox', { name: 'الشركة' })).toBeVisible();
    const fields = canvasElement.querySelectorAll('el-field');
    const label = fields[1].querySelector('label') as HTMLElement;
    const control = fields[1].querySelector('el-input') as HTMLElement;
    await expect(label.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      control.getBoundingClientRect().right,
    );
  },
};
