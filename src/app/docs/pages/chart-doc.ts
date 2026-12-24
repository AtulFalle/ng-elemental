import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElChart,
  type ElChartDatum,
  type ElChartSeries,
} from '@ng-elemental/ui/chart/chart';
import {
  ElDonutChart,
  type ElDonutSlice,
} from '@ng-elemental/ui/chart/donut-chart';
import { ElGauge } from '@ng-elemental/ui/chart/gauge';
import { ElSparkline } from '@ng-elemental/ui/chart/sparkline';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const euroFormat = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

@Component({
  selector: 'app-chart-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElChart,
    ElSparkline,
    ElDonutChart,
    ElGauge,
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
  styleUrl: './page.scss',
})
export class ChartDocPage {
  protected readonly installTab = signal('cli');

  protected readonly euro = (value: number) => euroFormat.format(value);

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

  protected readonly addCode = `npx @ng-elemental/cli add chart`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add theme`;

  protected readonly manualFilesCode = `ui/chart/scale.ts
ui/chart/chart.ts
ui/chart/chart.html
ui/chart/chart.scss
ui/chart/chart-legend.ts
ui/chart/chart-legend.html
ui/chart/chart-legend.scss
ui/chart/chart-tooltip.ts
ui/chart/chart-tooltip.html
ui/chart/chart-tooltip.scss
ui/chart/chart-table.ts
ui/chart/chart-table.html
ui/chart/chart-table.scss`;

  protected readonly importSnippet = `import { ElChart, type ElChartDatum } from './ui/chart/chart';`;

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

  protected readonly scaleCode = `import { bandScale, linearScale, linePath, niceTicks } from './ui/chart/scale';

const ticks = niceTicks(0, 4280, 4);         // [0, 2000, 4000, 6000]
const y = linearScale([0, 6000], [120, 0]);  // value to pixel, 0 at the bottom
const bands = bandScale(12, [0, 480]);       // one slot per month
const d = linePath(values.map((v, i) => ({ x: bands[i].centre, y: y(v) })));`;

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
        'The fields to draw: { key, label, color? }. Colours follow the order, from --el-color-chart-1.',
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
      name: 'stacked',
      type: 'boolean',
      default: 'false',
      description:
        'Stacks the series of each row: bars on top of each other, areas as layers. The y axis covers the totals. Lines are not stacked.',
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
        'Height of the plot in pixels. The width follows the container. About one y tick per 56 px.',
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
        'Formats y-axis labels. Defaults to the app locale, compact (12K) when the axis reaches 10,000.',
    },
    {
      name: 'legend',
      type: 'boolean',
      default: 'true',
      description: 'Shows the legend. It only appears with two or more series.',
    },
    {
      name: 'grid',
      type: 'boolean',
      default: 'true',
      description: 'Horizontal lines at each y tick.',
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

  protected readonly signupTrend = [61, 58, 70, 74, 69, 81, 88, 84, 92, 97, 95, 104, 109, 112];
  protected readonly revenueTrend = [
    2100, 2350, 1980, 2400, 2620, 2580, 2900, 3050, 2870, 3120, 3300, 3260, 3480, 3610,
  ];
  protected readonly refundTrend = [3, 1, 4, 2, 0, 5, 2, 1, 3, 6, 2, 1, 0, 2];

  protected readonly sparklineCode = `<el-sparkline label="Daily sign-ups, last 14 days" [data]="signups" />

<el-sparkline type="area" label="Daily revenue, last 14 days"
  [data]="revenue" [valueFormat]="euro" />

<el-sparkline type="bar" label="Refunds per day, last 14 days"
  [data]="refunds" color="var(--el-color-chart-2)" />

<!-- In a stat -->
<el-stat label="Sign-ups" value="112" delta="+84%">
  <el-sparkline elStatChart label="Daily sign-ups" [data]="signups" />
</el-stat>`;

  protected readonly sparklineProps: PropDefinition[] = [
    {
      name: 'data',
      type: 'readonly (number | null)[]',
      default: '',
      description: 'The values in order, required. A null leaves a gap.',
    },
    {
      name: 'label',
      type: 'string',
      default: '',
      description:
        'What the values are, required. Starts the accessible name, which goes on with the first, last, lowest and highest value.',
    },
    {
      name: 'type',
      type: "'line' | 'area' | 'bar'",
      default: "'line'",
      description: 'Bars start at zero; a line or area spans the lowest to the highest value.',
    },
    {
      name: 'height',
      type: 'number',
      default: '32',
      description: 'Height in pixels. The width follows the container.',
    },
    {
      name: 'color',
      type: 'string',
      default: "''",
      description: 'Any CSS colour. Defaults to --el-color-chart-1.',
    },
    {
      name: 'valueFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description: 'Formats the numbers in the accessible name. Defaults to the app locale.',
    },
  ];

  protected readonly paymentMethods: ElDonutSlice[] = [
    { label: 'Card', value: 1240 },
    { label: 'Bank transfer', value: 460 },
    { label: 'PayPal', value: 210 },
    { label: 'Invoice', value: 90 },
  ];

  protected readonly donutCode = `<el-donut-chart
  label="Payments by method, March"
  totalLabel="payments"
  [data]="payments"
/>

// payments: ElDonutSlice[] = [
//   { label: 'Card', value: 1240 },
//   { label: 'Bank transfer', value: 460 },
//   { label: 'PayPal', value: 210 },
//   { label: 'Invoice', value: 90 },
// ];`;

