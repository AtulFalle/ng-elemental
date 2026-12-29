import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElRadialBarChart,
  type ElRadialBar,
} from '@ng-elemental/ui/charts/radial-bar/radial-bar-chart';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsExample } from '../../ui/docs-example';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

/** /docs/charts/radial-bar */
@Component({
  selector: 'app-radial-bar-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElRadialBarChart,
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
  templateUrl: './radial-bar-doc.html',
  styleUrl: '../page.scss',
})
export class RadialBarDocPage {
  protected readonly installTab = signal('cli');

  /** Sample data: share of each quarter target reached. */
  protected readonly targets: ElRadialBar[] = [
    { label: 'Revenue', value: 82 },
    { label: 'New accounts', value: 64 },
    { label: 'Renewals', value: 41 },
  ];

  /** Sample data: the same targets a week later, so the bars move. */
  protected readonly targetsLater: ElRadialBar[] = [
    { label: 'Revenue', value: 91 },
    { label: 'New accounts', value: 70 },
    { label: 'Renewals', value: 58 },
  ];

  protected readonly later = signal(false);

  /** The sweep runs once per chart; a new key draws a new chart to see it again. */
  protected readonly replay = signal(0);

  protected readonly sweepCode = `<el-radial-bar-chart label="Quarter targets" centreLabel="of goal" [data]="week === 2 ? week2 : week1" />
<!-- New values move the bars; [animate]="false" draws everything at once -->`;

  /** Sample data: seats on a plan of 40. */
  protected readonly seats: ElRadialBar[] = [
    { label: 'Seats used', value: 38 },
    { label: 'Invites sent', value: 46 },
  ];

  protected readonly ofMax = (value: number, max: number) =>
    `${value} / ${max}`;

  protected readonly addCode = `npx @ng-elemental/cli add charts/radial-bar`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add theme charts/core motion`;

  protected readonly manualFilesCode = `ui/charts/radial-bar/radial-bar-chart.ts
ui/charts/radial-bar/radial-bar-chart.html
ui/charts/radial-bar/radial-bar-chart.scss`;

  protected readonly importSnippet = `import { ElRadialBarChart, type ElRadialBar } from './ui/charts/radial-bar/radial-bar-chart';`;

  protected readonly usageSnippet = `targets: ElRadialBar[] = [
  { label: 'Revenue', value: 82 },
  { label: 'New accounts', value: 64 },
];

<el-radial-bar-chart label="Quarter targets" centreLabel="of goal" [data]="targets" />`;

  protected readonly heroCode = `<el-radial-bar-chart
  label="Quarter targets"
  centreLabel="of goal"
  [data]="targets"
  [size]="200"
/>

// targets: ElRadialBar[] = [
//   { label: 'Revenue', value: 82 },
//   { label: 'New accounts', value: 64 },
//   { label: 'Renewals', value: 41 },
// ];`;

  protected readonly seatsCode = `<el-radial-bar-chart
  label="Seats on the Team plan"
  centre="38"
  centreLabel="seats"
  [data]="seats"
  [max]="40"
  [valueFormat]="ofMax"
/>

// seats: ElRadialBar[] = [
//   { label: 'Seats used', value: 38 },
//   { label: 'Invites sent', value: 46 },
// ];
// ofMax = (value: number, max: number) => \`\${value} / \${max}\`;`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'data',
      type: '{ label: string; value: number; color?: string }[]',
      default: 'required',
      description:
        'The bars, from the outside in. Negative values count as 0. Colours default to --el-color-chart-1 and up.',
    },
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description:
        'What the chart shows. The accessible name of the figure, the bars and the legend.',
    },
    {
      name: 'max',
      type: 'number',
      default: '100',
      description:
        'The value of a full ring, the same for every bar. A value above it fills the ring.',
    },
    {
      name: 'size',
      type: 'number',
      default: '160',
      description: 'Diameter in pixels. It shrinks to fit a narrow container.',
    },
    {
      name: 'centre',
      type: 'string | null',
      default: 'null',
      description:
        "Text in the middle. null shows the first bar's formatted value; an empty string hides it.",
    },
    {
      name: 'centreLabel',
      type: 'string',
      default: "''",
      description: 'Smaller text under the centre, such as "of goal".',
    },
    {
      name: 'legend',
      type: 'boolean',
      default: 'true',
      description:
        'Shows the legend. When false it is hidden from sight but still read by screen readers.',
    },
    {
      name: 'valueFormat',
      type: '((value: number, max: number) => string) | null',
      default: 'null',
      description:
        'Formats the values in the legend and the centre. Defaults to the share of max as a percentage.',
    },
    {
      name: 'activeIndex',
      type: 'number | null',
      default: 'null',
      description:
        'Two-way. The highlighted bar: set by hovering a bar or a legend row, or by the arrow keys. The other bars fade.',
    },
    {
      name: 'animate',
      type: 'boolean',
      default: 'true',
      description:
        'The first time a fifth of the chart is on screen, every bar sweeps in clockwise from the top over --el-duration-slower (700 ms), once. After that, new values move the bars to their new length over 700 ms. Off under reduced motion.',
    },
  ];
}
