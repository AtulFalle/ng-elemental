import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  ElAnimatedList,
  ElAnimatedListItem,
} from '@ng-elemental/ui/animated-list/animated-list';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElBadge, type ElBadgeColor } from '@ng-elemental/ui/badge/badge';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCard } from '@ng-elemental/ui/card/card';
import { ElCountUp } from '@ng-elemental/ui/count-up/count-up';
import { ElCalendar } from '@ng-elemental/ui/datepicker/calendar';
import {
  addDays,
  reduceRangePick,
  startOfDay,
  type ElDateRange,
} from '@ng-elemental/ui/datepicker/date';
import { ElInput, ElInputPrefix } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElProgress } from '@ng-elemental/ui/progress/progress';
import { ElReveal, ElRevealGroup } from '@ng-elemental/ui/reveal/reveal';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElSelect, ElSelectItem } from '@ng-elemental/ui/select/select';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';
import {
  ElSpotlight,
  ElSpotlightGroup,
} from '@ng-elemental/ui/spotlight/spotlight';
import { ElStat } from '@ng-elemental/ui/stat/stat';
import {
  ElTable,
  ElTableCell,
  ElTableColumn,
} from '@ng-elemental/ui/table/table';
import { ElTextarea } from '@ng-elemental/ui/textarea/textarea';
import { COMPONENT_PAGES } from '../docs/nav';

type Status = 'Paid' | 'Sent' | 'Overdue';

interface Invoice {
  readonly id: string;
  readonly customer: string;
  readonly due: string;
  readonly amount: number;
  readonly status: Status;
}

const COLOURS: Record<Status, ElBadgeColor> = {
  Paid: 'success',
  Sent: 'neutral',
  Overdue: 'error',
};

const GOAL = 60_000;
const shortDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
});

/**
 * The examples on the home page. They share one small set of invoices: sending
 * one adds a row, and a payment changes the row, the total and the feed.
 */
