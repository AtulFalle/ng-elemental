import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElChart,
  type ElChartDatum,
  type ElChartSeries,
} from '@ng-elemental/ui/charts/chart/chart';
import {
  ElDonutChart,
  type ElDonutSlice,
} from '@ng-elemental/ui/charts/donut/donut-chart';
import { ElGauge } from '@ng-elemental/ui/charts/gauge/gauge';
import {
  ElRadialBarChart,
  type ElRadialBar,
} from '@ng-elemental/ui/charts/radial-bar/radial-bar-chart';
import {
  ElScatterChart,
  type ElScatterSeries,
} from '@ng-elemental/ui/charts/scatter/scatter-chart';
import {
  ElRadarChart,
  type ElRadarSeries,
} from '@ng-elemental/ui/charts/radar/radar-chart';
import { ElSparkline } from '@ng-elemental/ui/charts/sparkline/sparkline';
import { ElHeatmap } from '@ng-elemental/ui/charts/heatmap/heatmap';
import { ElChartToolbar } from '@ng-elemental/ui/charts/core/chart-toolbar';
import { CHART_PAGES, type PropDefinition } from '../../nav';
import { CHART_FAMILIES, ChartGallery } from './chart-gallery';
import { CodeBlock } from '../../ui/code-block';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

/** /docs/charts: the charts module, every chart with a live preview, and the shared core. */
@Component({
  selector: 'app-charts-overview-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElChart,
    ElDonutChart,
    ElGauge,
    ElRadarChart,
    ElRadialBarChart,
    ElScatterChart,
    ElSparkline,
    ElChartToolbar,
    ElHeatmap,
    ChartGallery,
    CodeBlock,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './charts-overview.html',
  styleUrls: ['../page.scss', './charts-overview.scss'],
})
export class ChartsOverviewPage {
  protected readonly charts = CHART_PAGES;

  protected readonly families = CHART_FAMILIES;
  protected readonly variantCount = CHART_FAMILIES.reduce((n, f) => n + f.variants.length, 0);

  /** Sample data: invoices paid per month. */
  protected readonly invoices: ElChartDatum[] = [
    { month: 'Jan', paid: 4200 },
    { month: 'Feb', paid: 3800 },
    { month: 'Mar', paid: 5100 },
    { month: 'Apr', paid: 4700 },
    { month: 'May', paid: 5600 },
    { month: 'Jun', paid: 6100 },
  ];

  protected readonly paid: ElChartSeries[] = [{ key: 'paid', label: 'Paid' }];

  protected readonly signupTrend = [
    61, 58, 70, 74, 69, 81, 88, 84, 92, 97, 95, 104, 109, 112,
  ];

  protected readonly paymentMethods: ElDonutSlice[] = [
    { label: 'Card', value: 1240 },
    { label: 'Bank transfer', value: 460 },
    { label: 'PayPal', value: 210 },
  ];

  protected readonly targets: ElRadialBar[] = [
    { label: 'Revenue', value: 82 },
    { label: 'New accounts', value: 64 },
    { label: 'Renewals', value: 41 },
  ];

  protected readonly latency: ElScatterSeries[] = [
    {
      label: 'Requests',
      points: [
        { x: 120, y: 82 }, { x: 180, y: 90 }, { x: 240, y: 96 }, { x: 310, y: 110 },
        { x: 360, y: 104 }, { x: 420, y: 128 }, { x: 480, y: 141 }, { x: 540, y: 150 },
        { x: 600, y: 172 }, { x: 660, y: 168 }, { x: 720, y: 196 }, { x: 780, y: 214 },
      ],
    },
  ];

  protected readonly skillAxes = ['Design', 'Frontend', 'Backend', 'Testing', 'Ops'];

  protected readonly skills: ElRadarSeries[] = [
    { label: 'Team A', values: [4, 5, 3, 4, 2] },
  ];

  protected readonly heatRows = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  protected readonly heatColumns = ['06:00', '09:00', '12:00', '15:00', '18:00'];

