import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { form, FormField, required } from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElAutocomplete,
  ElAutocompleteEmpty,
  ElAutocompleteItem,
  ElAutocompleteLoading,
} from '@ng-elemental/ui/autocomplete/autocomplete';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import { ElFormError } from '@ng-elemental/ui/form-error/form-error';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElInputPrefix, ElInputSuffix } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElProgressCircle } from '@ng-elemental/ui/progress/progress-circle';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-autocomplete-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElAutocomplete,
    ElAutocompleteItem,
    ElAutocompleteEmpty,
    ElAutocompleteLoading,
    ElAvatar,
    ElBadge,
    ElFormError,
    ElIcon,
    ElInputPrefix,
    ElInputSuffix,
    ElLabel,
    ElProgressCircle,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './autocomplete-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class AutocompleteDocPage {
  protected readonly installTab = signal('cli');

  protected readonly country = signal('');
  protected readonly slotsCountry = signal('');
  protected readonly slotsQuery = signal('');
  protected readonly userId = signal('');
  protected readonly userQuery = signal('');
  protected readonly busy = signal(false);
  protected readonly people = [
    { id: 'priya', name: 'Priya Nair', initials: 'PN', team: 'Billing' },
    { id: 'tomas', name: 'Tomás Ortega', initials: 'TO', team: 'Onboarding' },
    { id: 'hannah', name: 'Hannah Becker', initials: 'HB', team: 'Billing' },
    { id: 'marco', name: 'Marco Bellini', initials: 'MB', team: 'Platform' },
  ];
  protected readonly asyncResults = signal(this.people);
  protected readonly errorCountry = signal('');

  protected readonly airports = [
    { value: 'BOM', label: 'Mumbai (BOM)' },
    { value: 'FRA', label: 'Frankfurt (FRA)' },
    { value: 'LIS', label: 'Lisbon (LIS)' },
    { value: 'OSL', label: 'Oslo (OSL)' },
    { value: 'YYZ', label: 'Toronto (YYZ)' },
  ];
  private readonly tripModel = signal({ from: 'FRA', to: '' });
  protected readonly trip = form(this.tripModel, (path) => {
    required(path.to, { message: 'Pick a destination from the list.' });
  });
  protected readonly searched = signal('');
  protected readonly toError = computed(() => {
    const field = this.trip.to();
    return field.touched() && field.invalid() ? (field.errors()[0]?.message ?? '') : '';
  });

  protected searchFlights(event: Event): void {
    event.preventDefault();
    this.trip().markAsTouched();
    const first = this.trip().errorSummary()[0];
    if (first) {
      first.fieldTree().focusBoundControl();
      return;
    }
    const { from, to } = this.tripModel();
    this.searched.set(`Searching flights from ${from} to ${to}.`);
  }

  protected resetTrip(): void {
    this.trip().reset({ from: 'FRA', to: '' });
    this.searched.set('');
  }

  protected readonly countries = [
    { value: 'in', label: 'India' },
    { value: 'us', label: 'United States' },
    { value: 'gb', label: 'United Kingdom' },
    { value: 'jp', label: 'Japan' },
    { value: 'br', label: 'Brazil' },
    { value: 'de', label: 'Germany' },
    { value: 'fr', label: 'France' },
    { value: 'au', label: 'Australia' },
  ] as const;

  protected onUserQuery(next: string): void {
    this.userQuery.set(next);
    this.busy.set(true);
    window.setTimeout(() => {
      const q = next.trim().toLowerCase();
      this.asyncResults.set(
        this.people.filter((person) =>
          person.name.toLowerCase().includes(q),
        ),
      );
      this.busy.set(false);
    }, 400);
  }

  protected clearCountry(): void {
    this.slotsCountry.set('');
    this.slotsQuery.set('');
  }

  protected readonly addCode = `npx @ng-elemental/cli add autocomplete`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add input icon`;

  protected readonly manualFilesCode = `ui/autocomplete/autocomplete.ts
ui/autocomplete/autocomplete.html
ui/autocomplete/autocomplete.scss
ui/autocomplete/autocomplete-item.ts
ui/autocomplete/autocomplete-item.html
ui/autocomplete/autocomplete-item.scss
ui/autocomplete/autocomplete-empty.ts
ui/autocomplete/autocomplete-loading.ts
ui/autocomplete/autocomplete.token.ts`;

  protected readonly importSnippet = `import { ElAutocomplete, ElAutocompleteItem } from './ui/autocomplete/autocomplete';`;

  protected readonly usageSnippet = `<el-autocomplete [(value)]="country" placeholder="Start typing" ariaLabel="Country">
  <el-autocomplete-item value="in" label="India">India</el-autocomplete-item>
  <el-autocomplete-item value="jp" label="Japan">Japan</el-autocomplete-item>
</el-autocomplete>`;

  protected readonly heroCode = `<el-label htmlFor="country">Billing country</el-label>
<el-autocomplete
  inputId="country"
  [(value)]="country"
  placeholder="Start typing"
  ariaLabel="Billing country"
>
  @for (c of countries; track c.value) {
    <el-autocomplete-item [value]="c.value" [label]="c.label">{{ c.label }}</el-autocomplete-item>
  }
</el-autocomplete>`;

  protected readonly asyncCode = `<el-autocomplete
  inputId="assignee"
  [(value)]="userId"
  [query]="query()"
  (queryChange)="search($event)"
  [filter]="false"
  [loading]="busy()"
  placeholder="Search the team"
  ariaLabel="Assign ticket to"