@Component({
  selector: 'app-landing-examples',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    RouterLink,
    ElAnimatedList,
    ElAnimatedListItem,
    ElAvatar,
    ElBadge,
    ElButton,
    ElCalendar,
    ElCard,
    ElCountUp,
    ElInput,
    ElInputPrefix,
    ElLabel,
    ElProgress,
    ElReveal,
    ElRevealGroup,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElSelect,
    ElSelectItem,
    ElSlideToggle,
    ElSpotlight,
    ElSpotlightGroup,
    ElStat,
    ElTable,
    ElTableCell,
    ElTableColumn,
    ElTextarea,
  ],
  templateUrl: './landing-examples.html',
  styleUrl: './landing-examples.scss',
})
export class LandingExamples {
  protected readonly euro: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  };

  protected readonly links = [
    'Table',
    'Badge',
    'Segmented Button',
    'Stat',
    'Count Up',
    'Animated List',
    'Progress',
    'Select',
    'Input',
    'Textarea',
    'Avatar',
    'Slide Toggle',
    'Date Range Picker',
    'Card',
    'Reveal',
    'Spotlight',
  ].flatMap((label) => COMPONENT_PAGES.filter((page) => page.label === label));

  // Invoices
  private readonly invoices = signal<readonly Invoice[]>([
    {
      id: 'INV-2042',
      customer: 'Kestrel Cycles',
      due: '8 Jan',
      amount: 615,
      status: 'Sent',
    },
    {
      id: 'INV-2041',
      customer: 'Lumen Physio',
      due: '31 Dec',
      amount: 960,
      status: 'Sent',
    },
    {
      id: 'INV-2040',
      customer: 'Oak Street Bakery',
      due: '20 Dec',
      amount: 290,
      status: 'Overdue',
    },
    {
      id: 'INV-2039',
      customer: 'Harbour & Pike Legal',
      due: '5 Dec',
      amount: 4250,
      status: 'Overdue',
    },
    {
      id: 'INV-2038',
      customer: 'Northfield Dental',
      due: '2 Dec',
      amount: 1840,
      status: 'Paid',
    },
  ]);
  protected readonly filter = signal('All');
  protected readonly rows = computed(() => {
    const filter = this.filter();
    return this.invoices()
      .filter((invoice) => filter === 'All' || invoice.status === filter)
      .slice(0, 5);
  });
  protected readonly colour = (status: Status) => COLOURS[status];

  // Payments
  private readonly before = 41_920;
  protected readonly payments = signal([
    { id: 'INV-2038', customer: 'Northfield Dental', amount: 1840 },
    { id: 'INV-2036', customer: 'Atlas Print', amount: 720 },
    { id: 'INV-2035', customer: 'Fern & Co', amount: 1310 },
  ]);
  protected readonly received = computed(() =>
    this.payments().reduce((sum, { amount }) => sum + amount, this.before),
  );
  protected readonly progress = computed(() =>
    Math.round((this.received() / GOAL) * 100),
  );
  protected readonly nextUnpaid = computed(
    () =>
      [...this.invoices()].reverse().find(({ status }) => status !== 'Paid') ??
      null,
  );
  protected readonly byId = (item: { id: string }) => item.id;
  protected readonly announce = (item: { customer: string; amount: number }) =>
    `Payment from ${item.customer}, €${item.amount}`;

  // New invoice
  protected readonly customers = [
    'Lumen Physio',
    'Oak Street Bakery',
    'Kestrel Cycles',
    'Atlas Print',
  ];
  protected readonly customer = signal('Atlas Print');
  protected readonly amount = signal('480');
  protected readonly terms = signal('14');
  protected readonly amountError = signal(false);

  // Team
  protected readonly team = [
    { name: 'Priya Raman', email: 'priya@northwind.example', role: 'owner' },
    { name: 'Tomás Vega', email: 'tomas@northwind.example', role: 'editor' },
    { name: 'Hana Sato', email: 'hana@northwind.example', role: 'viewer' },
  ].map((person) => ({
    ...person,
    initials: person.name
      .split(' ')
      .map((part) => part[0])
      .join(''),
  }));
  protected readonly roles = [
    { value: 'owner', label: 'Owner' },
    { value: 'editor', label: 'Editor' },
    { value: 'viewer', label: 'Viewer' },
  ];

  // Time off
  private readonly today = startOfDay(new Date());
  protected readonly range = signal<ElDateRange>({
    start: addDays(this.today, 3),
    end: addDays(this.today, 7),
  });
  protected readonly hovered = signal<Date | null>(null);
  protected readonly rangeText = computed(() => {
    const { start, end } = this.range();
    if (!start) {
      return 'Choose the first day';
    }
    return end
      ? `${shortDate.format(start)} to ${shortDate.format(end)}`
      : `From ${shortDate.format(start)}`;
  });

  protected recordPayment(): void {
    const paid = this.nextUnpaid();
    if (!paid) {
      return;
    }
    this.invoices.update((all) =>
      all.map((item) =>
        item.id === paid.id ? { ...item, status: 'Paid' as const } : item,
      ),
    );
    this.payments.update((all) => [paid, ...all]);
  }

  protected send(event: Event): void {
    event.preventDefault();
    const amount = Math.round(Number(this.amount()));
    const valid = amount > 0 && amount < 1_000_000;
    this.amountError.set(!valid);
    if (!valid) {
      return;
    }
    const last = Number(this.invoices()[0].id.slice(4));
    const invoice: Invoice = {
      id: `INV-${last + 1}`,
      customer: this.customer(),
      due: shortDate.format(addDays(this.today, Number(this.terms()))),
      amount,
      status: 'Sent',
    };
    this.invoices.update((all) => [invoice, ...all]);
    this.filter.set('All');
  }

  protected pick(date: Date): void {
    this.range.update((range) => reduceRangePick(range, date));
  }
}
