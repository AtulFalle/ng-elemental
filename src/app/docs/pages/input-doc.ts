import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { email, form, FormField, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElInput, ElInputPrefix, ElInputSuffix } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-input-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElFormError,
    ElIcon,
    ElInput,
    ElInputPrefix,
    ElInputSuffix,
    ElLabel,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './input-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class InputDocPage {
  protected readonly installTab = signal('cli');

  protected readonly billingEmail = signal('');
  protected readonly workEmail = signal('ana.ruiz@northfield.co');
  protected readonly phoneRaw = signal('+44 20 7946 0958');
  protected readonly website = signal('https://northfield.co');
  protected readonly password = signal('copper-lantern-42');
  protected readonly seats = signal('12');
  protected readonly brandColour = signal('#2563eb');
  protected readonly refund = signal('49.00');
  protected readonly customerSearch = signal('');
  protected readonly phone = signal('');
  protected readonly vat = signal('DE12345');

  private readonly inviteModel = signal({ email: '' });
  protected readonly invite = form(this.inviteModel, (path) => {
    required(path.email, { message: 'Enter an email address.' });
    email(path.email, { message: 'Enter an address like name@company.com.' });
  });
  protected readonly invited = signal('');
  protected readonly inviteError = computed(() => {
    const field = this.invite.email();
    return field.touched() && field.invalid()
      ? (field.errors()[0]?.message ?? '')
      : '';
  });

  protected sendInvite(event: Event): void {
    event.preventDefault();
    this.invite().markAsTouched();
    const first = this.invite().errorSummary()[0];
    if (first) {
      first.fieldTree().focusBoundControl();
      return;
    }
    this.invited.set(this.inviteModel().email);
  }

  protected readonly vatInvalid = computed(
    () => !/^[A-Z]{2}\d{8,12}$/.test(this.vat().trim()),
  );

  protected readonly heroCode = `<el-label htmlFor="billing-email">Billing email</el-label>
<el-input
  [(value)]="billingEmail"
  type="email"
  autocomplete="email"
  placeholder="accounts@northfield.co"
  inputId="billing-email"
/>`;

  protected readonly addCode = `npx @ng-elemental/cli add input`;

  protected readonly manualFilesCode = `ui/input/input.ts
ui/input/input.html
ui/input/input.scss`;

  protected readonly importSnippet = `import { ElInput } from './ui/input/input';`;

  protected readonly usageSnippet = `<el-input [(value)]="companyName" inputId="company-name" ariaLabel="Company name" />`;

  protected readonly typesCode = `<el-label htmlFor="work-email">Work email</el-label>
<el-input [(value)]="workEmail" type="email" autocomplete="email" inputId="work-email" />

<el-label htmlFor="phone">Phone</el-label>
<el-input [(value)]="phone" type="tel" autocomplete="tel" inputId="phone" />

<el-label htmlFor="website">Company website</el-label>
<el-input [(value)]="website" type="url" autocomplete="url" inputId="website" />

<el-label htmlFor="password">Password</el-label>
<el-input [(value)]="password" type="password" autocomplete="new-password" inputId="password" />

<el-label htmlFor="seats">Seats</el-label>
<el-input [(value)]="seats" type="number" inputId="seats" />

<el-label htmlFor="brand-colour">Brand colour</el-label>
<el-input [(value)]="brandColour" type="color" inputId="brand-colour" />`;

  protected readonly prefixCode = `<el-label htmlFor="refund">Refund amount (EUR)</el-label>
<el-input [(value)]="refund" type="number" inputId="refund">
  <span elInputPrefix aria-hidden="true">€</span>
  <span elInputSuffix aria-hidden="true">EUR</span>
</el-input>

<el-input
  [(value)]="query"
  type="search"
  placeholder="Name, email or invoice number"
  ariaLabel="Search customers"
>
  <el-icon elInputPrefix name="search" size="sm" />
</el-input>`;

  protected readonly maskCode = `<el-label htmlFor="phone">Phone for delivery updates</el-label>
<el-input
  [(value)]="phone"
  type="tel"
  mask="(000) 000-0000"
  placeholder="(415) 555-0132"
  inputId="phone"
/>`;

  protected readonly validationCode = `<el-label htmlFor="vat" required>VAT number</el-label>
<el-input
  [(value)]="vat"
  [error]="vatInvalid()"
  [ariaDescribedby]="vatInvalid() ? 'vat-error' : ''"
  placeholder="DE123456789"
  inputId="vat"
/>
@if (vatInvalid()) {
  <el-form-error id="vat-error">
    Start with the 2-letter country code, then 8 to 12 digits.
  </el-form-error>
}

// component
vatInvalid = computed(() => !/^[A-Z]{2}\\d{8,12}$/.test(this.vat().trim()));`;

  protected readonly formCode = `<form novalidate (submit)="send($event)">
  <el-label htmlFor="invite" required>Invite by email</el-label>
  <el-input
    [formField]="invite.email"
    type="email"
    inputId="invite"
    [ariaDescribedby]="error() ? 'invite-error' : ''"
  />
  @if (error(); as message) {
    <el-form-error id="invite-error">{{ message }}</el-form-error>
  }
  <el-button type="submit" size="sm">Send invite</el-button>
</form>

// component
import { email, form, FormField, required } from '@angular/forms/signals';

model = signal({ email: '' });
invite = form(this.model, (path) => {
  required(path.email, { message: 'Enter an email address.' });
  email(path.email, { message: 'Enter an address like name@company.com.' });
});
error = computed(() => {
  const field = this.invite.email();
  return field.touched() && field.invalid() ? field.errors()[0]?.message ?? '' : '';
});

send(event: Event) {
  event.preventDefault();
  this.invite().markAsTouched();
  // Focus the first invalid field
  this.invite().errorSummary()[0]?.fieldTree().focusBoundControl();
}`;

  protected readonly otherFormsCode = `<!-- Reactive forms -->
<form [formGroup]="team">
  <el-input formControlName="email" type="email" ariaLabel="Invite by email" />
</form>

<!-- Template-driven forms -->
<form>
  <el-input name="email" [(ngModel)]="email" required type="email" ariaLabel="Invite by email" />
</form>`;

  protected readonly statesCode = `<el-label htmlFor="invoice">Invoice number</el-label>
<el-input value="INV-2026-0418" readOnly inputId="invoice" />

<el-label htmlFor="currency">Currency (set by the workspace)</el-label>
<el-input value="EUR" disabled inputId="currency" />`;

  protected readonly sizesCode = `<el-input size="sm" placeholder="Small" ariaLabel="Small" />
<el-input size="md" placeholder="Medium" ariaLabel="Medium" />
<el-input size="lg" placeholder="Large" ariaLabel="Large" />`;

  protected readonly scopedTokensCode = `.invoice-toolbar {
  --el-input-min-height: 2.25rem;
  --el-radius-xs: 0;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description:
        'The text in the field, including mask literals. Bind with [(value)].',
    },
    {
      name: 'type',
      type: "'text' | 'email' | 'password' | 'tel' | 'url' | 'search' | 'number' | 'color'",
      default: "'text'",
      description: 'Native input type. color renders a square swatch.',
    },
    {
      name: 'mask',
      type: 'string',
      default: "''",
      description:
        '0 = digit, A = letter, * = either; other characters are literals. Ignored for number and color.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Height 2, 2.5 or 3 rem, with matching text size.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "''",
      description: 'Native placeholder. Not a replacement for a label.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Sets native disabled: no focus, no edits, not submitted.',
    },
    {
      name: 'readOnly',
      type: 'boolean',
      default: 'false',
      description: 'Sets native readonly: focusable and selectable, no edits.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Error border and aria-invalid="true" now, whatever the form says.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Native required. Forms set it from their required rule or validator.',
    },
    {
      name: 'invalid, touched, dirty',
      type: 'boolean',
      default: 'false',
      description:
        'Set by Angular forms. The error state shows when the control is invalid and touched.',
    },
    {
      name: 'errors',
      type: 'readonly ElInputError[]',
      default: '[]',
      description:
        'Validation errors from signal forms, each with a kind and an optional message.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      default: 'false',
      description: 'Same as readOnly; the name signal forms bind.',
    },
    {
      name: 'inputId',
      type: 'string',
      default: "''",
      description: 'id of the native input, for <el-label htmlFor>.',
    },
    {
      name: 'name',
      type: 'string',
      default: "''",
      description: 'name submitted with a native <form>.',
    },
    {
      name: 'autocomplete',
      type: 'string',
      default: "''",
      description: 'Native autocomplete token, for example email or new-password.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Accessible name when there is no visible label.',
    },
    {
      name: 'ariaLabelledby',
      type: 'string',
      default: "''",
      description: 'Ids of elements that name the field. Wins over ariaLabel.',
    },
    {
      name: 'ariaDescribedby',
      type: 'string',
      default: "''",
      description: 'Ids of help or error text read after the name.',
    },
    {
      name: 'role, ariaExpanded, ariaControls, ariaActivedescendant, ariaAutocomplete, ariaBusy',
      type: 'string | boolean | null',
      default: '—',
      description: 'Passed to the native input, for comboboxes built on it.',
    },
  ];
}