  protected readonly percent = (value: number) => `${value}%`;
  protected readonly score = (value: number) => String(value);

  protected readonly gaugeCode = `<el-gauge label="Storage used" [value]="72" [valueFormat]="percent" />

<el-gauge
  label="Credit score"
  [value]="720"
  [min]="300"
  [max]="850"
  color="var(--el-color-success)"
/>

// percent = (v: number) => \`\${v}%\`;`;

  protected readonly donutProps: PropDefinition[] = [
    {
      name: 'data',
      type: '{ label: string; value: number; color?: string }[]',
      default: '',
      description:
        'The slices, required, clockwise from the top. Zero and negative values are left out. Colours default to --el-color-chart-1 and up.',
    },
    {
      name: 'label',
      type: 'string',
      default: '',
      description: 'What the chart shows, required. The accessible name of the figure and its legend.',
    },
    {
      name: 'totalLabel',
      type: 'string',
      default: "'Total'",
      description: 'Word under the total in the middle. Empty hides it.',
    },
    {
      name: 'size',
      type: 'number',
      default: '160',
      description: 'Diameter of the ring in pixels. It shrinks to fit a narrow container.',
    },
    {
      name: 'thickness',
      type: 'number',
      default: '0.3',
      description: 'Width of the ring as a share of the radius, from 0.1 to 0.6.',
    },
    {
      name: 'valueFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description: 'Formats the total and the values in the legend. Defaults to the app locale.',
    },
  ];

