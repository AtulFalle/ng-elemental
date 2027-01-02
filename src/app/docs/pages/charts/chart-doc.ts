import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ElChartTooltipIndicator } from '@ng-elemental/ui/charts/core/chart-tooltip';
import {
  ElChart,
  type ElChartAnnotation,
  type ElChartDatum,
  type ElChartPointEvent,
  type ElChartReference,
  type ElChartSeries,
} from '@ng-elemental/ui/charts/chart/chart';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElChartBrush } from '@ng-elemental/ui/charts/chart/chart-brush';
import { ElChartDrill, type ElChartDrillLevel } from '@ng-elemental/ui/charts/chart/chart-drill';
import { ElChartHighlight } from '@ng-elemental/ui/charts/core/chart-highlight';
import { ElChartSync } from '@ng-elemental/ui/charts/core/chart-sync';
import { ElChartToolbar } from '@ng-elemental/ui/charts/core/chart-toolbar';
import { ElSparkline } from '@ng-elemental/ui/charts/sparkline/sparkline';
import type { ElChartRange } from '@ng-elemental/ui/charts/core/scale';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '@ng-elemental/ui/segmented-button/segmented-button';
import { ElTable } from '@ng-elemental/ui/table/table';
import { ElTableColumn } from '@ng-elemental/ui/table/table-column';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsExample } from '../../ui/docs-example';
import { ChartHorizontalNotesExample, horizontalNotesCode } from './chart-horizontal-notes-example';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

const euroFormat = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

const percentFormat = new Intl.NumberFormat('en-GB', {
  style: 'percent',
  maximumFractionDigits: 0,
});

const euroShortFormat = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
  notation: 'compact',
});

@Component({
  selector: 'app-chart-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElChart,
    ChartHorizontalNotesExample,
    ElChartBrush,
    ElChartDrill,
    ElChartToolbar,
    ElChartHighlight,
    ElSparkline,
    ElTable,
    ElTableColumn,
    ElButton,
    ElSegmentedButton,
    ElSegmentedButtonItem,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './chart-doc.html',
  styleUrl: '../page.scss',
})
export class ChartDocPage {
  protected readonly installTab = signal('cli');

  protected readonly hidden = signal<readonly string[]>([]);
  protected readonly picked = signal<ElChartPointEvent | null>(null);

  protected readonly interactionCode = `<el-chart
  label="Paid and overdue invoices, January to June"
  [data]="invoices"
  [series]="[
    { key: 'paid', label: 'Paid' },
    { key: 'overdue', label: 'Overdue' },
  ]"
  xKey="month"
  xLabel="Month"
  [valueFormat]="euro"
  [(hiddenSeries)]="hidden"
  (pointClick)="picked.set($event)"
/>`;

  protected readonly euro = (value: number) => euroFormat.format(value);

  protected readonly channelHidden = signal<readonly string[]>([]);

  protected readonly target = signal(5000);

  protected readonly targetReferences = computed<ElChartReference[]>(() => [
    {
      kind: 'line',
      label: 'Monthly target',
      value: this.target(),
      style: 'solid',
      draggable: true,
      min: 0,
      max: 8000,
      step: 100,
    },
  ]);

  /** Months of the first half at or above the target. */
  protected readonly monthsOnTarget = computed(
    () => this.firstHalf.filter((row) => (row['paid'] as number) >= this.target()).length,
  );

  protected readonly targetCode = `<el-chart
  label="Invoices paid, January to June"
  [data]="invoices"
  [series]="[{ key: 'paid', label: 'Paid' }]"
  xKey="month"
  xLabel="Month"
  [valueFormat]="euro"
  [references]="[{
    kind: 'line', label: 'Monthly target', value: target(), style: 'solid',
    draggable: true, min: 0, max: 8000, step: 100,
  }]"
  (referenceValueChange)="target.set($event.value)"
/>`;

  protected readonly selectedInvoices = signal<readonly string[]>([]);

  /** The selected points as "Mar paid €5,100", for the line under the example. */
  protected readonly selectionSummary = computed(() =>
    this.selectedInvoices().map((key) => {
      const [series, index] = key.split(':');
      const row = this.firstHalf[Number(index)];
      const value = row?.[series];
      return `${row?.['month']} ${series} ${typeof value === 'number' ? this.euro(value) : ''}`.trim();
    }),
  );

  protected readonly selectionCode = `<el-chart
  label="Paid and overdue invoices, January to June"
  [data]="invoices"
  [series]="paidAndOverdue"
  xKey="month"
  xLabel="Month"
  [valueFormat]="euro"
  selectable="multiple"
  [(selected)]="selected"
/>

<!-- selected() is a list of keys, "paid:2" for March's paid bar -->`;

  /** Sample revenue per city, by region, for the drill-down example. */
  protected readonly regionCities: Readonly<Record<string, ElChartDatum[]>> = {
    Nordics: [
      { region: 'Stockholm', revenue: 17500 },
      { region: 'Copenhagen', revenue: 13000 },
      { region: 'Oslo', revenue: 11500 },
    ],
    DACH: [
      { region: 'Berlin', revenue: 15000 },
      { region: 'Vienna', revenue: 11000 },
      { region: 'Zurich', revenue: 9000 },
    ],
    Benelux: [
      { region: 'Amsterdam', revenue: 16000 },
      { region: 'Brussels', revenue: 12000 },
    ],
    'United Kingdom and Ireland': [
      { region: 'London', revenue: 14500 },
      { region: 'Dublin', revenue: 7500 },
    ],
    'Southern Europe': [
      { region: 'Madrid', revenue: 6000 },
      { region: 'Milan', revenue: 5000 },
      { region: 'Lisbon', revenue: 3000 },
    ],
  };

  protected readonly drillPath = signal<readonly ElChartDrillLevel[]>([]);

  /** The rows of the level on screen: regions at the top, a region's cities after a drill. */
  protected readonly drillData = computed(() => {
    const level = this.drillPath()[0];
    return level ? (this.regionCities[level.label] ?? []) : this.regions;
  });

  protected readonly drillLabel = computed(() => {
    const level = this.drillPath()[0];
    return level ? `Revenue in ${level.label} by city, 2026` : 'Revenue per region, 2026';
  });

  protected readonly drillCode = `<el-chart-drill rootLabel="All regions" [(path)]="path">
  <el-chart
    [label]="path().length ? 'Revenue in ' + path()[0].label + ' by city' : 'Revenue per region'"
    [data]="path().length ? cities[path()[0].label] : regions"
    [series]="[{ key: 'revenue', label: 'Revenue' }]"
    xKey="region"
    [valueFormat]="euroShort"
    [drillable]="path().length === 0"
  />
</el-chart-drill>

<!-- path() is [] at the top and [{ label: 'DACH', index: 1 }] after a click on DACH -->`;

  protected readonly drillProps: PropDefinition[] = [
    { name: 'rootLabel', type: 'string', default: "'All'", description: 'Name of the top level, the first crumb.' },
    { name: 'label', type: 'string', default: "'Chart level'", description: 'Names the breadcrumb for screen readers.' },
    {
      name: 'path',
      type: 'readonly ElChartDrillLevel[] (model)',
      default: '[]',
      description:
        'The opened categories, top first: { label, index }, where index is the row in the level above. A drillDown from the chart inside adds one; a crumb goes back. Works with [(path)]; set it to open a level from code.',
    },
  ];

