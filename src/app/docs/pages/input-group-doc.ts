import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  disabled,
  form,
  FormField,
  pattern,
  required,
} from '@angular/forms/signals';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElField } from '@ng-elemental/ui/field/field';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElInput } from '@ng-elemental/ui/input/input';
import {
  ElInputGroup,
  ElInputGroupAddon,
} from '@ng-elemental/ui/input-group/input-group';
import { ElSelect } from '@ng-elemental/ui/select/select';
import { ElSelectItem } from '@ng-elemental/ui/select/select-item';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-input-group-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    FormField,
    ElButton,
    ElCheckbox,
    ElField,
    ElIcon,
    ElInput,
    ElInputGroup,
    ElInputGroupAddon,
    ElSelect,
    ElSelectItem,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './input-group-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class InputGroupDocPage {
  private readonly destroyRef = inject(DestroyRef);

  protected readonly installTab = signal('cli');

  protected readonly unitPrice = signal('24.00');
  protected readonly webhook = signal('hooks.northfield.co/invoices');
  protected readonly query = signal('');
  protected readonly searched = signal('');
  protected readonly apiKey = 'sk_live_4f9a2c71e8b04d6e';
  protected readonly copied = signal(false);
  protected readonly refundCurrency = signal('EUR');
  protected readonly refundAmount = signal('120.00');
  protected readonly sizeSm = signal('');
  protected readonly sizeMd = signal('');
  protected readonly sizeLg = signal('');

  private readonly depositModel = signal({ amount: '', waive: false });
  protected readonly deposit = form(this.depositModel, (path) => {
    required(path.amount, { message: 'Enter the deposit, or waive it.' });
    pattern(path.amount, /^\d+(\.\d{1,2})?$/, {
      message: 'Enter an amount like 250 or 250.00.',
    });
    disabled(path.amount, { when: ({ valueOf }) => valueOf(path.waive) });
  });
  protected readonly booked = signal('');

  private copyTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.copyTimer));
  }

  protected search(event: Event): void {
    event.preventDefault();
    this.searched.set(this.query().trim());
  }

  protected async copyKey(): Promise<void> {
    try {
      await navigator.clipboard?.writeText(this.apiKey);
    } catch {
      // The page may not be allowed to write to the clipboard; the key stays selectable.
    }
    this.copied.set(true);
    clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copied.set(false), 2000);
  }

  protected book(event: Event): void {
    event.preventDefault();
    this.deposit().markAsTouched();
    if (this.deposit().valid()) {
      const { amount, waive } = this.depositModel();
      this.booked.set(
        waive
          ? 'Booked without a deposit.'
          : `Booked with a $${amount} deposit.`,
      );
    }
  }

  protected readonly heroCode = `<el-field label="Unit price" description="Before tax. Shown on the invoice line.">
  <el-input-group>
    <span elInputGroupStart>$</span>
    <el-input [(value)]="unitPrice" />
    <span elInputGroupEnd>USD</span>
  </el-input-group>
</el-field>`;

  protected readonly addCode = `npx @ng-elemental/cli add input-group`;

  protected readonly manualFilesCode = `ui/input-group/input-group.ts
ui/input-group/input-group.html
ui/input-group/input-group.scss`;

  protected readonly importSnippet = `import { ElInputGroup, ElInputGroupAddon } from './ui/input-group/input-group';
import { ElInput } from './ui/input/input';`;

  protected readonly usageSnippet = `<el-input-group>
  <span elInputGroupStart>kg</span>
  <el-input [(value)]="weight" ariaLabel="Parcel weight" />
</el-input-group>`;

  protected readonly urlCode = `<el-field label="Webhook URL" description="We send a POST request here when an invoice is paid.">
  <el-input-group>
    <span elInputGroupStart>https://</span>
    <el-input [(value)]="webhook" type="url" placeholder="hooks.example.com/invoices" />
  </el-input-group>
</el-field>`;

  protected readonly searchCode = `<form role="search" (submit)="search($event)">
  <el-input-group>
    <el-icon elInputGroupStart name="search" size="sm" />
    <el-input
      [(value)]="query"
      type="search"
      placeholder="Invoice number or customer"
      ariaLabel="Search invoices"
    />
    <el-button elInputGroupEnd type="submit" variant="secondary">Search</el-button>
  </el-input-group>
</form>`;

  protected readonly copyCode = `<el-field label="Live API key" description="Keep it on your server. Anyone with it can create charges.">
  <el-input-group>
    <el-input [value]="apiKey" readOnly />
    <el-button
      elInputGroupEnd
      variant="ghost"
      [iconStart]="copied() ? 'check' : 'copy'"
      (click)="copyKey()"
    >
      {{ copied() ? 'Copied' : 'Copy' }}
    </el-button>
  </el-input-group>
</el-field>
<p role="status">{{ copied() ? 'Copied to the clipboard.' : '' }}</p>

// component
async copyKey() {
  await navigator.clipboard.writeText(this.apiKey);
  this.copied.set(true);
  setTimeout(() => this.copied.set(false), 2000);
}`;

  protected readonly selectCode = `<el-field label="Refund">
  <el-input-group>
    <el-select elInputGroupStart [(value)]="currency" ariaLabel="Currency">
      <el-select-item value="EUR" label="EUR">EUR</el-select-item>
      <el-select-item value="GBP" label="GBP">GBP</el-select-item>
      <el-select-item value="USD" label="USD">USD</el-select-item>
    </el-select>
    <el-input [(value)]="amount" />
  </el-input-group>
</el-field>`;

  protected readonly formCode = `<form novalidate (submit)="book($event)">
  <el-field label="Deposit" description="Taken when the booking is confirmed.">
    <el-input-group>
      <span elInputGroupStart>$</span>
      <el-input [formField]="deposit.amount" />
    </el-input-group>
  </el-field>
  <el-checkbox [formField]="deposit.waive">Waive the deposit</el-checkbox>
  <el-button type="submit">Book</el-button>
</form>

// component
import { disabled, form, FormField, pattern, required } from '@angular/forms/signals';

model = signal({ amount: '', waive: false });
deposit = form(this.model, (path) => {
  required(path.amount, { message: 'Enter the deposit, or waive it.' });
  pattern(path.amount, /^\\d+(\\.\\d{1,2})?$/, { message: 'Enter an amount like 250 or 250.00.' });
  disabled(path.amount, { when: ({ valueOf }) => valueOf(path.waive) });
});`;

  protected readonly otherFormsCode = `<!-- Reactive forms -->
<el-field label="Deposit">
  <el-input-group>
    <span elInputGroupStart>$</span>
    <el-input formControlName="deposit" />
  </el-input-group>
</el-field>

<!-- Template-driven forms -->
<el-field label="Deposit">
  <el-input-group>
    <span elInputGroupStart>$</span>
    <el-input name="deposit" [(ngModel)]="deposit" required />
  </el-input-group>
</el-field>`;

  protected readonly sizesCode = `<el-input-group>
  <span elInputGroupStart>@</span>
  <el-input size="sm" ariaLabel="Handle, small" />
</el-input-group>
<el-input-group>
  <span elInputGroupStart>@</span>
  <el-input size="md" ariaLabel="Handle, medium" />
</el-input-group>
<el-input-group>
  <span elInputGroupStart>@</span>
  <el-input size="lg" ariaLabel="Handle, large" />
</el-input-group>`;

  protected readonly scopedTokensCode = `.checkout-form {
  --el-color-surface-container-low: var(--el-color-surface);
  --el-radius-xs: 0.5rem;
}`;

  protected readonly addonProps: PropDefinition[] = [
    {
      name: 'elInputGroupStart',
      type: 'attribute',
      default: '—',
      description:
        'Puts the element before the input: the left side in left-to-right text, the right side in right-to-left.',
    },
    {
      name: 'elInputGroupEnd',
      type: 'attribute',
      default: '—',
      description: 'Puts the element after the input.',
    },
  ];
}