  protected readonly gaugeProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'number | null',
      default: '',
      description:
        'The value, required. Null shows "No data". A value past either end fills the arc to that end and keeps its real number in the text.',
    },
    {
      name: 'label',
      type: 'string',
      default: '',
      description: 'What the value is, required. The accessible name, also shown under the value.',
    },
    { name: 'min', type: 'number', default: '0', description: 'Start of the range.' },
    { name: 'max', type: 'number', default: '100', description: 'End of the range.' },
    {
      name: 'hideLabel',
      type: 'boolean',
      default: 'false',
      description: 'Hides the label under the value when a heading beside the gauge already says it.',
    },
    {
      name: 'size',
      type: 'number',
      default: '200',
      description: 'Width in pixels; the height is half of it plus the range. It shrinks to fit.',
    },
    {
      name: 'thickness',
      type: 'number',
      default: '0.2',
      description: 'Width of the arc as a share of the radius, from 0.1 to 0.5.',
    },
    {
      name: 'color',
      type: 'string',
      default: "''",
      description: 'Any CSS colour for the filled part. Defaults to --el-color-chart-1.',
    },
    {
      name: 'valueFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description: 'Formats the value and the ends of the range. Defaults to the app locale.',
    },
  ];

  protected readonly legendProps: PropDefinition[] = [
    {
      name: 'items',
      type: '{ label: string; color: string }[]',
      default: 'required',
      description: 'Series names and colours, in order.',
    },
    {
      name: 'marker',
      type: "'square' | 'line'",
      default: "'square'",
      description: 'Square for bars and slices, a short line for lines.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Legend'",
      description: 'Accessible name of the list.',
    },
  ];

  protected readonly tooltipProps: PropDefinition[] = [
    {
      name: 'heading',
      type: 'string',
      default: "''",
      description: 'The category, such as the month.',
    },
    {
      name: 'rows',
      type: '{ label: string; value: string; color: string }[]',
      default: 'required',
      description:
        'One line per series with its formatted value. The card is aria-hidden: announce the same text yourself.',
    },
  ];

  protected readonly tableProps: PropDefinition[] = [
    {
      name: 'caption',
      type: 'string',
      default: 'required',
      description: 'What the table shows, usually the chart label.',
    },
    {
      name: 'columns',
      type: 'string[]',
      default: 'required',
      description: 'Column headers. The first heads the row names.',
    },
    {
      name: 'rows',
      type: 'string[][]',
      default: 'required',
      description: 'Cell text per row. The first cell is the row header.',
    },
    {
      name: 'visible',
      type: 'boolean',
      default: 'false',
      description:
        'Shows the table on screen. Hidden, it is still read by screen readers.',
    },
  ];

  protected readonly scaleFunctions: PropDefinition[] = [
    {
      name: 'niceTicks(min, max, count?)',
      type: 'number[]',
      default: 'count 5',
      description:
        'Round tick values (1, 2 or 5 times a power of ten) covering min to max.',
    },
    {
      name: 'niceDomain(min, max, count?)',
      type: '[number, number]',
      default: 'count 5',
      description:
        'min and max widened to whole steps, so the axis starts and ends on a tick.',
    },
    {
      name: 'linearScale(domain, range)',
      type: '(value: number) => number',
      default: '',
      description:
        'Maps values to pixels in a straight line. Pass [height, 0] as range for a y axis.',
    },
    {
      name: 'bandScale(count, range, inner?, outer?)',
      type: 'ElChartBand[]',
      default: 'inner 0.2, outer 0.1',
      description:
        'Splits the range into equal slots with gaps: { start, width, centre } each.',
    },
    {
      name: 'bandIndexAt(position, count, range)',
      type: 'number',
      default: '',
      description:
        'The slot under a pointer position, clamped to the first and last.',
    },
    {
      name: 'linePath(points) / barPath(x, width, base, value, radius?)',
      type: 'string',
      default: 'radius 4',
      description:
        'SVG path data. A null point breaks the line; a bar is rounded at the end away from the base.',
    },
    {
      name: 'areaPath(top, bottom)',
      type: 'string',
      default: '',
      description:
        'SVG path of the area between two lines of points. A null in either breaks the area.',
    },
    {
      name: 'stackValues(rows, keys) / stackExtent(stacks)',
      type: '[number, number] | null',
      default: '',
      description:
        'Start and end of each value in its stack, positives up and negatives down from 0, and the range all stacks cover.',
    },
    {
      name: 'timeTicks(start, end, count?)',
      type: '{ ticks: number[]; unit }',
      default: 'count 5',
      description:
        'Round dates between two timestamps: whole minutes, hours, local midnights, firsts of the month or new years.',
    },
    {
      name: 'nearestIndex(sorted, position)',
      type: 'number',
      default: '',
      description: 'Index of the closest of ascending positions, by binary search.',
    },
    {
      name: 'chartColor(index)',
      type: 'string',
      default: '',
      description:
        'var(--el-color-chart-N) for a 0-based series index. Repeats after eight.',
    },
    {
      name: 'tickLabelStep(count, available, labelWidth)',
      type: 'number',
      default: '',
      description: 'Show every n-th label so labels of that width fit.',
    },
  ];
}