  /** Sample notes for the annotations example; Delete takes one out. */
  protected readonly invoiceNotes = signal<readonly ElChartAnnotation[]>([
    {
      at: 'Mar',
      series: 'paid',
      title: 'Reminder emails',
      text: 'Automatic payment reminders started on 3 March.',
    },
    { at: 'May', series: 'paid', title: 'Price change', text: 'Plans went up 10%.' },
  ]);

  /** What the last Edit or month label press asked for, for the line under the example. */
  protected readonly notesStatus = signal('');
  protected readonly labelStatus = signal('');

  protected deleteNote(index: number): void {
    const note = this.invoiceNotes()[index];
    this.invoiceNotes.update((notes) => notes.filter((_, i) => i !== index));
    this.notesStatus.set(note ? `Deleted "${note.title}".` : '');
  }

  protected readonly notesCode = `<el-chart
  label="Paid and overdue invoices, January to June"
  [data]="invoices"
  [series]="paidAndOverdue"
  xKey="month"
  xLabel="Month"
  [valueFormat]="euro"
  [annotations]="notes()"
  annotationsEditable
  (annotationEdit)="openEditor($event.annotation)"
  (annotationDelete)="deleteNote($event.index)"
  axisLabelButtons
  (axisLabelClick)="filterBy($event.x)"
/>

notes = signal<ElChartAnnotation[]>([
  { at: 'Mar', series: 'paid', title: 'Reminder emails', text: 'Automatic payment reminders started on 3 March.' },
  { at: 'May', series: 'paid', title: 'Price change', text: 'Plans went up 10%.' },
]);`;

  protected readonly horizontalNotesCode = horizontalNotesCode;

  protected readonly overdueOnly: ElChartSeries[] = [{ key: 'overdue', label: 'Overdue' }];

  protected readonly syncCode = `<el-chart
  label="Invoices paid, January to June"
  [data]="invoices"
  [series]="[{ key: 'paid', label: 'Paid' }]"
  xKey="month"
  [valueFormat]="euro"
  syncId="invoices"
/>
<el-chart
  type="line"
  label="Invoices overdue, January to June"
  [data]="invoices"
  [series]="[{ key: 'overdue', label: 'Overdue' }]"
  xKey="month"
  [valueFormat]="euro"
  syncId="invoices"
/>`;

  protected readonly legendCode = `<el-chart
  type="line"
  label="Orders per channel, January to June"
  [data]="orders"
  [series]="channels"
  xKey="month"
  xLabel="Month"
  [valueFormat]="euro"
  legendPosition="right"
  legendValues
  legendTotal="Total"
  [legendMax]="4"
  [(hiddenSeries)]="hidden"
/>`;

  protected readonly orders: ElChartDatum[] = [
    { month: 'Jan', web: 4200, app: 2600, partners: 900, retail: 1500, phone: 420, events: 180 },
    { month: 'Feb', web: 3900, app: 2800, partners: 1100, retail: 1400, phone: 380, events: 240 },
    { month: 'Mar', web: 4700, app: 3100, partners: 1000, retail: 1650, phone: 360, events: 610 },
    { month: 'Apr', web: 5100, app: 3300, partners: 1250, retail: 1500, phone: 340, events: 220 },
    { month: 'May', web: 5600, app: 3600, partners: 1300, retail: 1720, phone: 310, events: 260 },
    { month: 'Jun', web: 6000, app: 3900, partners: 1420, retail: 1810, phone: 300, events: 700 },
  ];

  protected readonly channels: ElChartSeries[] = [
    { key: 'web', label: 'Web' },
    { key: 'app', label: 'App' },
    { key: 'partners', label: 'Partners' },
    { key: 'retail', label: 'Retail' },
    { key: 'phone', label: 'Phone' },
    { key: 'events', label: 'Events' },
  ];

  protected readonly invoices: ElChartDatum[] = [
    { month: 'Jan', paid: 4200, overdue: 640 },
    { month: 'Feb', paid: 3800, overdue: 910 },
    { month: 'Mar', paid: 5100, overdue: 420 },
    { month: 'Apr', paid: 4700, overdue: 380 },
    { month: 'May', paid: 5600, overdue: 720 },
    { month: 'Jun', paid: 6100, overdue: 510 },
    { month: 'Jul', paid: 5300, overdue: 300 },
    { month: 'Aug', paid: 4900, overdue: 460 },
    { month: 'Sep', paid: 6400, overdue: 590 },
    { month: 'Oct', paid: 6900, overdue: 350 },
    { month: 'Nov', paid: 7200, overdue: 410 },
    { month: 'Dec', paid: 6600, overdue: 820 },
  ];

  protected readonly firstHalf = this.invoices.slice(0, 6);

  protected readonly sync = inject(ElChartSync);
  protected readonly linkedKey = computed(() => this.sync.group('docs-linked')().key);
  protected readonly firstHalfMonths = this.firstHalf.map((row) => row['month']);
  protected readonly firstHalfOverdue = this.firstHalf.map((row) => row['overdue'] as number);
  protected readonly linkedRows = this.firstHalf.map((row) => ({
    month: row['month'],
    paid: euroFormat.format(row['paid'] as number),
    overdue: euroFormat.format(row['overdue'] as number),
  }));

  protected readonly labelButtonsCode = `<el-chart
  label="Invoices paid, January to June"
  [data]="invoices"
  [series]="[{ key: 'paid', label: 'Paid' }]"
  xKey="month"
  [valueFormat]="euro"
  valueLabels="outside"
  [valueLabelFormat]="euroShort"
  labelButtons
  (labelClick)="openInvoices($event.x)"
/>

// euroShort: compact euros, such as €5.1k, so the labels fit on a phone.`;

  protected readonly linkedCode = `<el-chart
  label="Invoices paid, January to June"
  [data]="invoices"
  [series]="[{ key: 'paid', label: 'Paid' }]"
  xKey="month"
  syncId="invoices"
/>
<el-sparkline
  label="Invoices overdue, January to June"
  [data]="overdue"
  [keys]="months"
  syncId="invoices"
/>
@for (row of invoices; track row.month) {
  <span
    [elChartHighlight]="'invoices'"
    [elChartHighlightKey]="row.month"
    #month="elChartHighlight"
  >
    <el-button [variant]="month.active() ? 'secondary' : 'outline'" size="sm">
      {{ row.month }}
    </el-button>
  </span>
}
<el-table
  ariaLabel="Invoices per month"
  [data]="invoices"
  track="month"
  highlightRows
  [highlightedRow]="key()"
  (highlightedRowChange)="sync.highlight('invoices', $event)"
>
  <el-table-column name="month" label="Month" />
  <el-table-column name="paid" label="Paid" align="end" />
  <el-table-column name="overdue" label="Overdue" align="end" />
</el-table>

// sync = inject(ElChartSync);
// key = computed(() => this.sync.group('invoices')().key);
// months = invoices.map((row) => row.month);
// overdue = invoices.map((row) => row.overdue);`;

  /** Sample data: signups per month. */
  protected readonly signupMonths: ElChartDatum[] = [
    { month: 'Jan 2026', signups: 18 },
    { month: 'Feb 2026', signups: 24 },
    { month: 'Mar 2026', signups: 21 },
    { month: 'Apr 2026', signups: 27 },
    { month: 'May 2026', signups: 30 },
    { month: 'Jun 2026', signups: 34 },
  ];

