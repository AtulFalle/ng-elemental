import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElChart,
  type ElChartDatum,
  type ElChartSeries,
} from '@ng-elemental/ui/chart/chart';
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
      type: "'bar' | 'line'",
      default: "'bar'",
      description: 'Bars side by side per category, or one line per series.',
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