  /** Sample data: sign-ups by weekday and time of day. */
  protected readonly heatValues = [
    [6, 28, 34, 30, 18],
    [7, 31, 38, 33, 20],
    [5, 27, 36, 35, 22],
    [6, 30, 40, 31, 19],
    [4, 22, 29, 24, 15],
  ];

  protected readonly percent = (value: number) => `${value}%`;

  protected readonly addCode = 'npx @ng-elemental/cli add charts/sparkline';

  protected readonly listCode = 'npx @ng-elemental/cli list --category charts';

  protected readonly treeCode = `src/app/ui/
  charts/
    core/
      core.ts
      scale.ts
      chart-legend.ts
      chart-tooltip.ts
      chart-table.ts
      chart-export.ts
      chart-toolbar.ts
    sparkline/
      sparkline.ts
      sparkline.html
      sparkline.scss
  theme/`;

  protected readonly toolbarCode = `<div class="chart-header">
  <strong>Payments by method</strong>
  <el-chart-toolbar [chart]="payments" />
</div>
<el-donut-chart #payments label="Payments by method" [data]="methods" />`;

  protected readonly toolbarProps: PropDefinition[] = [
    {
      name: 'chart',
      type: 'ElChartExportable',
      default: 'required',
      description:
        'The chart the buttons act on, usually a template reference such as #payments. Any El chart works.',
    },
    {
      name: 'scale',
      type: 'number',
      default: '2',
      description: 'Pixels per CSS pixel in the PNG. The menu item says it, e.g. "Download PNG (2×)".',
    },
    {
      name: 'filename',
      type: 'string',
      default: "''",
      description:
        "File name without the extension. Empty uses the chart's label in lower case with dashes, e.g. payments-by-method-sample-data.png.",
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "''",
      description: 'Name of the toolbar. Empty reads "Chart: " and the chart\'s label.',
    },
  ];

  protected readonly exportFunctions: PropDefinition[] = [
    {
      name: 'exportChartSvg(host, label, options?)',
      type: 'string',
      default: '',
      description:
        'Reads the chart drawn in host: SVG shapes with their computed paint as attributes, HTML text as <text> where it sits, colours as rgb(). Saves the file unless options.download is false.',
    },
    {
      name: 'exportChartPng(host, label, options?)',
      type: 'Promise<Blob | null>',
      default: '',
      description:
        'The same drawing as a PNG at options.scale (2). Text is drawn with the fonts loaded in the page.',
    },
    {
      name: 'chartCsv(columns, rows)',
      type: 'string',
      default: '',
      description: 'Rows of cells as CSV, quoting cells with commas, quotes or line breaks.',
    },
    {
      name: 'copyChartCsv(columns, rows)',
      type: 'Promise<boolean>',
      default: '',
      description: 'Puts that CSV on the clipboard. False when the browser refuses.',
    },
    {
      name: 'chartFileName(label)',
      type: 'string',
      default: '',
      description: "'Invoices paid per month' to 'invoices-paid-per-month'; 'chart' when nothing is left.",
    },
  ];

  protected readonly scaleCode = `import { bandScale, linearScale, linePath, niceTicks } from './ui/charts/core/scale';

const ticks = niceTicks(0, 4280, 4);         // [0, 2000, 4000, 6000]
const y = linearScale([0, 6000], [120, 0]);  // value to pixel, 0 at the bottom
const bands = bandScale(12, [0, 480]);       // one slot per month
const d = linePath(values.map((v, i) => ({ x: bands[i].centre, y: y(v) })));`;