  protected readonly signupSeries: ElChartSeries[] = [{ key: 'signups', label: 'Signups' }];

  protected readonly indicator = signal<ElChartTooltipIndicator>('dot');

  protected readonly setIndicator = (value: string) =>
    this.indicator.set(value as ElChartTooltipIndicator);

  /** Change on the month before, for the custom tooltip. */
  protected readonly change = (index: number): string => {
    const now = Number(this.signupMonths[index]?.['signups']);
    const before = Number(this.signupMonths[index - 1]?.['signups']);
    if (!before) {
      return 'First month';
    }
    const share = Math.round(((now - before) / before) * 100);
    const previous = String(this.signupMonths[index - 1]['month']).split(' ')[0];
    return `${share > 0 ? '+' : ''}${share}% on ${previous}`;
  };

  /** Sample data: orders per quarter for each product, for the update example. */
  protected readonly ordersByProduct: Record<string, ElChartDatum[]> = {
    lamps: [
      { quarter: 'Q1', orders: 2400 },
      { quarter: 'Q2', orders: 1200 },
      { quarter: 'Q3', orders: 900 },
      { quarter: 'Q4', orders: 2700 },
    ],
    chairs: [
      { quarter: 'Q1', orders: 900 },
      { quarter: 'Q2', orders: 2600 },
      { quarter: 'Q3', orders: 2100 },
      { quarter: 'Q4', orders: 1300 },
    ],
    shelves: [
      { quarter: 'Q1', orders: 1500 },
      { quarter: 'Q2', orders: 1800 },
      { quarter: 'Q3', orders: 2800 },
      { quarter: 'Q4', orders: 600 },
    ],
  };

  protected readonly orderSeries: ElChartSeries[] = [{ key: 'orders', label: 'Orders' }];

  protected readonly product = signal('lamps');

  protected readonly productOrders = computed(() => this.ordersByProduct[this.product()]);

  protected readonly setProduct = (value: string) => this.product.set(value);

  protected readonly updateCode = `<el-segmented-button ariaLabel="Product" [(value)]="product">
  <el-segmented-button-item value="lamps">Desk lamps</el-segmented-button-item>
  <el-segmented-button-item value="chairs">Chairs</el-segmented-button-item>
  <el-segmented-button-item value="shelves">Shelves</el-segmented-button-item>
</el-segmented-button>
<!-- Same quarters, new values: the bars move to them -->
<el-chart
  label="Orders per quarter, by product"
  [data]="ordersByProduct[product()]"
  [series]="[{ key: 'orders', label: 'Orders' }]"
  xKey="quarter"
  valueLabels="outside"
/>`;

  /** The enter animation runs once per chart; a new key draws a new chart to see it again. */
  protected readonly replay = signal(0);

  protected readonly enterCode = `<el-chart
  label="Signups per month, 2026"
  [data]="signups"
  [series]="[{ key: 'signups', label: 'Signups' }]"
  xKey="month"
  xLabel="Month"
  tooltipIndicator="dot"
/>`;

  protected readonly exportCode = `<div class="chart-header">
  <strong>Signups per month, 2026</strong>
  <el-chart-toolbar [chart]="chart" />
</div>
<el-chart
  #chart
  type="line"
  label="Signups per month, 2026"
  [data]="signups"
  [series]="[{ key: 'signups', label: 'Signups' }]"
  xKey="month"
  xLabel="Month"
  zoom
/>

<!-- Or call the chart's methods from buttons of your own -->
<button type="button" (click)="chart.exportPng()">Save as PNG</button>
<button type="button" (click)="chart.exportSvg({ filename: 'signups-2026' })">Save as SVG</button>
<button type="button" (click)="chart.copyData()">Copy CSV</button>`;

  protected readonly methods: PropDefinition[] = [
    {
      name: 'focusRow(index?, announce?)',
      type: 'void',
      default: '',
      description:
        'Moves keyboard focus to the plot, on row index of data (0 by default), and announces that row unless announce is false. el-chart-drill calls it after a drill and on the way back.',
    },
    {
      name: 'exportPng(options?)',
      type: 'Promise<Blob | null>',
      default: '',
      description:
        "Saves the chart as a PNG named after its label. options: filename, scale (default 2), background (a CSS colour, or null for transparent; defaults to the background behind the chart) and download (false to only get the Blob). Resolves to null on the server.",
    },
    {
      name: 'exportSvg(options?)',
      type: 'string',
      default: '',
      description:
        'Saves the chart as an SVG with its text as text and the theme colours written in as rgb(). Same options as exportPng, without scale. Returns the markup.',
    },
    {
      name: 'copyData()',
      type: 'Promise<boolean>',
      default: '',
      description:
        'Copies the data table as CSV: the visible series, and only the rows on screen while zoomed. Resolves to false when the browser refuses the clipboard.',
    },
    {
      name: 'toggleTable(visible?)',
      type: 'void',
      default: '',
      description:
        'Shows or hides the data table on screen, or switches it with no argument. Once called, it wins over showTable.',
    },
    {
      name: 'tableVisible()',
      type: 'boolean',
      default: '',
      description: 'True while the data table is shown on screen.',
    },
    {
      name: 'zoomed()',
      type: 'boolean',
      default: '',
      description: 'True while part of the data is on screen, after a zoom or with a range set.',
    },
    {
      name: 'resetZoom()',
      type: 'void',
      default: '',
      description: 'Shows every row again and sets range to null.',
    },
  ];

  protected readonly tooltipCode = `<el-chart
  type="line"
  dots="all"
  label="Signups per month, 2026"
  [data]="signups"
  [series]="[{ key: 'signups', label: 'Signups' }]"
  xKey="month"
  xLabel="Month"
  [tooltipTemplate]="card"
/>
<ng-template #card let-rows let-heading="heading" let-index="index">
  <div class="signup-card">
    <span>{{ heading }}</span>
    <strong>{{ rows[0].value }} signups</strong>
    <span>{{ change(index) }}</span>
  </div>
</ng-template>`;

  /** Sample data: 90 days of active users, 1 January to 31 March 2026. */
  protected readonly activeDays: ElChartDatum[] = Array.from({ length: 90 }, (_, i) => ({
    day: new Date(2026, 0, 1 + i),
    users: Math.round(48 + 14 * Math.sin(i / 6) + 8 * Math.sin(i / 2.3) + i / 6),
  }));

  protected readonly usersSeries: ElChartSeries[] = [{ key: 'users', label: 'Active users' }];

  protected readonly usersRange = signal<ElChartRange | null>(null);

  private lastDays(days: number): ElChartRange {
    return { from: new Date(2026, 2, 31 - days + 1), to: new Date(2026, 2, 31) };
  }

  /** The period button that matches the range, or none after a zoom or a drag of the brush. */
  protected readonly period = computed(() => {
    const range = this.usersRange();
    if (!range) {
      return '90';
    }
    for (const days of [7, 30]) {
      const last = this.lastDays(days);
      if (+range.from === +last.from && +range.to === +last.to) {
        return String(days);
      }
    }
    return '';
  });

  protected choosePeriod(value: string): void {
    this.usersRange.set(value === '90' ? null : this.lastDays(Number(value)));
  }

