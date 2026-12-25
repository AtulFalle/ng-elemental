import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { ElAlert } from '../../alert/alert';
import { ElButton } from '../../button/button';
import { ElEmptyState } from '../../empty-state/empty-state';
import { ElIcon } from '../../icon/icon';
import { elIconCreditCard, elIconDownload, elIconReceipt } from '../../icon/icons';
import { ElSkeleton } from '../../skeleton/skeleton';
import { ElTable } from '../../table/table';
import { ElTableCell } from '../../table/table-cell-def';
import { ElTableColumn } from '../../table/table-column';

/** The plan the workspace pays for. */
export interface ElBillingPlan {
  name: string;
  /** The price as shown, such as "$240". */
  price: string;
  /** What the price covers, such as "per month" or "per year". */
  interval: string;
  /** What is included, one line each. */
  features: readonly string[];
  /** When the next charge happens, such as "January 22, 2027". */
  renews: string;
}

/** The card on file. Never pass the full number. */
export interface ElBillingCard {
  brand: string;
  last4: string;
  /** Such as "08/2028". */
  expires: string;
}

export type ElBillingInvoiceStatus = 'paid' | 'open' | 'failed';

export interface ElBillingInvoice {
  id: string;
  date: string;
  amount: string;
  status: ElBillingInvoiceStatus;
  /** Link to the PDF. Without one the row has no download link. */
  url?: string;
}

const PLAN: ElBillingPlan = {
  name: 'Team',
  price: '$240',
  interval: 'per month',
  features: ['Up to 10 members', 'Unlimited invoices', 'Email support within one working day'],
  renews: 'January 22, 2027',
};

const CARD: ElBillingCard = { brand: 'Visa', last4: '4242', expires: '08/2028' };

const INVOICES: readonly ElBillingInvoice[] = [
  { id: 'NF-0012', date: 'Dec 22, 2026', amount: '$240.00', status: 'paid', url: '#' },
  { id: 'NF-0011', date: 'Nov 22, 2026', amount: '$240.00', status: 'paid', url: '#' },
  { id: 'NF-0010', date: 'Oct 22, 2026', amount: '$240.00', status: 'failed', url: '#' },
  { id: 'NF-0009', date: 'Sep 22, 2026', amount: '$192.00', status: 'paid', url: '#' },
];

let nextId = 0;

/**
 * The billing page: the current plan, the card on file and past invoices. Says
 * so when there is no plan, card or invoice yet, shows placeholders while the
 * data loads, and a message with Try again when it fails. The buttons emit; open
 * your payment provider's flow from there. It is a block: change the copy and
 * the layout in your own copy.
 */
@Component({
  selector: 'el-billing-block',
  imports: [ElAlert, ElButton, ElEmptyState, ElIcon, ElSkeleton, ElTable, ElTableCell, ElTableColumn],
  templateUrl: './billing.html',
  styleUrl: './billing.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-billing-block-host' },
})
export class ElBillingBlock {
  protected readonly id = `el-billing-block-${nextId++}`;
  protected readonly cardIcon = elIconCreditCard;
  protected readonly downloadIcon = elIconDownload;
  protected readonly receiptIcon = elIconReceipt;

  readonly heading = input('Billing');
  /** The current plan. `null` shows that the workspace is on no paid plan. */
  readonly plan = input<ElBillingPlan | null>(PLAN);
  /** The card on file. `null` shows Add card instead. */
  readonly paymentMethod = input<ElBillingCard | null>(CARD);
  readonly invoices = input<readonly ElBillingInvoice[]>(INVOICES);
  /** Placeholders in every card while the data loads. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Why billing didn't load. Shows a message and Try again instead of the cards. */
  readonly error = input('');

  /** Change plan, or Choose a plan when there is none. */
  readonly changePlan = output<void>();
  /** Update card, or Add card when there is none. */
  readonly updatePaymentMethod = output<void>();
  /** Cancel plan. Confirm before you cancel anything. */
  readonly cancelPlan = output<void>();
  /** Emits when Try again is pressed after `error`; load billing again. */
  readonly retry = output<void>();

  private readonly statusLabel: Record<ElBillingInvoiceStatus, string> = {
    paid: 'Paid',
    open: 'Due',
    failed: 'Payment failed',
  };

  protected statusText(invoice: ElBillingInvoice): string {
    return this.statusLabel[invoice.status];
  }
}
