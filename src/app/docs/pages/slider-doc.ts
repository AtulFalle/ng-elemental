import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  form,
  FormField,
  max,
  minError,
  validate,
} from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElSlider } from '@ng-elemental/ui/slider/slider';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-slider-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    RouterLink,
    FormField,
    ElButton,
    ElFormError,
    ElSlider,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './slider-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class SliderDocPage {
  protected readonly installTab = signal('cli');

  protected readonly limit = signal(4500);
  protected readonly minAmount = signal(500);
  protected readonly maxAmount = signal(3200);
  protected readonly seats = signal(20);

  private readonly planModel = signal({ seats: 1 });
  protected readonly plan = form(this.planModel, (path) => {
    max(path.seats, 50);
    validate(path.seats, ({ value }) =>
      value() < 2
        ? minError(2, { message: 'A team plan needs at least 2 seats.' })
        : undefined,
    );
  });
  protected readonly planUpdated = signal(false);
  protected readonly seatsError = computed(() => {
    const field = this.plan.seats();
    return field.touched() && field.invalid()
      ? (field.errors()[0]?.message ?? '')
      : '';
  });

  protected updatePlan(event: Event): void {
    event.preventDefault();
    this.plan().markAsTouched();
    const first = this.plan().errorSummary()[0];
    if (first) {
      this.planUpdated.set(false);
      first.fieldTree().focusBoundControl();
      return;
    }
    this.planUpdated.set(true);
  }

  protected readonly formCode = `<form novalidate (submit)="update($event)">
  <el-slider [formField]="plan.seats" showValue ariaLabel="Seats on the team plan" />
  @if (error(); as message) {
    <el-form-error>{{ message }}</el-form-error>
  }
  <el-button type="submit" size="sm">Update plan</el-button>
</form>

// component
import { form, FormField, max, minError, validate } from '@angular/forms/signals';

model = signal({ seats: 1 });
plan = form(this.model, (path) => {
  max(path.seats, 50); // also sets the slider's max
  validate(path.seats, ({ value }) =>
    value() < 2 ? minError(2, { message: 'A team plan needs at least 2 seats.' }) : undefined,
  );
});
error = computed(() => {
  const field = this.plan.seats();
  return field.touched() && field.invalid() ? field.errors()[0]?.message ?? '' : '';
});

update(event: Event) {
  event.preventDefault();
  this.plan().markAsTouched();
  // Focus the first invalid field
  this.plan().errorSummary()[0]?.fieldTree().focusBoundControl();
}`;

  protected readonly otherFormsCode = `<!-- Reactive forms -->
<form [formGroup]="plan">
  <el-slider formControlName="seats" [max]="50" ariaLabel="Seats on the team plan" />
</form>

<!-- Template-driven forms -->
<form>
  <el-slider name="volume" [(ngModel)]="volume" [step]="10" ariaLabel="Volume" />
</form>`;
  protected readonly discount = signal(25);

  protected readonly addCode = `npx @ng-elemental/cli add slider`;

  protected readonly manualFilesCode = `ui/slider/slider.ts
ui/slider/slider.html
ui/slider/slider.scss
ui/slider/slider-utils.ts`;

  protected readonly importSnippet = `import { ElSlider } from './ui/slider/slider';`;

  protected readonly usageSnippet = `<el-slider [(value)]="volume" ariaLabel="Volume" />`;

  protected readonly heroCode = `<el-slider
  [(value)]="limit"
  [min]="500"
  [max]="10000"
  [step]="500"
  ariaLabel="Credit limit in euros"
/>`;

  protected readonly rangeCode = `<el-slider
  range
  [(start)]="minAmount"
  [(end)]="maxAmount"
  [max]="5000"
  [step]="50"
  showValue
  ariaLabelStart="Lowest invoice amount"
  ariaLabelEnd="Highest invoice amount"
/>`;

  protected readonly stepCode = `<el-slider
  [(value)]="seats"
  [min]="5"
  [max]="50"
  [step]="5"
  showTicks
  showValue
  ariaLabel="Seats"
/>`;

  protected readonly statesCode = `<el-slider [(value)]="value" size="sm" ariaLabel="Small" />
<el-slider [(value)]="value" ariaLabel="Medium" />
<el-slider [(value)]="value" size="lg" ariaLabel="Large" />

<el-slider [value]="40" disabled ariaLabel="Discount, locked by the contract" />

<el-slider [(value)]="discount" [error]="discount() > 20" ariaLabel="Discount in percent" />
@if (discount() > 20) {
  <el-form-error>Discounts over 20% need approval.</el-form-error>
}`;

  protected readonly scopedTokensCode = `.pricing-panel {
  --el-color-primary: var(--el-color-success);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'number',
      default: '0',
      description: 'The value with one thumb. Bind [(value)].',
    },
    {
      name: 'start',
      type: 'number',
      default: '0',
      description: 'The lower thumb of a range. Bind [(start)].',
    },
    {
      name: 'end',
      type: 'number',
      default: '100',
      description: 'The upper thumb of a range. Bind [(end)].',
    },
    {
      name: 'min',
      type: 'number',
      default: '0',
      description: 'Lowest value. If max is not above min, the slider uses 0 to 100.',
    },
    {
      name: 'max',
      type: 'number',
      default: '100',
      description: 'Highest value.',
    },
    {
      name: 'step',
      type: 'number',
      default: '1',
      description: 'Distance between values. Zero and negative numbers count as 1.',
    },
    {
      name: 'range',
      type: 'boolean',
      default: 'false',
      description: 'Two thumbs, bound to start and end.',
    },
    {
      name: 'showTicks',
      type: 'boolean',
      default: 'false',
      description: 'A mark per step, at most about 25.',
    },
    {
      name: 'showValue',
      type: 'boolean',
      default: 'false',
      description: 'The number above each thumb.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Track thickness and thumb diameter.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off the pointer and the keyboard.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description:
        'Fill and thumb border in --el-color-error and aria-invalid on the thumbs now, whatever the form says.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      default: 'false',
      description: 'The thumbs can be focused but not moved. Sets aria-readonly.',
    },
    {
      name: 'invalid, touched, dirty',
      type: 'boolean',
      default: 'false',
      description:
        'Set by Angular forms. The error state shows when the slider is invalid and touched.',
    },
    {
      name: 'errors',
      type: 'readonly ElSliderError[]',
      default: '[]',
      description:
        'Validation errors from signal forms, each with a kind and an optional message.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Value'",
      description: 'Accessible name for the single thumb.',
    },
    {
      name: 'ariaLabelStart',
      type: 'string',
      default: "'Minimum value'",
      description: 'Accessible name for the range lower thumb.',
    },
    {
      name: 'ariaLabelEnd',
      type: 'string',
      default: "'Maximum value'",
      description: 'Accessible name for the range upper thumb.',
    },
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description: 'Sets aria-orientation only. The track is always horizontal.',
    },
  ];
}