  protected readonly zoomCode = `<el-segmented-button
  size="sm"
  ariaLabel="Period"
  [value]="period()"
  (valueChange)="choosePeriod($event)"
>
  <el-segmented-button-item value="7">7 days</el-segmented-button-item>
  <el-segmented-button-item value="30">30 days</el-segmented-button-item>
  <el-segmented-button-item value="90">90 days</el-segmented-button-item>
</el-segmented-button>

<el-chart
  type="area"
  label="Active users per day"
  [data]="days"
  [series]="[{ key: 'users', label: 'Active users' }]"
  xKey="day"
  xLabel="Day"
  xType="time"
  zoom
  [(range)]="range"
/>
<el-chart-brush
  label="days shown"
  [data]="days"
  xKey="day"
  valueKey="users"
  xType="time"
  [(range)]="range"
/>

// range = signal<ElChartRange | null>(null);
// choosePeriod(days) sets { from: <first day>, to: <31 March> }, or null for all 90.`;

  protected readonly recurring: ElChartDatum[] = [
    { month: 'Jan', mrr: 32000 },
    { month: 'Feb', mrr: 41000 },
    { month: 'Mar', mrr: 38000 },
    { month: 'Apr', mrr: 47000 },
    { month: 'May', mrr: 52000 },
    { month: 'Jun', mrr: 44000 },
    { month: 'Jul', mrr: 58000 },
    { month: 'Aug', mrr: 63000 },
  ];

  protected readonly recurringSeries: ElChartSeries[] = [
    { key: 'mrr', label: 'Recurring revenue' },
  ];

  protected readonly revenueReferences: ElChartReference[] = [
    { kind: 'line', label: 'Target €60k', value: 60000, color: 'warning' },
    { kind: 'band', label: 'Expected range', from: 30000, to: 45000, color: 'success' },
    { kind: 'marker', label: 'v2.0 released', at: 'Apr' },
  ];

  /** Sample data: errors per day in March 2026, with a four-day incident. */
  protected readonly errorDays: ElChartDatum[] = Array.from({ length: 31 }, (_, i) => ({
    day: new Date(2026, 2, i + 1),
    errors: 40 + Math.round(18 * Math.sin(i / 3)) + (i >= 12 && i <= 15 ? 60 : 0),
  }));

  protected readonly errorSeries: ElChartSeries[] = [{ key: 'errors', label: 'Errors' }];

  protected readonly incidentReferences: ElChartReference[] = [
    {
      kind: 'band',
      axis: 'x',
      label: 'Incident',
      from: new Date(2026, 2, 13),
      to: new Date(2026, 2, 16),
      color: 'error',
    },
    { kind: 'marker', label: 'Release 4.2', at: new Date(2026, 2, 13) },
    { kind: 'line', label: 'Alert at 100', value: 100, color: 'error', style: 'solid' },
  ];

  protected readonly incidentCode = `<el-chart
  type="area"
  label="Errors per day, March 2026"
  [data]="errorDays"
  [series]="[{ key: 'errors', label: 'Errors' }]"
  xKey="day"
  xLabel="Day"
  xType="time"
  [references]="[
    { kind: 'band', axis: 'x', label: 'Incident', from: new Date(2026, 2, 13), to: new Date(2026, 2, 16), color: 'error' },
    { kind: 'marker', label: 'Release 4.2', at: new Date(2026, 2, 13) },
    { kind: 'line', label: 'Alert at 100', value: 100, color: 'error', style: 'solid' },
  ]"
/>`;

  protected readonly brushProps: PropDefinition[] = [
    { name: 'label', type: 'string', default: 'required', description: 'What the range is of. Names the group; the thumbs are "Start of …" and "End of …".' },
    { name: 'data', type: 'ElChartDatum[]', default: 'required', description: 'The same rows as the chart.' },
    { name: 'xKey', type: 'string', default: 'required', description: 'Field that holds the category or date.' },
    { name: 'valueKey', type: 'string', default: 'required', description: 'Field drawn in the overview, usually the main series.' },
    { name: 'xType', type: "'category' | 'time'", default: "'category'", description: 'time when xKey holds dates, as on the chart.' },
    { name: 'xFormat', type: '(value: Date) => string | null', default: 'null', description: 'Formats the dates under the thumbs and in aria-valuetext. Defaults to the app locale.' },
    { name: 'range', type: 'ElChartRange | null (model)', default: 'null', description: 'The window, shared with the chart through [(range)] on both.' },
    { name: 'height', type: 'number', default: '48', description: 'Height of the overview in pixels.' },
    { name: 'color', type: 'string', default: "''", description: 'Colour of the overview line. Defaults to --el-color-chart-1.' },
  ];

  protected readonly referencesCode = `<el-chart
  type="line"
  curve="monotone"
  label="Monthly recurring revenue, 2026"
  [data]="recurring"
  [series]="[{ key: 'mrr', label: 'Recurring revenue' }]"
  xKey="month"
  xLabel="Month"
  [valueFormat]="euro"
  [references]="[
    { kind: 'line', label: 'Target €60k', value: 60000, color: 'warning' },
    { kind: 'band', label: 'Expected range', from: 30000, to: 45000, color: 'success' },
    { kind: 'marker', label: 'v2.0 released', at: 'Apr' },
  ]"
  showTable
/>`;

  protected readonly signups: ElChartDatum[] = [
    { month: 'Jan', free: 320, team: 120, business: 40 },
    { month: 'Feb', free: 360, team: 140, business: 46 },
    { month: 'Mar', free: 410, team: 150, business: 52 },
    { month: 'Apr', free: 390, team: 170, business: 61 },
    { month: 'May', free: 450, team: 190, business: 70 },
    { month: 'Jun', free: 520, team: 210, business: 74 },
  ];

  protected readonly plans: ElChartSeries[] = [
    { key: 'free', label: 'Free' },
    { key: 'team', label: 'Team' },
    { key: 'business', label: 'Business' },
  ];

  protected readonly ms = (value: number) => `${value} ms`;

  /** 1,000 minutes from 08:00, with the median and the slowest 5 %. */
  protected readonly responseTimes: ElChartDatum[] = Array.from(
    { length: 1000 },
    (_, i) => {
      // Busier around lunch, a little noise, and a slow request now and then.
      const load = Math.exp(-(((i - 300) / 220) ** 2));
      const noise = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 8;
      const spike = i % 137 === 60 ? 140 : 0;
      const p50 = Math.round(95 + load * 55 + noise);
      return {
        at: new Date(2026, 2, 1, 8, i),
        p50,
        p95: Math.round(p50 * 2.1 + Math.abs(noise) * 3 + spike),
      };
    },
  );

  protected readonly percentiles: ElChartSeries[] = [
    { key: 'p50', label: 'Median' },
    { key: 'p95', label: '95th percentile' },
  ];

  protected readonly stackedCode = `<el-chart
  label="New sign-ups per plan, January to June"
  [data]="signups"
  [series]="[
    { key: 'free', label: 'Free' },
    { key: 'team', label: 'Team' },
    { key: 'business', label: 'Business' },
  ]"
  xKey="month"
  xLabel="Month"
  stacked
  valueLabels="outside"
/>`;

