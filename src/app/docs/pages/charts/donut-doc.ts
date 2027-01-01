import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElDonutChart,
  type ElDonutSlice,
} from '@ng-elemental/ui/charts/donut/donut-chart';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsExample } from '../../ui/docs-example';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

const euroFormat = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

/** /docs/charts/donut */
@Component({
  selector: 'app-donut-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElDonutChart,
    ElButton,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './donut-doc.html',
  styleUrls: ['../page.scss', './donut-doc.scss'],
})
export class DonutDocPage {
  protected readonly installTab = signal('cli');

  protected readonly euro = (value: number) => euroFormat.format(value);

  protected readonly paymentMethods: ElDonutSlice[] = [
    { label: 'Card', value: 1240 },
    { label: 'Bank transfer', value: 460 },
    { label: 'PayPal', value: 210 },
    { label: 'Invoice', value: 90 },
  ];

  /** Sample data for the same methods a month later, so the slices move. */
  protected readonly paymentsApril: ElDonutSlice[] = [
    { label: 'Card', value: 980 },
    { label: 'Bank transfer', value: 720 },
    { label: 'PayPal', value: 340 },
    { label: 'Invoice', value: 160 },
  ];

  protected readonly april = signal(false);

  /** Labels of the slices switched off in the legend example. */
  protected readonly hiddenSlices = signal<readonly string[]>([]);

  protected readonly legendCode = `<el-donut-chart
  label="Payments by method, March"
  totalLabel="payments"
  [data]="payments"
  legendToggle
  [(hiddenSlices)]="hidden"
/>

// hidden = signal<readonly string[]>([]);`;

  /** Sample data for the legend layout example: visits by source. */
  protected readonly sources: ElDonutSlice[] = [
    { label: 'Search', value: 4200 },
    { label: 'Direct', value: 2600 },
    { label: 'Newsletter', value: 1300 },
    { label: 'Social', value: 900 },
    { label: 'Partners', value: 420 },
    { label: 'Ads', value: 310 },
    { label: 'Podcasts', value: 150 },
    { label: 'Events', value: 120 },
  ];

  protected readonly layoutCode = `<el-donut-chart
  label="Visits by source"
  totalLabel="visits"
  [data]="sources"
  legendPosition="bottom"
  [legendMax]="4"
/>

<!-- Your own rows -->
<ng-template #row let-item>
  <strong>{{ item.label }}</strong> {{ item.percentText }}
</ng-template>
<el-donut-chart label="Visits by source" [data]="sources" [legendTemplate]="row" />`;

  protected readonly costs: ElDonutSlice[] = [
    { label: 'Hosting', value: 1850, color: 'var(--el-color-chart-1)' },
    { label: 'Payroll tools', value: 620, color: 'var(--el-color-chart-3)' },
    { label: 'Other', value: 240, color: 'var(--el-color-outline)' },
  ];

  /** Sample data with two small slices. */
  protected readonly methods: ElDonutSlice[] = [
    { label: 'Card', value: 920 },
    { label: 'Bank transfer', value: 480 },
    { label: 'Wallet', value: 360 },
    { label: 'Invoice', value: 160 },
    { label: 'Gift card', value: 50 },
    { label: 'Cash', value: 30 },
  ];

  protected readonly pieCode = `<el-donut-chart
  label="Payments by method, April"
  labels="outside"
  [data]="methods"
  [hole]="0"
  [legend]="false"
  [size]="200"
/>

// methods: ElDonutSlice[] = [
//   { label: 'Card', value: 920 },
//   { label: 'Bank transfer', value: 480 },
//   { label: 'Wallet', value: 360 },
//   { label: 'Invoice', value: 160 },
//   { label: 'Gift card', value: 50 },
//   { label: 'Cash', value: 30 },
// ];`;

  protected readonly otherCode = `<el-donut-chart
  label="Payments by method, April"
  totalLabel="payments"
  [data]="methods"
  [groupBelow]="0.05"
/>`;

  protected readonly centreCode = `<el-donut-chart
  label="Payments by method, March"
  [data]="payments"
  [hole]="0.65"
  [centreTemplate]="centre"
/>

<ng-template #centre let-total let-active="active">
  <strong>{{ active ? active.percentText : total }}</strong>
  <span>{{ active ? active.label : 'payments' }}</span>
</ng-template>`;

  protected readonly addCode = `npx @ng-elemental/cli add charts/donut`;

  /** The sweep runs once per chart; a new key draws a new chart to see it again. */
  protected readonly replay = signal(0);

  protected readonly sweepCode = `<el-donut-chart label="Payments by method" totalLabel="payments" [data]="month === 'april' ? april : march" />
<!-- New values move the slices; [animate]="false" draws everything at once -->`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add theme charts/core motion`;

  protected readonly manualFilesCode = `ui/charts/donut/donut-chart.ts
ui/charts/donut/donut-chart.html
ui/charts/donut/donut-chart.scss`;

  protected readonly importSnippet = `import { ElDonutChart, type ElDonutSlice } from './ui/charts/donut/donut-chart';`;

  protected readonly usageSnippet = `payments: ElDonutSlice[] = [
  { label: 'Card', value: 1240 },
  { label: 'Bank transfer', value: 460 },
];

<el-donut-chart label="Payments by method, March" totalLabel="payments" [data]="payments" />`;

  protected readonly heroCode = `<el-donut-chart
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

