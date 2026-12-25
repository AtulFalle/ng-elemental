import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElBillingBlock } from '@ng-elemental/ui/block/billing/billing';
import template from '@ng-elemental/ui/block/billing/billing.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

@Component({
  selector: 'app-billing-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElBillingBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './billing-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class BillingBlockDocPage {
  protected readonly template = template;
  /** The last button pressed in the first preview. */
  protected readonly pressed = signal('');

  protected readonly addCode = 'npx @ng-elemental/cli add block/billing';

  protected readonly filesCode = `src/app/ui/block/billing/billing.ts
src/app/ui/block/billing/billing.html
src/app/ui/block/billing/billing.scss
+ alert, button, empty-state, icon, skeleton, table and what they use, if missing`;

  protected readonly pageCode = `// billing-page.ts
import { Component, inject, resource } from '@angular/core';
import { ElBillingBlock } from './ui/block/billing/billing';
import { BillingService } from './billing.service';

@Component({
  imports: [ElBillingBlock],
  template: \`
    <el-billing-block
      [plan]="billing.value()?.plan ?? null"
      [paymentMethod]="billing.value()?.card ?? null"
      [invoices]="billing.value()?.invoices ?? []"
      [loading]="billing.isLoading()"
      [error]="billing.error() ? 'Check your connection and try again.' : ''"
      (retry)="billing.reload()"
      (changePlan)="service.openPlans()"
      (updatePaymentMethod)="service.openCardForm()"
      (cancelPlan)="service.confirmCancel()"
    />\`,
})
export class BillingPage {
  protected readonly service = inject(BillingService);
  protected readonly billing = resource({ loader: () => this.service.summary() });
}`;

  protected readonly planCode = `{
  name: 'Team',
  price: '$240',
  interval: 'per month',
  features: ['Up to 10 members', 'Unlimited invoices'],
  renews: 'January 22, 2027',
}`;

  protected readonly props: PropDefinition[] = [
    { name: 'plan', type: 'ElBillingPlan | null', default: 'Team example', description: 'Name, price, interval, features and renewal date. null shows the free plan and Choose a plan.' },
    { name: 'paymentMethod', type: 'ElBillingCard | null', default: 'Visa example', description: 'Brand, last four digits and expiry. null shows No card on file and Add card.' },
    { name: 'invoices', type: 'ElBillingInvoice[]', default: 'four examples', description: 'id, date, amount, status (paid, open, failed) and an optional url to the PDF.' },
    { name: 'loading', type: 'boolean', default: 'false', description: 'Placeholders in the cards and the table while the data loads.' },
    { name: 'error', type: 'string', default: "''", description: 'Why billing didn\u2019t load. Shows the message and Try again instead of the cards.' },
    { name: 'heading', type: 'string', default: "'Billing'", description: 'The page title, an h1.' },
  ];

  protected readonly outputs: PropDefinition[] = [
    { name: 'changePlan', type: 'void', default: '', description: 'Change plan, or Choose a plan when plan is null.' },
    { name: 'updatePaymentMethod', type: 'void', default: '', description: 'Update card, or Add card when paymentMethod is null.' },
    { name: 'cancelPlan', type: 'void', default: '', description: 'Cancel plan. Ask to confirm before you cancel.' },
    { name: 'retry', type: 'void', default: '', description: 'Try again, after error. Load billing again.' },
  ];
}