  protected readonly areaCode = `<el-chart
  type="area"
  label="New sign-ups per plan, January to June"
  [data]="signups"
  [series]="plans"
  xKey="month"
  xLabel="Month"
  stacked
/>`;

  protected readonly timeCode = `<el-chart
  type="line"
  label="API response time per minute, 1 March 2026"
  [data]="responseTimes"
  [series]="[
    { key: 'p50', label: 'Median' },
    { key: 'p95', label: '95th percentile' },
  ]"
  xKey="at"
  xLabel="Time"
  xType="time"
  [valueFormat]="ms"
/>

// responseTimes = [{ at: new Date(2026, 2, 1, 8, 0), p50: 96, p95: 226 }, …]
// ms = (value: number) => \`\${value} ms\`;`;

  protected readonly paid: ElChartSeries[] = [{ key: 'paid', label: 'Paid' }];

  protected readonly paidAndOverdue: ElChartSeries[] = [
    { key: 'paid', label: 'Paid' },
    { key: 'overdue', label: 'Overdue' },
  ];

  protected readonly cashFlow: ElChartDatum[] = [
    { quarter: 'Q1', net: 12400 },
    { quarter: 'Q2', net: -3800 },
    { quarter: 'Q3', net: 8100 },
    { quarter: 'Q4', net: -1200 },
  ];

  protected readonly regions: ElChartDatum[] = [
    { region: 'Nordics', revenue: 42000 },
    { region: 'DACH', revenue: 35000 },
    { region: 'Benelux', revenue: 28000 },
    { region: 'United Kingdom and Ireland', revenue: 22000 },
    { region: 'Southern Europe', revenue: 14000 },
  ];

  protected readonly revenue: ElChartSeries[] = [
    { key: 'revenue', label: 'Revenue' },
  ];

  protected readonly euroShort = (value: number) => euroShortFormat.format(value);

  protected readonly horizontalCode = `<el-chart
  label="Revenue per region, 2026"
  [data]="[
    { region: 'Nordics', revenue: 42000 },
    { region: 'DACH', revenue: 35000 },
    { region: 'Benelux', revenue: 28000 },
    { region: 'United Kingdom and Ireland', revenue: 22000 },
    { region: 'Southern Europe', revenue: 14000 },
  ]"
  [series]="[{ key: 'revenue', label: 'Revenue' }]"
  xKey="region"
  xLabel="Region"
  orientation="horizontal"
  [height]="220"
  valueLabels="outside"
  [valueFormat]="euro"
  [valueLabelFormat]="euroShort"
/>`;

  protected readonly activeCode = `<el-chart
  label="Invoices paid per month, 2026"
  [data]="invoices"
  [series]="[{ key: 'paid', label: 'Paid' }]"
  xKey="month"
  xLabel="Month"
  [valueFormat]="euro"
  [activeIndex]="6"
/>`;

  protected readonly revenueAndMargin: ElChartDatum[] = [
    { month: 'Jan', revenue: 118000, margin: 0.18 },
    { month: 'Feb', revenue: 134000, margin: 0.21 },
    { month: 'Mar', revenue: 127000, margin: 0.19 },
    { month: 'Apr', revenue: 149000, margin: 0.23 },
    { month: 'May', revenue: 168000, margin: 0.26 },
    { month: 'Jun', revenue: 161000, margin: 0.24 },
    { month: 'Jul', revenue: 187000, margin: 0.28 },
    { month: 'Aug', revenue: 206000, margin: 0.31 },
  ];

  protected readonly revenueBarsMarginLine: ElChartSeries[] = [
    { key: 'revenue', label: 'Revenue', type: 'bar' },
    { key: 'margin', label: 'Margin', type: 'line', axis: 'right' },
  ];

  protected readonly percent = (value: number) => percentFormat.format(value);

  protected readonly twoAxesCode = `<el-chart
  label="Revenue and margin per month, 2026"
  [data]="revenueAndMargin"
  [series]="[
    { key: 'revenue', label: 'Revenue', type: 'bar' },
    { key: 'margin', label: 'Margin', type: 'line', axis: 'right' },
  ]"
  xKey="month"
  xLabel="Month"
  [valueFormat]="euroShort"
  [tickFormat]="euroShort"
  [y2Format]="percent"
  [y2Max]="0.4"
  xTitle="2026"
  yTitle="Revenue"
  y2Title="Margin"
  dots="all"
/>`;

  protected readonly downloads: ElChartDatum[] = [
    { version: '1.0', downloads: 40 },
    { version: '1.2', downloads: 310 },
    { version: '1.4', downloads: 2600 },
    { version: '2.0', downloads: 18400 },
    { version: '2.1', downloads: 92000 },
  ];

  protected readonly downloadSeries: ElChartSeries[] = [
    { key: 'downloads', label: 'Downloads' },
  ];

  protected readonly logCode = `<el-chart
  type="line"
  label="Downloads per version"
  [data]="downloads"
  [series]="[{ key: 'downloads', label: 'Downloads' }]"
  xKey="version"
  xLabel="Version"
  yScale="log"
  yTitle="Downloads, log scale"
  dots="all"
/>`;

  protected readonly net: ElChartSeries[] = [
    { key: 'net', label: 'Net cash flow' },
  ];

  protected readonly tickets: ElChartDatum[] = [
    { day: 'Mon', opened: 42 },
    { day: 'Tue', opened: 38 },
    { day: 'Wed', opened: null },
    { day: 'Thu', opened: 51 },
    { day: 'Fri', opened: 47 },
  ];

  protected readonly opened: ElChartSeries[] = [
    { key: 'opened', label: 'Tickets opened' },
  ];

  /** Sample data: active users per month, in thousands. */
  protected readonly activeUsers: ElChartDatum[] = [
    { month: 'Jan', users: 18 },
    { month: 'Feb', users: 24 },
    { month: 'Mar', users: 21 },
    { month: 'Apr', users: 30 },
    { month: 'May', users: 38 },
    { month: 'Jun', users: 34 },
    { month: 'Jul', users: 45 },
    { month: 'Aug', users: 52 },
  ];

  protected readonly users: ElChartSeries[] = [{ key: 'users', label: 'Active users' }];

  protected readonly seats: ElChartDatum[] = [
    { month: 'Jan', seats: 10 },
    { month: 'Feb', seats: 10 },
    { month: 'Mar', seats: 15 },
    { month: 'Apr', seats: 15 },
    { month: 'May', seats: 25 },
    { month: 'Jun', seats: 25 },
    { month: 'Jul', seats: 25 },
    { month: 'Aug', seats: 40 },
  ];

  protected readonly seatSeries: ElChartSeries[] = [{ key: 'seats', label: 'Seats' }];

  protected readonly devices: ElChartDatum[] = [
    { month: 'Jan', desktop: 620, mobile: 380 },
    { month: 'Feb', desktop: 640, mobile: 410 },
    { month: 'Mar', desktop: 560, mobile: 470 },
    { month: 'Apr', desktop: 700, mobile: 380 },
    { month: 'May', desktop: 660, mobile: 400 },
    { month: 'Jun', desktop: 590, mobile: 460 },
  ];

  protected readonly deviceSeries: ElChartSeries[] = [
    { key: 'desktop', label: 'Desktop' },
    { key: 'mobile', label: 'Mobile' },
  ];

