import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElScatterChart,
  type ElScatterSeries,
} from '@ng-elemental/ui/charts/scatter/scatter-chart';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsExample } from '../../ui/docs-example';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

/** /docs/charts/scatter */
@Component({
  selector: 'app-scatter-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElScatterChart,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './scatter-doc.html',
  styleUrl: '../page.scss',
})
export class ScatterDocPage {
  protected readonly installTab = signal('cli');

  /** Sample data: price and average rating of products in two ranges. */
  protected readonly products: ElScatterSeries[] = [
    {
      label: 'Desk lamps',
      points: [
        { x: 24, y: 3.9, label: 'Arc' },
        { x: 39, y: 4.3, label: 'Fold' },
        { x: 55, y: 4.1, label: 'Beam' },
        { x: 72, y: 4.6, label: 'Halo' },
      ],
    },
    {
      label: 'Floor lamps',
      points: [
        { x: 89, y: 4.0, label: 'Tall' },
        { x: 120, y: 4.4, label: 'Reed' },
        { x: 149, y: 4.7, label: 'Mast' },
      ],
    },
  ];

  /** Sample data: open deals by value, chance to close and seats. */
  protected readonly deals: ElScatterSeries[] = [
    {
      label: 'Open deals',
      points: [
        { x: 12, y: 30, size: 40, label: 'Northwind' },
        { x: 28, y: 55, size: 120, label: 'Blue Harbor' },
        { x: 45, y: 72, size: 15, label: 'Larkspur' },
        { x: 60, y: 40, size: 300, label: 'Granite and Co' },
      ],
    },
  ];

  protected readonly percent = (value: number) => `${value}%`;

  /** Labels of the series switched off in the legend example. */
  protected readonly hidden = signal<readonly string[]>([]);

  protected readonly legendCode = `<el-scatter-chart
  label="Price against rating"
  xLabel="Price (EUR)"
  yLabel="Rating"
  [series]="products"
  [(hiddenSeries)]="hidden"
/>

// hidden = signal<readonly string[]>([]);`;

  protected readonly legendPositionCode = `<el-scatter-chart
  label="Price against rating"
  xLabel="Price (EUR)"
  yLabel="Rating"
  [series]="products"
  legendPosition="right"
/>`;

  protected readonly addCode = `npx @ng-elemental/cli add charts/scatter`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add theme charts/core`;

  protected readonly manualFilesCode = `ui/charts/scatter/scatter-chart.ts
ui/charts/scatter/scatter-chart.html
ui/charts/scatter/scatter-chart.scss`;

  protected readonly importSnippet = `import { ElScatterChart, type ElScatterSeries } from './ui/charts/scatter/scatter-chart';`;

  protected readonly usageSnippet = `products: ElScatterSeries[] = [
  { label: 'Desk lamps', points: [{ x: 24, y: 3.9, label: 'Arc' }, { x: 39, y: 4.3, label: 'Fold' }] },
];

<el-scatter-chart label="Price against rating" xLabel="Price (EUR)" yLabel="Rating" [series]="products" />`;

  protected readonly heroCode = `<el-scatter-chart
  label="Price against rating"
  xLabel="Price (EUR)"
  yLabel="Rating"
  [series]="products"
/>

// products: ElScatterSeries[] = [
//   { label: 'Desk lamps', points: [
//     { x: 24, y: 3.9, label: 'Arc' }, { x: 39, y: 4.3, label: 'Fold' },
//     { x: 55, y: 4.1, label: 'Beam' }, { x: 72, y: 4.6, label: 'Halo' },
//   ] },
//   { label: 'Floor lamps', points: [
//     { x: 89, y: 4.0, label: 'Tall' }, { x: 120, y: 4.4, label: 'Reed' },
//     { x: 149, y: 4.7, label: 'Mast' },
//   ] },
// ];`;

  protected readonly bubbleCode = `<el-scatter-chart
  label="Open deals"
  xLabel="Value (k EUR)"
  yLabel="Chance to close"
  sizeLabel="Seats"
  [series]="deals"
  [yFormat]="percent"
  showTable
/>

// deals: ElScatterSeries[] = [
//   { label: 'Open deals', points: [
//     { x: 12, y: 30, size: 40, label: 'Northwind' },
//     { x: 28, y: 55, size: 120, label: 'Blue Harbor' },
//     { x: 45, y: 72, size: 15, label: 'Larkspur' },
//     { x: 60, y: 40, size: 300, label: 'Granite and Co' },
//   ] },
// ];
// percent = (value: number) => \`\${value}%\`;`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'series',
      type: '{ label: string; points: { x: number; y: number; size?: number; label?: string }[]; color?: string }[]',
      default: 'required',
      description:
        'The groups of points. Points without a finite x and y are left out. Two or more series get a legend. Colours default to --el-color-chart-1 and up.',
    },
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description:
        'What the chart shows. The accessible name and the table caption.',
    },
    {
      name: 'xLabel',
      type: 'string',
      default: "'x'",
      description:
        'Name of the x values: the axis title under the chart, a table column and a tooltip row. Empty hides the title.',
    },
    {
      name: 'yLabel',
      type: 'string',
      default: "'y'",
      description:
        'Name of the y values, shown above the chart. Empty hides the title.',
    },
    {
      name: 'sizeLabel',
      type: 'string',
      default: "'Size'",
      description: 'Name of the sizes, in the tooltip and the table.',
    },
    {
      name: 'height',
      type: 'number',
      default: '280',
      description:
        'Height of the plot in pixels. The width follows the container.',
    },
    {
      name: 'radius',
      type: 'number',
      default: '4',
      description: 'Radius of a point without a size, in pixels.',
    },
    {
      name: 'bubbleRange',
      type: '[number, number]',
      default: '[4, 22]',
      description:
        'Radius of the smallest and the largest bubble, in pixels. The area of a bubble follows its size.',
    },
    {
      name: 'xFormat, yFormat, sizeFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description:
        'Format the ticks, the tooltip, the announcements and the table. Default to the app locale.',
    },
    {
      name: 'showTable',
      type: 'boolean',
      default: 'false',
      description:
        'Shows the data table under the chart to everyone. Screen readers always have it.',
    },
    {
      name: 'hiddenSeries',
      type: 'string[]',
      default: '[]',
      description:
        'Labels of the series that are switched off. The legend buttons change it, and the axes, the table and the announcements follow the points that are left. Works with [(hiddenSeries)].',
    },
    {
      name: 'legendToggle',
      type: 'boolean',
      default: 'true',
      description:
        'Makes legend items buttons that switch their series on and off. Alt+click, a double-click or Alt+Enter shows one alone; Show all brings the rest back. Hovering or focusing an item dims the other points.',
    },
    {
      name: 'legendMax',
      type: 'number | undefined',
      default: 'undefined',
      description:
        'Most series listed in the legend. The rest go behind a "+ N more" button that opens their toggles in a popover.',
    },
    {
      name: 'legendPosition',
      type: "'top' | 'right' | 'bottom' | 'none'",
      default: "'top'",
      description:
        'Where the legend goes. right is at the inline end (the left, right to left) and moves under the plot below 480 px of width. none leaves the legend out; the data table still names every series.',
    },
    {
      name: 'legendTemplate',
      type: 'TemplateRef<ElChartLegendItemContext> | null',
      default: 'null',
      description:
        'Custom content for each legend item in place of the marker and name. The context has the item (label, color, hidden) as $implicit and its index. The toggle button stays around it, so its text becomes the button name.',
    },
  ];
}
