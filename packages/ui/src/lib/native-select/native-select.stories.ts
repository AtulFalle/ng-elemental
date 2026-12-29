import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
// Storybook loads the tokens globally; the vitest runner does not.
import '../../styles/tokens.scss';
import { ElField } from '../field/field';
import {
  ElNativeSelect,
  groupNativeOptions,
  type ElNativeSelectOption,
} from './native-select';

/** Sample data: shipping options of a fictional shop. */
const SHIPPING: ElNativeSelectOption[] = [
  { value: 'standard', label: 'Standard (3–5 days)' },
  { value: 'express', label: 'Express (1–2 days)' },
  { value: 'pickup-pune', label: 'Pune store', group: 'Pick up' },
  { value: 'pickup-lisbon', label: 'Lisbon store', group: 'Pick up' },
  { value: 'pickup-oslo', label: 'Oslo store (closed)', group: 'Pick up', disabled: true },
];

const meta: Meta<ElNativeSelect> = {
  title: 'Components/Native Select',
  component: ElNativeSelect,
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
  },
  args: { size: 'md', disabled: false, error: false },
  render: (args) => ({
    props: { ...args, options: SHIPPING },
    template: `
      <div style="max-width: 20rem">
        <el-native-select
          [options]="options"
          [size]="size"
          [disabled]="disabled"
          [error]="error"
          placeholder="Choose shipping"
          ariaLabel="Shipping"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElNativeSelect>;

export const Default: Story = {
  play: async ({ canvas, userEvent, step }) => {
    const select = canvas.getByRole('combobox', { name: 'Shipping' }) as HTMLSelectElement;
    await step('It is a real select with groups and the placeholder first', async () => {
      await expect(select.tagName).toBe('SELECT');
      await expect(select.value).toBe('');
      await expect(select.querySelector('optgroup')).toHaveAttribute('label', 'Pick up');
      await expect(canvas.getByRole('option', { name: 'Oslo store (closed)' })).toBeDisabled();
    });
    await step('Choosing an option changes the value', async () => {
      await userEvent.selectOptions(select, 'express');
      await expect(select.value).toBe('express');
    });
  },
};

@Component({
  selector: 'el-native-select-model-story',
  imports: [ElNativeSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; gap: 0.75rem; max-width: 20rem">
      <el-native-select [options]="options" [(value)]="method" ariaLabel="Shipping" />
      <el-native-select [(value)]="country" ariaLabel="Country" placeholder="Choose a country">
        <option value="in">India</option>
        <option value="pt">Portugal</option>
        <optgroup label="Nordics">
          <option value="no">Norway</option>
          <option value="se">Sweden</option>
        </optgroup>
      </el-native-select>
      <button type="button" (click)="method.set('pickup-lisbon')">Set Lisbon</button>
      <output data-testid="value">{{ method() }}|{{ country() }}</output>
    </div>
  `,
})
class ModelStory {
  readonly options = SHIPPING;
  readonly method = signal('express');
  readonly country = signal('se');
}

export const TwoWayAndProjectedOptions: Story = {
  render: () => ({
    moduleMetadata: { imports: [ModelStory] },
    template: `<el-native-select-model-story />`,
  }),
  play: async ({ canvas, userEvent }) => {
    const shipping = canvas.getByRole('combobox', { name: 'Shipping' }) as HTMLSelectElement;
    const country = canvas.getByRole('combobox', { name: 'Country' }) as HTMLSelectElement;
    await expect(shipping.value).toBe('express');
    await expect(country.value).toBe('se');
    await userEvent.click(canvas.getByRole('button', { name: 'Set Lisbon' }));
    await expect(shipping.value).toBe('pickup-lisbon');
    await userEvent.selectOptions(country, 'pt');
    await expect(canvas.getByTestId('value')).toHaveTextContent('pickup-lisbon|pt');
  },
};

export const Sizes: Story = {
  render: () => ({
    props: { options: SHIPPING },
    moduleMetadata: { imports: [ElNativeSelect] },
    template: `
      <div style="display: grid; gap: 0.75rem; max-width: 20rem">
        <el-native-select size="sm" [options]="options" ariaLabel="Small" />
        <el-native-select size="md" [options]="options" ariaLabel="Medium" />
        <el-native-select size="lg" [options]="options" ariaLabel="Large" />
      </div>
    `,
  }),
  play: async ({ canvas }) => {
    const small = canvas.getByRole('combobox', { name: 'Small' });
    const large = canvas.getByRole('combobox', { name: 'Large' });
    await expect(small.getBoundingClientRect().height).toBeLessThan(
      large.getBoundingClientRect().height,
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Shipping' })).toBeDisabled();
  },
};

export const ErrorState: Story = {
  args: { error: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Shipping' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  },
};

@Component({
  selector: 'el-native-select-forms-story',
  imports: [ElNativeSelect, ElField, FormField, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form style="display: grid; gap: 0.75rem; max-width: 20rem" (submit)="$event.preventDefault(); save()">
      <el-field label="Shipping" [error]="message()">
        <el-native-select
          [formField]="order.shipping"
          [options]="options"
          placeholder="Choose shipping"
        />
      </el-field>
      <el-native-select [formControl]="gift" ariaLabel="Gift wrap">
        <option value="none">No gift wrap</option>
        <option value="paper">Paper</option>
      </el-native-select>
      <button type="submit">Save</button>
      <output data-testid="out">{{ model().shipping }}|{{ giftValue() }}</output>
    </form>
  `,
})
class FormsStory {
  readonly options = SHIPPING;
  readonly model = signal({ shipping: '' });
  readonly order = form(this.model, (path) => {
    required(path.shipping, { message: 'Choose how to ship the order.' });
  });
  readonly message = signal('');
  readonly gift = new FormControl('paper');
  readonly giftValue = signal('paper');
  constructor() {
    this.gift.valueChanges.subscribe((v) => this.giftValue.set(v ?? ''));
  }
  save(): void {
    this.order().markAsTouched();
    this.message.set(this.order.shipping().invalid() ? 'Choose how to ship the order.' : '');
  }
}

export const Forms: Story = {
  render: () => ({
    moduleMetadata: { imports: [FormsStory] },
    template: `<el-native-select-forms-story />`,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const shipping = canvas.getByRole('combobox', { name: /Shipping/ }) as HTMLSelectElement;
    await step('The el-field label names the select, and a missing value shows the error', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
      await expect(shipping).toHaveAttribute('aria-invalid', 'true');
      await expect(shipping).toHaveAccessibleDescription(/Choose how to ship/);
    });
    await step('Signal forms and reactive forms read the value', async () => {
      await userEvent.selectOptions(shipping, 'standard');
      const gift = canvas.getByRole('combobox', { name: 'Gift wrap' }) as HTMLSelectElement;
      await expect(gift.value).toBe('paper');
      await userEvent.selectOptions(gift, 'none');
      await expect(canvas.getByTestId('out')).toHaveTextContent('standard|none');
    });
  },
};

export const GroupHelper: Story = {
  name: 'groupNativeOptions helper',
  render: () => ({ template: `<p>groupNativeOptions puts grouped options together.</p>` }),
  play: async () => {
    const blocks = groupNativeOptions(SHIPPING);
    await expect(blocks.map((b) => b.group)).toEqual([null, null, 'Pick up']);
    await expect(blocks[2].options).toHaveLength(3);
  },
};