  protected readonly curveCode = `<el-chart
  type="line"
  curve="monotone"
  dots="all"
  pointLabels
  label="Active users per month, thousands"
  [data]="activeUsers"
  [series]="[{ key: 'users', label: 'Active users' }]"
  xKey="month"
  xLabel="Month"
/>

<el-chart
  type="line"
  curve="step"
  label="Seats included in the plan per month"
  [data]="seats"
  [series]="[{ key: 'seats', label: 'Seats' }]"
  xKey="month"
/>`;

  protected readonly gradientCode = `<el-chart
  type="area"
  curve="monotone"
  fill="gradient"
  dots="last"
  label="Active users per month, thousands"
  [data]="activeUsers"
  [series]="[{ key: 'users', label: 'Active users' }]"
  xKey="month"
  xLabel="Month"
/>`;

  protected readonly expandCode = `<el-chart
  type="area"
  stacked="expand"
  label="Visits by device, share per month"
  [data]="devices"
  [series]="[
    { key: 'desktop', label: 'Desktop' },
    { key: 'mobile', label: 'Mobile' },
  ]"
  xKey="month"
  xLabel="Month"
/>`;

  protected readonly addCode = `npx @ng-elemental/cli add charts/chart`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add theme motion breadcrumb`;

  protected readonly manualFilesCode = `ui/charts/core/core.ts
ui/charts/core/scale.ts
ui/charts/core/chart-legend.ts
ui/charts/core/chart-legend.html
ui/charts/core/chart-legend.scss
ui/charts/core/chart-tooltip.ts
ui/charts/core/chart-tooltip.html
ui/charts/core/chart-tooltip.scss
ui/charts/core/chart-table.ts
ui/charts/core/chart-table.html
ui/charts/core/chart-table.scss
ui/charts/core/chart-export.ts
ui/charts/core/chart-sync.ts
ui/charts/core/chart-highlight.ts
ui/charts/core/chart-toolbar.ts
ui/charts/core/chart-toolbar.html
ui/charts/core/chart-toolbar.scss
ui/charts/chart/chart.ts
ui/charts/chart/chart.html
ui/charts/chart/chart.scss
ui/charts/chart/chart-types.ts
ui/charts/chart/chart-layout.ts
ui/charts/chart/chart-tween.ts
ui/charts/chart/chart-axes.ts
ui/charts/chart/chart-keys.ts
ui/charts/chart/chart-label-buttons.ts
ui/charts/chart/chart-marks.ts
ui/charts/chart/chart-measure.ts
ui/charts/chart/chart-notes.ts
ui/charts/chart/chart-pointer.ts
ui/charts/chart/chart-points.ts
ui/charts/chart/chart-reference-handles.ts
ui/charts/chart/chart-reference-labels.ts
ui/charts/chart/chart-readout.ts
ui/charts/chart/chart-references.ts
ui/charts/chart/chart-rows.ts
ui/charts/chart/chart-selection.ts
ui/charts/chart/chart-series.ts
ui/charts/chart/chart-series-legend.ts
ui/charts/chart/chart-sync-link.ts
ui/charts/chart/chart-tooltip-place.ts
ui/charts/chart/chart-update.ts
ui/charts/chart/chart-value-labels.ts
ui/charts/chart/chart-values.ts
ui/charts/chart/chart-zoom.ts
ui/charts/chart/chart-motion.scss
ui/charts/chart/chart-legend-layout.scss
ui/charts/chart/chart-selection.scss
ui/charts/chart/chart-handles.scss
ui/charts/chart/chart-labels.scss
ui/charts/chart/chart-references.scss
ui/charts/chart/chart-zoom.scss
ui/charts/chart/chart-brush.ts
ui/charts/chart/chart-brush.html
ui/charts/chart/chart-brush.scss
ui/charts/chart/chart-drill.ts
ui/charts/chart/chart-drill.html
ui/charts/chart/chart-drill.scss`;

  protected readonly importSnippet = `import { ElChart, type ElChartDatum } from './ui/charts/chart/chart';`;

  protected readonly usageSnippet = `months: ElChartDatum[] = [
  { month: 'Jan', paid: 4200 },
  { month: 'Feb', paid: 3800 },
  { month: 'Mar', paid: 5100 },
];

<el-chart
  label="Invoices paid per month"
  [data]="months"
  [series]="[{ key: 'paid', label: 'Paid' }]"
  xKey="month"
  xLabel="Month"
/>`;

  protected readonly heroCode = `<el-chart
  label="Invoices paid per month, 2026"
  [data]="invoices"
  [series]="[{ key: 'paid', label: 'Paid' }]"
  xKey="month"
  xLabel="Month"
  [valueFormat]="euro"
/>

// euro = (v: number) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v);`;

  protected readonly lineCode = `<el-chart
  type="line"
  label="Paid and overdue invoices, 2026"
  [data]="invoices"
  [series]="[
    { key: 'paid', label: 'Paid' },
    { key: 'overdue', label: 'Overdue' },
  ]"
  xKey="month"
  xLabel="Month"
  [valueFormat]="euro"
/>`;

  protected readonly groupedCode = `<el-chart
  label="Paid and overdue invoices, January to June"
  [data]="firstHalf"
  [series]="[
    { key: 'paid', label: 'Paid' },
    { key: 'overdue', label: 'Overdue' },
  ]"
  xKey="month"
  xLabel="Month"
  [valueFormat]="euro"
/>`;

  protected readonly negativeCode = `<el-chart
  label="Net cash flow per quarter"
  [data]="[
    { quarter: 'Q1', net: 12400 },
    { quarter: 'Q2', net: -3800 },
    { quarter: 'Q3', net: 8100 },
    { quarter: 'Q4', net: -1200 },
  ]"
  [series]="[{ key: 'net', label: 'Net cash flow' }]"
  xKey="quarter"
  xLabel="Quarter"
  [height]="200"
  [valueFormat]="euro"
  valueLabels="outside"
/>`;

  protected readonly missingCode = `<el-chart
  type="line"
  label="Support tickets opened per day"
  [data]="[
    { day: 'Mon', opened: 42 },
    { day: 'Tue', opened: 38 },
    { day: 'Wed', opened: null },
    { day: 'Thu', opened: 51 },
    { day: 'Fri', opened: 47 },
  ]"
  [series]="[{ key: 'opened', label: 'Tickets opened' }]"
  xKey="day"
  xLabel="Day"
  [height]="180"
  showTable
/>`;

  protected readonly emptyCode = `<el-chart
  label="Invoices paid per month"
  [data]="[]"
  [series]="[{ key: 'paid', label: 'Paid' }]"
  xKey="month"
  emptyText="No invoices paid yet"
  [height]="160"
/>`;

