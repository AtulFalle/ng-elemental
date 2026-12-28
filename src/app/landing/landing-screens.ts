import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { CurrencyPipe, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import { ElBadge, type ElBadgeColor } from '@ng-elemental/ui/badge/badge';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElCalendar } from '@ng-elemental/ui/calendar/calendar';
import {
  addDays,
  reduceRangePick,
  startOfDay,
  type ElDateRange,
} from '@ng-elemental/ui/calendar/date';
import { ElChart, type ElChartSeries } from '@ng-elemental/ui/charts/chart/chart';
import { ElDonutChart, type ElDonutSlice } from '@ng-elemental/ui/charts/donut/donut-chart';
import { ElGauge } from '@ng-elemental/ui/charts/gauge/gauge';
import { ElChatList } from '@ng-elemental/ui/chat/chat-list';
import { ElChatMessage } from '@ng-elemental/ui/chat/chat-message';
import { ElCheckbox } from '@ng-elemental/ui/checkbox/checkbox';
import { ElCountUp } from '@ng-elemental/ui/count-up/count-up';
import { ElDialog, ElDialogClose } from '@ng-elemental/ui/dialog/dialog';
import { ElHoverCard } from '@ng-elemental/ui/hover-card/hover-card';
import { ElInput } from '@ng-elemental/ui/input/input';
import {
  ElKanban,
  ElKanbanCard,
  type ElKanbanColumn,
} from '@ng-elemental/ui/kanban/kanban';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElMarkdown } from '@ng-elemental/ui/markdown/markdown';
import {
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuSeparator,
  ElMenuTrigger,
} from '@ng-elemental/ui/menu/menu';
import { ElOtpInput } from '@ng-elemental/ui/otp-input/otp-input';
import { ElPasswordInput } from '@ng-elemental/ui/password-input/password-input';
import {
  ElPopover,
  ElPopoverClose,
  ElPopoverPanel,
  ElPopoverTrigger,
} from '@ng-elemental/ui/popover/popover';
import { ElProgress } from '@ng-elemental/ui/progress/progress';
import { ElRating } from '@ng-elemental/ui/rating/rating';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElSlider } from '@ng-elemental/ui/slider/slider';
import { ElStat } from '@ng-elemental/ui/stat/stat';
import {
  ElTable,
  ElTableCell,
  ElTableColumn,
} from '@ng-elemental/ui/table/table';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElTimeline } from '@ng-elemental/ui/timeline/timeline';
import { ElTimelineItem } from '@ng-elemental/ui/timeline/timeline-item';
import { ElTooltip } from '@ng-elemental/ui/tooltip/tooltip';
import { ElTrace } from '@ng-elemental/ui/trace/trace';
import { ElTraceStep } from '@ng-elemental/ui/trace/trace-step';
import { CHART_PAGES, COMPONENT_PAGES, type DocNavItem } from '../docs/nav';

type Status = 'Paid' | 'Sent' | 'Overdue';

interface Invoice {
  readonly id: string;
  readonly customer: string;
  readonly due: string;
  readonly amount: number;
  readonly status: Status;
}

interface Ticket {
  readonly id: string;
  readonly title: string;
  readonly who: string;
}

const STATUS_COLOURS: Record<Status, ElBadgeColor> = {
  Paid: 'success',
  Sent: 'neutral',
  Overdue: 'error',
};

const shortDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const euro = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

/** The component and chart pages a screen uses, by their labels in `COMPONENT_PAGES` and `CHART_PAGES`. */
function pages(...labels: string[]): readonly DocNavItem[] {
  return labels.flatMap((label) =>
    [...COMPONENT_PAGES, ...CHART_PAGES].filter((page) => page.label === label),
  );
}

/**
 * "Try the components": six working screens in tabs. All data is sample data for a
 * fictional bookkeeping app, and nothing leaves the page.
 */
@Component({
  selector: 'app-landing-screens',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    NgTemplateOutlet,
    RouterLink,
    ElAvatar,
    ElBadge,
    ElButton,
    ElCalendar,
    ElChart,
    ElChatList,
    ElChatMessage,
    ElCheckbox,
    ElCountUp,
    ElDialog,
    ElDialogClose,
    ElDonutChart,
    ElGauge,
    ElHoverCard,
    ElInput,
    ElKanban,
    ElKanbanCard,
    ElLabel,
    ElMarkdown,
    ElMenu,
    ElMenuItem,
    ElMenuPanel,
    ElMenuSeparator,
    ElMenuTrigger,
    ElOtpInput,
    ElPasswordInput,
    ElPopover,
    ElPopoverClose,
    ElPopoverPanel,
    ElPopoverTrigger,
    ElProgress,
    ElRating,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElSlider,
    ElStat,
    ElTab,
    ElTabContent,
    ElTable,
    ElTableCell,
    ElTableColumn,
    ElTabs,
    ElTimeline,
    ElTimelineItem,
    ElTooltip,
    ElTrace,
    ElTraceStep,
  ],
  templateUrl: './landing-screens.html',
  styleUrl: './landing-screens.scss',
})
export class LandingScreens {
  protected readonly tab = signal('forms');

  protected readonly uses = {
    forms: pages('Input', 'Password Input', 'Checkbox', 'One-time Code', 'Rating', 'Slider', 'Calendar'),
    data: pages('Table', 'Badge', 'Segmented Button', 'Stat', 'Count Up', 'Progress'),
    overlays: pages('Menu', 'Popover', 'Dialog', 'Tooltip', 'Hover Card'),
    charts: pages('Chart', 'Donut Chart', 'Gauge', 'Segmented Button'),
    agent: pages('Chat', 'Trace', 'Markdown'),
    planning: pages('Kanban', 'Timeline'),
  };

