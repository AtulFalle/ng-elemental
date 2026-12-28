import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElDonutChart,
  type ElDonutSlice,
} from '@ng-elemental/ui/charts/donut/donut-chart';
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
  styleUrl: '../page.scss',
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

  protected readonly costs: ElDonutSlice[] = [
    { label: 'Hosting', value: 1850, color: 'var(--el-color-chart-1)' },
    { label: 'Payroll tools', value: 620, color: 'var(--el-color-chart-3)' },
    { label: 'Other', value: 240, color: 'var(--el-color-outline)' },
  ];

  protected readonly addCode = `npx @ng-elemental/cli add charts/donut`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add theme charts/core`;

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
        'Width of the ring as a share of the radius, from 0.1 to 0.6.',
    },
    {
      name: 'valueFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description:
        'Formats the total and the values in the legend. Defaults to the app locale.',
    },
  ];
}
