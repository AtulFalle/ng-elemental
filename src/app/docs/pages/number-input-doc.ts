import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, max, min, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElNumberInput } from '@ng-elemental/ui/number-input/number-input';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const SEAT_PRICE = 12;

@Component({
  selector: 'app-number-input-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElField,
    ElNumberInput,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './number-input-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class NumberInputDocPage {
  protected readonly installTab = signal('cli');

  protected readonly seats = signal<number | null>(5);
  protected readonly monthly = computed(() => {
    const seats = this.seats();
    return seats === null
      ? 'Enter a number of seats.'
      : `${seats} × $${SEAT_PRICE} = $${seats * SEAT_PRICE} a month`;
  });

  protected readonly price = signal<number | null>(1299.5);
  protected readonly euro: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: 'EUR',
  };

  protected readonly weight = signal<number | null>(2.4);
  protected readonly kilograms: Intl.NumberFormatOptions = {
    style: 'unit',
    unit: 'kilogram',
  };

  private readonly orderModel = signal<{ licences: number | null }>({
    licences: null,
  });
  protected readonly order = form(this.orderModel, (path) => {
    required(path.licences, { message: 'Enter how many licences you need.' });
    min(path.licences, 1);
    max(path.licences, 500, {
      message: 'For more than 500 licences, contact sales.',
    });
  });
  protected readonly ordered = signal('');

  protected placeOrder(event: Event): void {
    event.preventDefault();
    this.order().markAsTouched();
    if (this.order().valid()) {
      this.ordered.set(`Ordered ${this.orderModel().licences} licences.`);
    } else {
      this.order().errorSummary()[0]?.fieldTree().focusBoundControl();
    }
  }

  protected readonly heroCode = `<el-field label="Seats" description="Between 1 and 50. You can change it every month.">
  <el-number-input [min]="1" [max]="50" [(value)]="seats" />
</el-field>
<p>{{ seats() }} × $12 = {{ seats() * 12 }} a month</p>

// seats = signal<number | null>(5);`;

  protected readonly addCode = `npx @ng-elemental/cli add number-input`;

  protected readonly manualFilesCode = `ui/number-input/number-input.ts
ui/number-input/number-input.html
ui/number-input/number-input.scss`;

  protected readonly importSnippet = `import { ElNumberInput } from './ui/number-input/number-input';`;

  protected readonly usageSnippet = `<el-number-input ariaLabel="Quantity" [min]="0" [(value)]="quantity" />`;

  protected readonly localeCode = `<el-field label="Preis">
  <el-number-input
    locale="de-DE"
    [formatOptions]="{ style: 'currency', currency: 'EUR' }"
    [precision]="2"
    [step]="0.5"
    [min]="0"
    [(value)]="price"
  />
</el-field>`;

  protected readonly decimalsCode = `<el-field label="Parcel weight" description="Rounded to 100 g.">
  <el-number-input
    [formatOptions]="{ style: 'unit', unit: 'kilogram' }"
    [step]="0.1"
    [precision]="1"
    [min]="0.1"
    [max]="30"
    [(value)]="weight"
  />
</el-field>`;

  protected readonly formCode = `<el-field label="Licences" description="From 1 to 500.">
  <el-number-input [formField]="order.licences" />
</el-field>

// orderModel = signal<{ licences: number | null }>({ licences: null });
// order = form(this.orderModel, (path) => {
//   required(path.licences, { message: 'Enter how many licences you need.' });
//   min(path.licences, 1);
//   max(path.licences, 500, { message: 'For more than 500 licences, contact sales.' });
// });`;

  protected readonly otherFormsCode = `<!-- Reactive forms: quantity = new FormControl<number | null>(1) -->
<el-number-input ariaLabel="Quantity" [formControl]="quantity" [min]="1" />

<!-- Template-driven forms -->
<el-number-input ariaLabel="Quantity" [(ngModel)]="quantity" name="quantity" />`;

  protected readonly sizesCode = `<el-number-input size="sm" ariaLabel="Rows per page" [buttons]="false" [(value)]="rows" />
<el-number-input ariaLabel="Copies" [(value)]="copies" />
<el-number-input size="lg" ariaLabel="Guests" [(value)]="guests" />`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'number | null (model)',
      default: 'null',
      description:
        'The number; null when the field is empty. Two-way with [(value)], and what Angular forms read and write.',
    },
    {
      name: 'min',
      type: 'number | null',
      default: 'null',
      description: 'Lowest value. Typed values below it become it on blur.',
    },
    {
      name: 'max',
      type: 'number | null',
      default: 'null',
      description: 'Highest value.',
    },
    {
      name: 'step',
      type: 'number',
      default: '1',
      description:
        'Size of one step for the arrow keys and buttons, counted from min. Page Up and Page Down step ten.',
    },
    {
      name: 'precision',
      type: 'number | null',
      default: 'null',
      description: 'Decimals kept and shown. Null keeps what is typed.',
    },
    {
      name: 'locale',
      type: 'string',
      default: "''",
      description:
        "Locale for the decimal sign, digits and format. Empty uses the app's LOCALE_ID.",
    },
    {
      name: 'formatOptions',
      type: 'Intl.NumberFormatOptions',
      default: '{}',
      description:
        'How the number is shown when the field is not focused, e.g. a currency or a unit.',
    },
    {
      name: 'buttons',
      type: 'boolean',
      default: 'true',
      description: 'Shows the − and + buttons.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Height 32, 40 or 48 px.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "''",
      description: 'Shown while the field is empty.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Set by forms, or by you.',
    },
    {
      name: 'readOnly',
      type: 'boolean',
      default: 'false',
      description: 'Can be read and selected but not changed.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Native required; el-field marks the label.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Shows the error state now, whatever the form says.',
    },
    {
      name: 'invalid, touched, dirty, errors',
      type: '',
      default: '',
      description:
        'Set by Angular forms. The error state shows once the field is invalid and was left.',
    },
    {
      name: 'inputId, name, ariaLabel, ariaLabelledby, ariaDescribedby',
      type: 'string',
      default: "''",
      description:
        'Passed to the native input. Inside el-field the id and descriptions come from the field.',
    },
    {
      name: 'decreaseLabel, increaseLabel',
      type: 'string',
      default: "'Decrease', 'Increase'",
      description: 'Names of the − and + buttons.',
    },
  ];
}