  protected readonly legendProps: PropDefinition[] = [
    {
      name: 'items',
      type: "{ label: string; color: string; marker?: 'square' | 'line'; hidden?: boolean; value?: string }[]",
      default: 'required',
      description:
        'Series names and colours, in order. An item\'s marker overrides the legend\'s, for charts that mix bars and lines. hidden draws the item as switched off. value is shown after the name, such as the value under the crosshair.',
    },
    {
      name: 'toggleable',
      type: 'boolean',
      default: 'false',
      description:
        'Makes each item a button with aria-pressed. Emits itemToggle with the item\'s index when pressed, and itemHover with the index on hover or focus (null when it leaves).',
    },
    {
      name: 'isolatable',
      type: 'boolean',
      default: 'false',
      description:
        'With toggleable: Alt+click, a double-click or Alt+Enter emits itemIsolate with the index, and a Show all button (emits showAll) appears while any item is hidden.',
    },
    {
      name: 'orientation',
      type: "'row' | 'column'",
      default: "'row'",
      description: 'row wraps the items in a line, for a legend above or below a chart; column stacks them, for one beside it.',
    },
    {
      name: 'total',
      type: '{ label: string; value: string } | null',
      default: 'null',
      description: 'A last row under the items, such as the sum of the values.',
    },
    {
      name: 'max',
      type: 'number | undefined',
      default: 'undefined',
      description:
        'Most items listed. The rest go behind a "+ N more" button with aria-expanded that opens them in a popover; Escape or a click outside closes it.',
    },
    {
      name: 'template',
      type: 'TemplateRef<{ $implicit: ElChartLegendItem; index: number }> | null',
      default: 'null',
      description: 'Custom content for each item, in place of the marker, name and value. The button around it stays.',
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
    {
      name: 'indicator',
      type: "'square' | 'dot' | 'line' | 'dashed'",
      default: "'square'",
      description: 'The colour mark before each series name.',
    },
    {
      name: 'hideLabel / hideIndicator',
      type: 'boolean',
      default: 'false',
      description: 'Leave out the heading, or the colour marks.',
    },
    {
      name: 'template / index',
      type: 'TemplateRef<ElChartTooltipContext> | null / number',
      default: 'null / 0',
      description:
        'Custom content for the card, with the rows as $implicit, heading and index in its context.',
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
    {
      name: 'references',
      type: 'string[][]',
      default: '[]',
      description:
        'Reference lines, bands and events as cells (label, type, value), listed in a second table captioned "<caption>: references".',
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
      name: 'linePath(points, curve?, gaps?) / barPath(x, width, base, value, radius?)',
      type: 'string',
      default: "curve 'linear', gaps 'gap', radius 4",
      description:
        "SVG path data. curve is 'linear', 'monotone' (smooth, never past a point) or a step; a null point breaks the line unless gaps is 'connect'. A bar is rounded at the end away from the base; radius 0 gives a plain rectangle.",
    },
    {
      name: 'barPathH(y, height, base, value, radius?)',
      type: 'string',
      default: 'radius 4',
      description:
        'The same for a horizontal bar: base and value are x positions, and the end away from the base is rounded.',
    },
    {
      name: 'logScale(domain, range) / logDomain(min, max) / logTicks(min, max, count?)',
      type: '(value: number) => number / [number, number] / number[]',
      default: 'count 5',
      description:
        'A base-10 scale for values above zero. logDomain rounds out to powers of ten; logTicks gives the powers of ten, with 2 and 5 times each when there are fewer decades than count.',
    },
    {
      name: 'areaPath(top, bottom, curve?, gaps?)',
      type: 'string',
      default: "curve 'linear', gaps 'gap'",
      description:
        'SVG path of the area between two lines of points, both edges drawn with curve. A null in either breaks the area unless gaps is connect.',
    },
    {
      name: 'stackValues(rows, keys, expand?) / stackExtent(stacks)',
      type: '[number, number] | null',
      default: 'expand false',
      description:
        "Start and end of each value in its stack, positives up and negatives down from 0, and the range all stacks cover. With expand, values are each row's shares, so stacks reach 1.",
    },
    {
      name: 'placeLabels(candidates, width, options?)',
      type: 'ElChartPlacedLabel[]',
      default: 'charWidth 7.5, lineHeight 16',
      description:
        'The value labels that fit without overlapping, highest priority first, each above its point or below it near the top.',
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
      description:
        'Index of the closest of ascending positions, by binary search.',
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