  protected readonly costsCode = `<el-donut-chart
  label="Software costs, March"
  totalLabel="per month"
  [data]="costs"
  [size]="120"
  [thickness]="0.2"
  [valueFormat]="euro"
/>

// costs: ElDonutSlice[] = [
//   { label: 'Hosting', value: 1850, color: 'var(--el-color-chart-1)' },
//   { label: 'Payroll tools', value: 620, color: 'var(--el-color-chart-3)' },
//   { label: 'Other', value: 240, color: 'var(--el-color-outline)' },
// ];`;

  protected readonly scopedTokensCode = `.billing-dashboard {
  --el-color-chart-1: light-dark(#0f766e, #2dd4bf); /* card */
  --el-color-chart-2: light-dark(#b45309, #fbbf24); /* bank transfer */
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'data',
      type: '{ label: string; value: number; color?: string }[]',
      default: 'required',
      description:
        'The slices, clockwise from the top. Zero and negative values are left out. Colours default to --el-color-chart-1 and up.',
    },
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description:
        'What the chart shows. The accessible name of the figure and its legend.',
    },
    {
      name: 'animate',
      type: 'boolean',
      default: 'true',
      description:
        'The first time a fifth of the chart is on screen, the slices sweep in clockwise from the top over --el-duration-slower (700 ms), once. After that, new values move each slice to its new start and size over 700 ms. Off under reduced motion.',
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
      description:
        'Diameter of the ring in pixels. It shrinks to fit a narrow container.',
    },
    {
      name: 'thickness',
      type: 'number',
      default: '0.3',
      description:
        'Width of the ring as a share of the radius, from 0.1 to 0.6. Ignored when hole is set.',
    },
    {
      name: 'hole',
      type: 'number | null',
      default: 'null',
      description:
        'Radius of the hole as a share of the radius, from 0 to 0.9. 0 draws a pie. The total shows in the middle only from 0.4 up.',
    },
    {
      name: 'labels',
      type: "'none' | 'outside'",
      default: "'none'",
      description:
        "'outside' writes each slice's label and share next to it with a leader line. Labels on one side are pushed apart so that small slices keep theirs.",
    },
    {
      name: 'legend',
      type: 'boolean',
      default: 'true',
      description:
        'Shows the legend list. When false it is hidden from sight but still read by screen readers.',
    },
    {
      name: 'legendPosition',
      type: "'top' | 'right' | 'bottom' | 'none'",
      default: "'right'",
      description:
        "Where the legend goes. 'right' wraps under the ring when there is no room; 'top' and 'bottom' centre the ring and give the legend the full width; 'none' hides it from sight like legend false, still read by screen readers.",
    },
    {
      name: 'legendTemplate',
      type: 'TemplateRef<ElDonutLegendItemContext> | null',
      default: 'null',
      description:
        'Replaces what each legend row shows. Context: the row as $implicit (label, color, value, valueText, percentText, hidden, active) and index. The row stays a list item, or a toggle button with legendToggle.',
    },
    {
      name: 'legendMax',
      type: 'number | undefined',
      default: 'undefined',
      description:
        'Most rows listed before the rest go behind a "+ N more" button that opens them in a popover (Escape or a click outside closes it). Without legendToggle, screen readers still read every row.',
    },
    {
      name: 'groupBelow',
      type: 'number',
      default: '0',
      description:
        'Slices below this share of the total (0 to 1) are folded into one slice, last, when there are at least two of them. 0 keeps every slice.',
    },
    {
      name: 'otherLabel',
      type: 'string',
      default: "'Other'",
      description: 'Label of the folded slice.',
    },
    {
      name: 'centreTemplate',
      type: 'TemplateRef<ElDonutCentreContext> | null',
      default: 'null',
      description:
        'Replaces the total in the middle. Context: the formatted total as $implicit, total, and active (label, value, share, valueText, percentText of the slice under the pointer or focus, or null).',
    },
    {
      name: 'activeIndex',
      type: 'number | null',
      default: 'null',
      description:
        'Two-way. The slice that is pulled out: set by hovering a slice or a legend row, or by the arrow keys.',
    },
    {
      name: 'valueFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description:
        'Formats the total and the values in the legend. Defaults to the app locale.',
    },
    {
      name: 'legendToggle',
      type: 'boolean',
      default: 'false',
      description:
        'Makes each legend row a button that switches its slice on and off. Alt+click, a double-click or Alt+Enter shows one alone; Show all brings the rest back. Needs the legend on screen.',
    },
    {
      name: 'hiddenSlices',
      type: 'string[]',
      default: '[]',
      description:
        'Two-way. Labels of the slices that are switched off (otherLabel for the folded slice). The total and the shares follow the slices that are shown.',
    },
  ];
}