  // Forms
  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly terms = signal(false);
  protected readonly submitted = signal(false);
  protected readonly signedUp = signal('');
  protected readonly strength = computed(() => {
    const value = this.password();
    if (!value) {
      return null;
    }
    const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(value)).length;
    return Math.min(4, Math.floor(value.length / 4) + kinds - 1);
  });
  protected readonly errors = computed(() => ({
    name: this.name().trim() ? '' : 'Enter your name.',
    email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.email()) ? '' : 'Enter an email such as ana@example.com.',
    password: this.password().length >= 10 ? '' : 'Use at least 10 characters.',
    terms: this.terms() ? '' : 'Accept the terms to continue.',
  }));
  protected readonly code = signal('');
  protected readonly codeState = computed(() =>
    this.code().length < 6 ? '' : this.code() === '424242' ? 'Code accepted.' : 'That code does not match. Try 424242.',
  );
  protected readonly rating = signal(4);
  protected readonly seats = signal(12);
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
    return end ? `${shortDate.format(start)} to ${shortDate.format(end)}` : `From ${shortDate.format(start)}`;
  });

  // Data
  private readonly invoices = signal<readonly Invoice[]>([
    { id: 'INV-2042', customer: 'Kestrel Cycles', due: '8 Jan', amount: 615, status: 'Sent' },
    { id: 'INV-2041', customer: 'Lumen Physio', due: '31 Dec', amount: 960, status: 'Sent' },
    { id: 'INV-2040', customer: 'Oak Street Bakery', due: '20 Dec', amount: 290, status: 'Overdue' },
    { id: 'INV-2039', customer: 'Harbour Legal', due: '5 Dec', amount: 4250, status: 'Overdue' },
    { id: 'INV-2038', customer: 'Northfield Dental', due: '2 Dec', amount: 1840, status: 'Paid' },
  ]);
  protected readonly filter = signal('All');
  protected readonly rows = computed(() =>
    this.invoices().filter((invoice) => this.filter() === 'All' || invoice.status === this.filter()),
  );
  protected readonly statusColour = (status: Status) => STATUS_COLOURS[status];
  protected readonly received = computed(() =>
    this.invoices().reduce((sum, { amount, status }) => (status === 'Paid' ? sum + amount : sum), 40_080),
  );
  protected readonly goal = 50_000;
  protected readonly progress = computed(() => Math.round((this.received() / this.goal) * 100));
  protected readonly nextUnpaid = computed(
    () => [...this.invoices()].reverse().find(({ status }) => status !== 'Paid') ?? null,
  );
  protected readonly euroOptions: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  };

  // Overlays
  protected readonly lastAction = signal('None yet');
  protected readonly contactOpen = signal(false);
  protected readonly contactName = signal('Ana Duarte');
  protected readonly copied = signal(false);

  // Charts
  protected readonly months = [
    { month: 'Jul', paid: 31_200, sent: 36_400 },
    { month: 'Aug', paid: 28_900, sent: 33_100 },
    { month: 'Sep', paid: 34_600, sent: 38_000 },
    { month: 'Oct', paid: 37_100, sent: 41_900 },
    { month: 'Nov', paid: 39_800, sent: 44_300 },
    { month: 'Dec', paid: 42_920, sent: 47_500 },
  ];
  protected readonly monthSeries: readonly ElChartSeries[] = [
    { key: 'sent', label: 'Invoiced' },
    { key: 'paid', label: 'Paid' },
  ];
  protected readonly chartType = signal<'bar' | 'line' | 'area'>('bar');
  protected readonly plans: readonly ElDonutSlice[] = [
    { label: 'Monthly', value: 214 },
    { label: 'Annual', value: 131 },
    { label: 'Free', value: 402 },
  ];
  protected readonly euroFormat = (value: number) => euro.format(value);
  protected readonly percent = (value: number) => `${value}%`;

  // Agent UI
  protected readonly reply = `INV-2041 was **charged twice** on 14 Dec. I refunded the second charge of €960.

- Refund: \`re_3Qk81\`, 5 to 10 working days
- Lumen Physio gets an email with the receipt`;

  // Planning
  protected readonly board = signal<ElKanbanColumn<Ticket>[]>([
    {
      id: 'todo',
      title: 'To do',
      cards: [
        { id: 'PAY-31', title: 'Remind overdue customers', who: 'Hana' },
        { id: 'PAY-34', title: 'Export Q4 for the accountant', who: 'Tomás' },
      ],
    },
    {
      id: 'doing',
      title: 'In progress',
      cards: [{ id: 'PAY-29', title: 'Refund INV-2041', who: 'Priya' }],
    },
    {
      id: 'done',
      title: 'Done',
      cards: [{ id: 'PAY-27', title: 'New invoice template', who: 'Hana' }],
    },
  ]);
  protected readonly lastMove = signal('');

  protected signUp(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    const errors = this.errors();
    if (Object.values(errors).some(Boolean)) {
      this.signedUp.set('');
      return;
    }
    this.signedUp.set(`Account created for ${this.email()}. (Sample form, nothing was sent.)`);
  }

  protected pick(date: Date): void {
    this.range.update((range) => reduceRangePick(range, date));
  }

  protected recordPayment(): void {
    const unpaid = this.nextUnpaid();
    if (!unpaid) {
      return;
    }
    this.invoices.update((all) =>
      all.map((item) => (item.id === unpaid.id ? { ...item, status: 'Paid' as const } : item)),
    );
  }

  protected setChartType(value: string): void {
    if (value === 'bar' || value === 'line' || value === 'area') {
      this.chartType.set(value);
    }
  }

  protected copyLink(): void {
    void navigator.clipboard?.writeText('https://pay.example.com/inv-2041').then(() => this.copied.set(true));
  }
}