>
  <el-icon elInputPrefix name="search" size="sm" />
  <el-progress-circle elAutocompleteLoading size="sm" indeterminate aria-label="Searching" />
  <ng-template elAutocompleteEmpty let-query>
    <p>Nobody called "{{ query }}"</p>
  </ng-template>
  @for (person of results(); track person.id) {
    <el-autocomplete-item [value]="person.id" [label]="person.name">
      <el-avatar [initials]="person.initials" alt="" size="sm" />
      {{ person.name }}
      <el-badge [content]="person.team" color="neutral" />
    </el-autocomplete-item>
  }
</el-autocomplete>

// component
query = signal('');
busy = signal(false);
results = signal<Person[]>([]);

async search(text: string): Promise<void> {
  this.query.set(text);
  this.busy.set(true);
  const people = await this.team.find(text);
  if (text !== this.query()) return; // an older answer came in late
  this.results.set(people);
  this.busy.set(false);
}`;

  protected readonly slotsCode = `<el-autocomplete
  inputId="ship-to"
  [(value)]="country"
  [(query)]="query"
  placeholder="Any country"
  ariaLabel="Ship to"
>
  <el-icon elInputPrefix name="search" size="sm" />
  <button elInputSuffix type="button" class="clear" aria-label="Clear country" (click)="clear()">
    <el-icon name="x" size="sm" />
  </button>
  @for (c of countries; track c.value) {
    <el-autocomplete-item [value]="c.value" [label]="c.label">{{ c.label }}</el-autocomplete-item>
  }
</el-autocomplete>

// component
clear(): void {
  this.country.set('');
  this.query.set('');
}`;

  protected readonly formCode = `<form novalidate (submit)="search($event)">
  <el-label htmlFor="to" required>To</el-label>
  <el-autocomplete
    [formField]="trip.to"
    inputId="to"
    ariaLabel="To"
    [ariaDescribedby]="toError() ? 'to-error' : ''"
  >
    @for (a of airports; track a.value) {
      <el-autocomplete-item [value]="a.value" [label]="a.label">{{ a.label }}</el-autocomplete-item>
    }
  </el-autocomplete>
  @if (toError(); as message) {
    <el-form-error id="to-error">{{ message }}</el-form-error>
  }
  <el-button type="submit" size="sm">Search flights</el-button>
</form>

// component
import { form, FormField, required } from '@angular/forms/signals';

model = signal({ from: 'FRA', to: '' });
trip = form(this.model, (path) => {
  required(path.to, { message: 'Pick a destination from the list.' });
});
toError = computed(() => {
  const field = this.trip.to();
  return field.touched() && field.invalid() ? field.errors()[0]?.message ?? '' : '';
});

search(event: Event) {
  event.preventDefault();
  this.trip().markAsTouched();
  // Focus the first invalid field
  this.trip().errorSummary()[0]?.fieldTree().focusBoundControl();
}`;

  protected readonly otherFormsCode = `<!-- Reactive forms -->
<form [formGroup]="trip">
  <el-autocomplete formControlName="to" ariaLabel="To">…</el-autocomplete>
</form>

<!-- Template-driven forms -->
<form>
  <el-autocomplete name="to" [(ngModel)]="to" required ariaLabel="To">…</el-autocomplete>
</form>`;

  protected readonly errorCode = `<el-label htmlFor="tax" required>Tax residence</el-label>
<el-autocomplete
  inputId="tax"
  [(value)]="country"
  [error]="!country()"
  [ariaDescribedby]="country() ? '' : 'tax-error'"
  ariaLabel="Tax residence"
>
  …
</el-autocomplete>
@if (!country()) {
  <el-form-error id="tax-error">Pick a country from the list.</el-form-error>
}`;

  protected readonly scopedTokensCode = `.checkout-panel {
  --el-color-primary-container: var(--el-color-info-container);
  --el-radius-xs: 0;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description: 'The value of the picked option. Bind [(value)].',
    },
    {
      name: 'query',
      type: 'string',
      default: "''",
      description:
        'Text in the field. Bind [(query)] when you search yourself.',
    },
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description:
        'Whether the list is open. Bind [(open)].',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Field size, the same as Input.',
    },
    {
      name: 'placeholder',
      type: 'string',
      default: "''",
      description: 'Shown while the field is empty.',
    },
    {
      name: 'inputId',
      type: 'string',
      default: "''",
      description: 'Id of the input, for htmlFor on el-label.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Locks the field.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Error border and aria-invalid now, whatever the form says.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Native required. Forms set it from their required rule or validator.',
    },
    {
      name: 'readonly',
      type: 'boolean',
      default: 'false',
      description: 'The text cannot change and the list does not open.',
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
      type: 'readonly ElAutocompleteError[]',
      default: '[]',
      description:
        'Validation errors from signal forms, each with a kind and an optional message.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description:
        'Shows elAutocompleteLoading and sets aria-busy.',
    },
    {
      name: 'filter',
      type: 'boolean',
      default: 'true',
      description:
        'Hides options whose label does not contain the text. Turn it off when you search yourself.',
    },
    {
      name: 'ariaLabel / ariaLabelledby / ariaDescribedby',
      type: 'string',
      default: "''",
      description: 'Accessible name and description. ariaLabel also names the list.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: 'required',
      description: 'Goes into value when the option is picked.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description:
        'Text for filtering and for the field after picking. Falls back to value.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'The option is greyed out and skipped by the arrow keys.',
    },
  ];
}
