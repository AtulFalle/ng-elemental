import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElField } from '@ng-elemental/ui/field/field';
import {
  ElNativeSelect,
  type ElNativeSelectOption,
} from '@ng-elemental/ui/native-select/native-select';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

/** Sample data: shipping options of a fictional shop. */
const SHIPPING: ElNativeSelectOption[] = [
  { value: 'standard', label: 'Standard (3–5 days)' },
  { value: 'express', label: 'Express (1–2 days)' },
  { value: 'pickup-pune', label: 'Pune store', group: 'Pick up' },
  { value: 'pickup-lisbon', label: 'Lisbon store', group: 'Pick up' },
  { value: 'pickup-oslo', label: 'Oslo store (closed)', group: 'Pick up', disabled: true },
];

@Component({
  selector: 'app-native-select-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElField,
    ElNativeSelect,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './native-select-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class NativeSelectDocPage {
  protected readonly installTab = signal('cli');
  protected readonly shipping = SHIPPING;
  protected readonly method = signal('express');
  protected readonly country = signal('');

  private readonly orderModel = signal({ shipping: '' });
  protected readonly order = form(this.orderModel, (path) => {
    required(path.shipping, { message: 'Choose how to ship the order.' });
  });
  protected readonly placed = signal('');
  protected readonly shippingError = computed(() => {
    const field = this.order.shipping();
    return field.touched() && field.invalid() ? (field.errors()[0]?.message ?? '') : '';
  });

  protected placeOrder(event: Event): void {
    event.preventDefault();
    this.order().markAsTouched();
    const first = this.order().errorSummary()[0];
    if (first) {
      first.fieldTree().focusBoundControl();
      return;
    }
    this.placed.set(`Order placed with ${this.orderModel().shipping} shipping.`);
  }

  protected readonly heroCode = `<el-field label="Shipping">
  <el-native-select [options]="shipping" [(value)]="method" />
</el-field>

// component
shipping: ElNativeSelectOption[] = [
  { value: 'standard', label: 'Standard (3–5 days)' },
  { value: 'express', label: 'Express (1–2 days)' },
  { value: 'pickup-pune', label: 'Pune store', group: 'Pick up' },
  { value: 'pickup-oslo', label: 'Oslo store (closed)', group: 'Pick up', disabled: true },
];
method = signal('express');`;

  protected readonly addCode = `npx @ng-elemental/cli add native-select`;
  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon field`;
  protected readonly manualFilesCode = `ui/native-select/native-select.ts
ui/native-select/native-select.html
ui/native-select/native-select.scss`;
  protected readonly importSnippet = `import { ElNativeSelect } from './ui/native-select/native-select';`;

  protected readonly projectedCode = `<el-native-select [(value)]="country" placeholder="Choose a country" ariaLabel="Country">
  <option value="in">India</option>
  <option value="pt">Portugal</option>
  <optgroup label="Nordics">
    <option value="no">Norway</option>
    <option value="se">Sweden</option>
  </optgroup>
</el-native-select>`;

  protected readonly sizesCode = `<el-native-select size="sm" [options]="shipping" placeholder="Choose shipping" ariaLabel="Small" />
<el-native-select size="md" [options]="shipping" placeholder="Choose shipping" ariaLabel="Medium" />
<el-native-select size="lg" [options]="shipping" placeholder="Choose shipping" ariaLabel="Large" />
<el-native-select disabled [options]="shipping" placeholder="Choose shipping" ariaLabel="Disabled" />`;

  protected readonly formCode = `<form novalidate (submit)="place($event)">
  <el-field label="Shipping" required [error]="shippingError()">
    <el-native-select [formField]="order.shipping" [options]="shipping" placeholder="Choose shipping" />
  </el-field>
  <el-button type="submit" size="sm">Place order</el-button>
</form>

// component
model = signal({ shipping: '' });
order = form(this.model, (path) => {
  required(path.shipping, { message: 'Choose how to ship the order.' });
});`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description: 'The selected option value. Bind with [(value)] or a form; null selects the placeholder.',
    },
    {
      name: 'options',
      type: 'ElNativeSelectOption[]',
      default: '[]',
      description:
        '{ value, label, disabled?, group? }. Consecutive options with the same group go in one <optgroup>. Projected <option> and <optgroup> elements follow them.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "''",
      description: 'A first option with an empty value. With required it is disabled, so it cannot be picked again. Without a placeholder, an empty value shows a blank select.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Height, padding and text size, the same as el-select.',
    },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Sets disabled on the <select>.' },
    { name: 'required', type: 'boolean', default: 'false', description: 'Sets required on the <select>.' },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Shows the error border and sets aria-invalid now, whatever the form says.',
    },
    {
      name: 'invalid, touched, dirty, errors',
      type: 'boolean / ElNativeSelectError[]',
      default: 'false / []',
      description: 'Set by Angular forms. The error state shows once the control is invalid and touched.',
    },
    { name: 'inputId', type: 'string', default: "''", description: 'Id of the <select>. Inside el-field the field supplies it.' },
    { name: 'name, autocomplete', type: 'string', default: "''", description: 'Native attributes of the <select>.' },
    { name: 'ariaLabel', type: 'string', default: '—', description: 'Names the select when there is no visible label.' },
    { name: 'ariaLabelledby, ariaDescribedby', type: 'string', default: "''", description: 'Ids of a label and of help or error text.' },
  ];
}