  protected readonly scopedTokensCode = `.billing-dashboard {
  --el-color-chart-1: light-dark(#0f766e, #2dd4bf); /* paid */
  --el-color-chart-2: light-dark(#b45309, #fbbf24); /* overdue */
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description:
        'What the chart shows. Names the plot and is the caption of the data table.',
    },
    {
      name: 'data',
      type: 'ElChartDatum[]',
      default: 'required',
      description:
        'One row per category, drawn in this order. A row holds the category under xKey and a number per series.',
    },
    {
      name: 'series',
      type: 'ElChartSeries[]',
      default: 'required',
      description:
        "The fields to draw: { key, label, color?, type?, axis? }. Colours follow the order, from --el-color-chart-1. type ('bar', 'line' or 'area') overrides the chart's type for one series; axis: 'right' puts it on a second y axis. With two axes, the legend, tooltip, table and announcements add the side to each name: \"Margin (right axis)\".",
    },
    {
      name: 'xKey',
      type: 'string',
      default: 'required',
      description: 'Field in each row that holds the category name.',
    },
    {
      name: 'xLabel',
      type: 'string',
      default: "''",
      description:
        'Header of the category column in the table. Defaults to xKey.',
    },
    {
      name: 'type',
      type: "'bar' | 'line' | 'area'",
      default: "'bar'",
      description:
        'Bars side by side per category, one line per series, or a line with the space under it filled.',
    },
    {
      name: 'orientation',
      type: "'vertical' | 'horizontal'",
      default: "'vertical'",
      description:
        'Bars only. horizontal lists the categories down the side, top to bottom in row order, with the values along the bottom. Names longer than the side column wrap onto two lines. Set height to fit the rows.',
    },
    {
      name: 'barRadius',
      type: 'number',
      default: '4',
      description:
        'Radius of the rounded end of bars in pixels. In a stack only the outer end is rounded. 0 gives square bars.',
    },
    {
      name: 'valueLabels',
      type: "'none' | 'inside' | 'outside'",
      default: "'none'",
      description:
        'Bars only. inside writes each value in its bar or stack segment when it fits. outside writes it past the end of the bar, and a stack gets its total there (100 % stacks get none). Labels that do not fit or would overlap are left out.',
    },
    {
      name: 'valueLabelFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description:
        'Formats value labels. Defaults to valueFormat, or the share in percent with stacked="expand", where the function gets the share from 0 to 1.',
    },
    {
      name: 'activeIndex',
      type: 'number | undefined',
      default: 'undefined',
      description: 'Bars only. Emphasises the bars of the row at this index and dims the others.',
    },
    {
      name: 'hiddenSeries',
      type: 'readonly string[] (model)',
      default: '[]',
      description:
        'Keys of the series that are switched off. The legend buttons change it. Hidden series are left out of the plot, tooltip, table and announcements, and the y axes rescale.',
    },
    {
      name: 'legendToggle',
      type: 'boolean',
      default: 'true',
      description:
        'Makes legend items buttons with aria-pressed that switch their series on and off. Alt+click, a double-click or Alt+Enter shows that series alone (again on the only series shown brings the rest back), and a Show all button appears while any series is off. Set false for a plain list.',
    },
    {
      name: 'selectable',
      type: "'none' | 'single' | 'multiple'",
      default: "'none'",
      description:
        'Lets people select points. single: a click or Space selects one point, and again clears it. multiple: Ctrl or ⌘ with a click, or Space, adds or removes a point, and Shift with a click or Space selects the range from the last point in the same series. A plain click selects only that point. Selected bars get an outline and the other bars dim; on lines and areas the selected points get a ringed dot and the lines dim. Enter still emits pointClick.',
    },
    {
      name: 'selected',
      type: 'readonly string[] (model)',
      default: '[]',
      description:
        'Keys of the selected points: the series key and the row\'s index in data, joined by a colon, e.g. "paid:2". Works with [(selected)]; set it to select from code.',
    },
    {
      name: 'syncId',
      type: 'string',
      default: "''",
      description:
        'Links the chart to the others with the same id: moving the crosshair with the pointer or the arrow keys, or zooming, moves them too, matched by their xKey value. Only the chart with keyboard focus announces its values. ElChartSync (in charts/core) holds the groups; inject it to point a group at a row from code with highlight(id, key). el-sparkline (syncId and keys), el-table (highlightRows and highlightedRow) and any element with the elChartHighlight directive can join a group.',
    },
    {
      name: 'annotations',
      type: 'ElChartAnnotation[]',
      default: '[]',
      description:
        'Notes pinned to points: { at, series?, title, text? }. at is the category, or the date on a time axis; the pin sits on that row\'s value of series (or the first shown series with a value), else at the top of the plot. On horizontal bars the pin sits at the start of its row, inside the plot. Each note is a numbered 24 px pin, a button named "Note 1: title, at" that opens the note; Escape closes it. The notes are also a table in the table view and a sentence in the description.',
    },
    {
      name: 'annotationsEditable',
      type: 'boolean',
      default: 'false',
      description:
        'Shows Edit and Delete on an open note. The chart only emits annotationEdit and annotationDelete; change annotations to apply them.',
    },
    {
      name: 'axisLabelButtons',
      type: 'boolean',
      default: 'false',
      description:
        'Makes the category labels buttons that emit axisLabelClick, for filtering or sorting by a category. They are a group named by xLabel (or "Categories"), each with a hit area at least 24 px tall. Under a vertical chart they are one tab stop after the plot, with ←, →, Home and End between them, and labels left out for room are skipped. Beside horizontal bars they are one tab stop before the plot, with ↑, ↓, Home and End. Category axes only, not dates.',
    },
    {
      name: 'labelButtons',
      type: 'boolean',
      default: 'false',
      description:
        'Makes the value labels of bars (valueLabels) and the point labels of lines and areas (pointLabels) buttons that emit labelClick. Each set is a group, one tab stop after the plot, with the arrow keys, Home and End between its labels; each label has a hit area of at least 24 × 24 px. Labels left out for room are not buttons.',
    },
    {
      name: 'drillable',
      type: 'boolean',
      default: 'false',
      description:
        'A click or Enter on a category emits drillDown with the row, and the cursor turns into a pointer. With selectable on, Ctrl, ⌘ or Shift with a click still selects; a plain click opens. Put the chart in el-chart-drill for the breadcrumb and the focus moves, or handle drillDown yourself.',
    },
    {
      name: 'legendPosition',
      type: "'top' | 'right' | 'bottom' | 'none'",
      default: "'top'",
      description:
        'Where the legend goes. right puts it beside the plot at the inline end (the left, right to left), one item per line; under 480 px of chart width it moves under the plot. none leaves it out.',
    },
    {
      name: 'legendValues',
      type: 'boolean',
      default: 'false',
      description:
        "Shows each series' value after its name: the value under the crosshair while the pointer or keyboard is on a point, else the last value on screen. Formatted like the tooltip. The legend is not a live region; the focused point's announcement carries the values.",
    },
    {
      name: 'legendTotal',
      type: 'string',
      default: "''",
      description:
        'With legendValues, the name of a last row with the sum of the shown series on the left axis, e.g. "Total". Empty leaves it out.',
    },
    {
      name: 'legendMax',
      type: 'number | undefined',
      default: 'undefined',
      description:
        'Most series listed in the legend. The rest go behind a "+ N more" button that opens a popover with their toggles; its name counts the ones switched off, "+ 2 more (1 off)". Escape or a click outside closes it.',
    },
    {
      name: 'legendTemplate',
      type: 'TemplateRef<{ $implicit: ElChartLegendItem; index: number }> | null',
      default: 'null',
      description:
        'Custom content for each legend item in place of the marker, name and value: an icon, a sparkline, another format. The item has label, color, hidden and value. The toggle button stays around it, so its text becomes the button name.',
    },
    {
      name: 'y2Min / y2Max',
      type: 'number | undefined',
      default: 'undefined',
      description:
        "Range of the right y axis, for series with axis: 'right'. Defaults to 0, or a round number under negative data, up to a round number above the data.",
    },
    {
      name: 'y2Format',
      type: '((value: number) => string) | null',
      default: 'null',
      description:
        'Formats the right axis labels and the values of its series in the tooltip, the table and what is announced. Defaults to the app locale.',
    },
    {
      name: 'yTicks',
      type: 'number | undefined',
      default: 'undefined',
      description:
        'About how many steps the y axes get. Ticks stay on round numbers, so the count can differ by one. Defaults to one per 56 px of height.',
    },
    {
      name: 'yScale',
      type: "'linear' | 'log'",
      default: "'linear'",
      description:
        'log spaces the left axis by powers of ten, for values across several orders of magnitude. Values at or below zero are left out, and series on a log axis do not stack.',
    },
    {
      name: 'xTitle / yTitle / y2Title',
      type: 'string',
      default: "''",
      description:
        'Titles under the x axis and beside the left and right y axes. The left title reads from bottom to top, the right one from top to bottom.',
    },
    {
      name: 'stacked',
      type: "boolean | 'expand'",
      default: 'false',
      description:
        "Stacks the series of each row: bars on top of each other, areas as layers. The y axis covers the totals. 'expand' stacks each row's shares to 100 % with a percent axis. Lines are not stacked. Bars and areas stack separately, and so does each axis.",
    },
    {
      name: 'curve',
      type: "'linear' | 'monotone' | 'step' | 'step-before' | 'step-after'",
      default: "'linear'",
      description:
        'How lines and area edges go from point to point: straight, smooth without overshooting a point, or in steps that change halfway, at the next point or at the end.',
    },
    {
      name: 'dots',
      type: "'hover' | 'all' | 'last' | 'none'",
      default: "'hover'",
      description:
        'Dots on lines and areas: on the point under the pointer or keyboard, on every point, on the last point of each series, or none.',
    },
    {
      name: 'dotSize',
      type: 'number',
      default: '4',
      description: 'Radius of the dots in pixels. They have an outline in the surface colour.',
    },
    {
      name: 'pointLabels',
      type: 'boolean',
      default: 'false',
      description:
        'Writes the value at points of lines and areas, formatted by valueFormat (the share with stacked="expand"). A label that would overlap another is left out; the last, first and turning points go first.',
    },
    {
      name: 'fill',
      type: "'solid' | 'gradient' | 'none'",
      default: "'solid'",
      description: 'How areas are filled: flat, fading towards the bottom, or not at all (the line only).',
    },
    {
      name: 'gaps',
      type: "'gap' | 'connect'",
      default: "'gap'",
      description: 'A missing value breaks the line and area, or the points either side are joined.',
    },
    {
      name: 'xType',
      type: "'category' | 'time'",
      default: "'category'",
      description:
        'With time, xKey holds a Date, a timestamp or a date string, rows are placed by date and the axis shows round dates. Rows must be in time order.',
    },
    {
      name: 'xFormat',
      type: '((value: Date) => string) | null',
      default: 'null',
      description:
        'Formats dates in the tooltip, table and announcements with xType="time". Defaults to the app locale, with the time when any row has one.',
    },
    {
      name: 'height',
      type: 'number',
      default: '240',
      description:
        'Height of the plot in pixels. The width follows the container. About one value tick per 56 px of height, or per 80 px of width for horizontal bars.',
    },
    {
      name: 'yMin',
      type: 'number | undefined',
      default: 'undefined',
      description:
        'Lowest value on the y axis. Defaults to 0, or a round number under negative data.',
    },
    {
      name: 'yMax',
      type: 'number | undefined',
      default: 'undefined',
      description:
        'Highest value on the y axis. Defaults to a round number above the data.',
    },
    {
      name: 'valueFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description:
        'Formats values in the tooltip, the table and what is announced. Defaults to Intl.NumberFormat in the app locale.',
    },
    {
      name: 'tickFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description:
        'Formats the labels of the value axis: the y axis, or the bottom axis of horizontal bars. Defaults to the app locale, compact (12K) when the axis reaches 10,000.',
    },
    {
      name: 'animate',
      type: 'boolean',
      default: 'true',
      description:
        'Bars grow from their base, areas fill in and lines draw from the start the first time a fifth of the chart is on screen, over 700 ms (--el-duration-slower); dots and labels fade in after. It runs once per chart. After it, new data with the same rows moves the marks and the y axis from the old values to the new ones over 700 ms, starting from where they are if data changes mid-way; other changes draw at once. Off under reduced motion, on the server and with false.',
    },
    {
      name: 'tooltipIndicator',
      type: "'square' | 'dot' | 'line' | 'dashed'",
      default: "'square'",
      description: 'The colour mark before each series in the tooltip.',
    },
    {
      name: 'tooltipHideLabel / tooltipHideIndicator',
      type: 'boolean',
      default: 'false',
      description: 'Leave the category heading, or the colour marks, out of the tooltip.',
    },
    {
      name: 'tooltipTemplate',
      type: 'TemplateRef<ElChartTooltipContext> | null',
      default: 'null',
      description:
        'Custom content for the tooltip card. Context: the rows as $implicit ({ label, color, value }), heading, and index, the row\'s index in data. The card, its placement and the announcement stay the same.',
    },
    {
      name: 'range',
      type: 'ElChartRange | null (model)',
      default: 'null',
      description:
        'The part of the x axis on screen, { from, to }, both ends included: dates or timestamps on a time axis, row indexes on a category axis. null shows every row. Zooming, panning and el-chart-brush change it; bind it with [(range)]. The y axes rescale to the rows on screen, and the table lists those rows.',
    },
    {
      name: 'zoom',
      type: 'boolean',
      default: 'false',
      description:
        'Zoom out, Zoom in and Reset zoom buttons above the plot; + and - on the focused plot; Ctrl or ⌘ with the wheel, or a trackpad pinch; a two-finger pinch on touch screens; a drag to pan; a double-click to reset. When zoomed in, the arrow keys move the view past the edge. Vertical charts only.',
    },
    {
      name: 'references',
      type: 'ElChartReference[]',
      default: '[]',
      description:
        "Lines ({ kind: 'line', label, value, axis?, color?, style? }), bands ({ kind: 'band', label, from, to, axis?, color? }) and event markers ({ kind: 'marker', label, at, color? }). axis is y (default), y2 or x; color is neutral (default), success, warning, error or info; style is dashed (default) or solid. Bands are drawn behind the series, lines and markers in front. Values on y and y2 widen the axis unless yMin or yMax is set. A line on y or y2 with draggable: true gets a handle, a slider with min and max (default: the ends of its axis) and step (default 1); not on a log axis.",
    },
    {
      name: 'legend',
      type: 'boolean',
      default: 'true',
      description:
        'Shows the legend. It only appears with two or more series. false is the same as legendPosition="none".',
    },
    {
      name: 'grid',
      type: 'boolean',
      default: 'true',
      description: 'Lines at each value tick: across the plot, or up it for horizontal bars.',
    },
    {
      name: 'showTable',
      type: 'boolean',
      default: 'false',
      description:
        'Shows the data table under the chart. Without it the table is still there for screen readers.',
    },
    {
      name: 'emptyText',
      type: 'string',
      default: "'No data to show'",
      description: 'Shown in place of the plot when data is empty.',
    },
  ];
}
