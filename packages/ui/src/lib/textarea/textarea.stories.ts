import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { ElFormError } from '../form-error/form-error';
import { ElLabel } from '../label/label';
import { ElTextarea } from './textarea';

const meta: Meta<ElTextarea> = {
  title: 'Components/Textarea',
  component: ElTextarea,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    resize: {
      control: 'select',
      options: ['none', 'vertical', 'horizontal', 'both'],
    },
    rows: { control: 'number' },
    maxRows: { control: 'number' },
    maxLength: { control: 'number' },
    autosize: { control: 'boolean' },
    showCount: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    error: { control: 'boolean' },
    placeholder: { control: 'text' },
  },
  args: {
    value: '',
    size: 'md',
    resize: 'vertical',
    rows: 3,
    maxRows: 0,
    maxLength: 0,
    autosize: false,
    showCount: false,
    disabled: false,
    readOnly: false,
    error: false,
    placeholder: 'Write a short bio',
    inputId: 'textarea-preview',
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [ElTextarea] },
    template: `<div style="max-width: 28rem">
      <el-textarea
        [(value)]="value"
        [size]="size"
        [resize]="resize"
        [rows]="rows"
        [maxRows]="maxRows"
        [maxLength]="maxLength"
        [autosize]="autosize"
        [showCount]="showCount"
        [disabled]="disabled"
        [readOnly]="readOnly"
        [error]="error"
        [placeholder]="placeholder"
        [inputId]="inputId"
        ariaLabel="Bio"
      />
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<ElTextarea>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Bio' });
    await userEvent.click(field);
    await expect(field).toHaveFocus();
    await userEvent.type(field, 'Line one{enter}Line two');
    await expect(field).toHaveValue('Line one\nLine two');
  },
};

export const WithLabel: Story = {
  render: () => ({
    props: { notes: '' },
    moduleMetadata: { imports: [ElTextarea, ElLabel] },
    template: `<div style="display:flex;flex-direction:column;gap:0.375rem;max-width:28rem">
      <el-label htmlFor="textarea-notes">Delivery notes</el-label>
      <el-textarea [(value)]="notes" inputId="textarea-notes" placeholder="Gate code, floor, or where to leave the parcel" />
    </div>`,
  }),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('textbox', { name: 'Delivery notes' }),
    ).toBeInTheDocument();
  },
};

export const CharacterCount: Story = {
  args: {
    maxLength: 80,
    showCount: true,
    inputId: 'textarea-count',
    placeholder: 'Commit summary',
  },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Bio' });
    await userEvent.type(field, 'Fix tree');
    await expect(
      canvas.getByText('8 / 80', { exact: false }),
    ).toBeInTheDocument();
    await expect(field).toHaveAttribute('maxlength', '80');
    await expect(field.getAttribute('aria-describedby')).toContain(
      'textarea-count-count',
    );
  },
};

export const Autosize: Story = {
  args: {
    autosize: true,
    rows: 2,
    maxRows: 6,
    inputId: 'textarea-autosize',
    placeholder: 'Grows from 2 to 6 rows',
  },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', {
      name: 'Bio',
    }) as HTMLTextAreaElement;
    const before = field.getBoundingClientRect().height;
    await userEvent.type(field, 'one{enter}two{enter}three{enter}four');
    const after = field.getBoundingClientRect().height;
    await expect(after).toBeGreaterThan(before);
    await expect(field.style.resize).toBe('none');
  },
};

export const AutosizeWithInitialValue: Story = {
  args: {
    autosize: true,
    rows: 2,
    maxRows: 6,
    inputId: 'textarea-autosize-initial',
    value: 'Hi Priya,\n\nThe export now includes the tax column.\nCould you run it again?',
  },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', {
      name: 'Bio',
    }) as HTMLTextAreaElement;
    // Sized to the initial text on first render, without typing.
    await expect(field.clientHeight).toBeGreaterThanOrEqual(
      field.scrollHeight - 1,
    );
    await expect(field.style.overflowY).toBe('hidden');
  },
};

export const Sizes: Story = {
  render: () => ({
    props: { sm: '', md: '', lg: '' },
    moduleMetadata: { imports: [ElTextarea] },
    template: `<div style="display:flex;flex-direction:column;gap:1rem;max-width:28rem">
      <el-textarea [(value)]="sm" size="sm" rows="2" placeholder="Small" ariaLabel="Small" />
      <el-textarea [(value)]="md" size="md" rows="2" placeholder="Medium" ariaLabel="Medium" />
      <el-textarea [(value)]="lg" size="lg" rows="2" placeholder="Large" ariaLabel="Large" />
    </div>`,
  }),
};

export const Disabled: Story = {
  args: {
    disabled: true,
    value: 'Locked after submission',
    inputId: 'textarea-disabled',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Bio' })).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: {
    readOnly: true,
    value: 'Shipped on 12 Dec. No further edits.',
    inputId: 'textarea-readonly',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Bio' })).toHaveAttribute(
      'readonly',
    );
  },
};

export const Error: Story = {
  render: () => ({
    props: { reason: '' },
    moduleMetadata: { imports: [ElTextarea, ElLabel, ElFormError] },
    template: `<div style="display:flex;flex-direction:column;gap:0.375rem;max-width:28rem">
      <el-label htmlFor="textarea-reason" required>Reason for refund</el-label>
      <el-textarea [(value)]="reason" inputId="textarea-reason" error required ariaDescribedby="textarea-reason-err" />
      <el-form-error id="textarea-reason-err">Tell us what went wrong</el-form-error>
    </div>`,
  }),
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: /Reason for refund/ });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toBeRequired();
    await expect(field).toHaveAttribute(
      'aria-describedby',
      'textarea-reason-err',
    );
  },
};

/** Unset placeholder and name are left off the native textarea instead of rendering as "null". */
export const NoOptionalAttributes: Story = {
  render: () => ({
    moduleMetadata: { imports: [ElTextarea] },
    template: `<el-textarea ariaLabel="Delivery notes" />`,
  }),
  play: async ({ canvasElement }) => {
    const native = canvasElement.querySelector(
      'textarea',
    ) as HTMLTextAreaElement;
    await expect(native.placeholder).toBe('');
    await expect(native.hasAttribute('placeholder')).toBe(false);
    await expect(native.hasAttribute('name')).toBe(false);
  },
};
