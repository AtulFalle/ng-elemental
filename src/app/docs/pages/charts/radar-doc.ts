import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElRadarChart,
  type ElRadarSeries,
} from '@ng-elemental/ui/charts/radar/radar-chart';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsExample } from '../../ui/docs-example';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

/** /docs/charts/radar */
@Component({
  selector: 'app-radar-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElRadarChart,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './radar-doc.html',
  styleUrl: '../page.scss',
})
export class RadarDocPage {
  protected readonly installTab = signal('cli');

  protected readonly skillAxes = [
    'Design',
    'Frontend',
    'Backend',
    'Testing',
    'Ops',
  ];

  /** Sample data: self-rated skills of two teams, 0 to 5. */
  protected readonly teams: ElRadarSeries[] = [
    { label: 'Team A', values: [4, 5, 3, 4, 2] },
    { label: 'Team B', values: [2, 3, 5, 3, 4] },
  ];

  protected readonly reviewAxes = [
    'Speed',
    'Battery',
    'Camera',
    'Screen',
    'Price',
    'Storage',
  ];

  /** Sample data: review scores of one phone. */
  protected readonly review: ElRadarSeries[] = [
    { label: 'Phone X', values: [72, 88, 64, 91, 55, 70] },
  ];

  protected readonly percent = (value: number) => `${value}%`;

  /** Labels of the teams switched off in the legend example. */
  protected readonly hidden = signal<readonly string[]>([]);

  protected readonly legendCode = `<el-radar-chart
  label="Skills by team"
  [axes]="axes"
  [series]="teams"
  [max]="5"
  [(hiddenSeries)]="hidden"
/>

// hidden = signal<readonly string[]>([]);`;

  protected readonly legendPositionCode = `<el-radar-chart
  label="Skills by team"
  [axes]="axes"
  [series]="teams"
  [max]="5"
  legendPosition="right"
  legendValues
/>`;

  protected readonly addCode = `npx @ng-elemental/cli add charts/radar`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add theme charts/core`;

  protected readonly manualFilesCode = `ui/charts/radar/radar-chart.ts
ui/charts/radar/radar-chart.html
ui/charts/radar/radar-chart.scss`;

  protected readonly importSnippet = `import { ElRadarChart, type ElRadarSeries } from './ui/charts/radar/radar-chart';`;

  protected readonly usageSnippet = `axes = ['Design', 'Frontend', 'Backend', 'Testing', 'Ops'];
teams: ElRadarSeries[] = [{ label: 'Team A', values: [4, 5, 3, 4, 2] }];

<el-radar-chart label="Skills by team" [axes]="axes" [series]="teams" [max]="5" />`;

  protected readonly heroCode = `<el-radar-chart
  label="Skills by team"
  [axes]="axes"
  [series]="teams"
  [max]="5"
/>

// axes = ['Design', 'Frontend', 'Backend', 'Testing', 'Ops'];
// teams: ElRadarSeries[] = [
//   { label: 'Team A', values: [4, 5, 3, 4, 2] },
//   { label: 'Team B', values: [2, 3, 5, 3, 4] },
// ];`;

  protected readonly reviewCode = `<el-radar-chart
  label="Review scores"
  [axes]="axes"
  [series]="review"
  [valueFormat]="percent"
  [fill]="false"
  showTable
/>

// axes = ['Speed', 'Battery', 'Camera', 'Screen', 'Price', 'Storage'];
// review: ElRadarSeries[] = [{ label: 'Phone X', values: [72, 88, 64, 91, 55, 70] }];
// percent = (value: number) => \`\${value}%\`;`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'axes',
      type: 'string[]',
      default: 'required',
      description:
        'The names of the axes, clockwise from the top. Three or more draw a shape.',
    },
    {
      name: 'series',
      type: '{ label: string; values: number[]; color?: string }[]',
      default: 'required',
      description:
        'One shape per series, a value per axis in the order of axes. Missing and negative values count as 0. Two or more series get a legend.',
    },
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description:
        'What the chart shows. The accessible name and the table caption.',
    },
    {
      name: 'max',
      type: 'number | null',
      default: 'null',
      description:
        'The value of the outer ring. null rounds the largest value up. Values above max reach the outer ring.',
    },
    {
      name: 'size',
      type: 'number',
      default: '320',
      description: 'Width in pixels. It shrinks to fit a narrow container.',
    },
    {
      name: 'fill',
      type: 'boolean',
      default: 'true',
      description:
        'Fills each shape with its colour at low opacity. false draws outlines only.',
    },
    {
      name: 'valueFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description:
        'Formats the ring values, the tooltip, the announcements and the table. Defaults to the app locale.',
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
        'Labels of the series that are switched off. The legend buttons change it, and the rings, the tooltip, the table and the announcements follow what is left. Works with [(hiddenSeries)].',
    },
    {
      name: 'legendToggle',
      type: 'boolean',
      default: 'true',
      description:
        'Makes legend items buttons that switch their series on and off. Alt+click, a double-click or Alt+Enter shows one alone; Show all brings the rest back. Hovering or focusing an item dims the others.',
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
        'Where the legend goes. right is at the inline end (the left, right to left) and moves under the chart below 480 px of width. none leaves the legend out; the data table still names every series.',
    },
    {
      name: 'legendValues',
      type: 'boolean',
      default: 'false',
      description:
        "Shows each shown series' value on the axis under the pointer or the keyboard after its name. At rest no axis is chosen, so no value shows. The legend does not announce it; the focused axis does.",
    },
    {
      name: 'legendTemplate',
      type: 'TemplateRef<ElChartLegendItemContext> | null',
      default: 'null',
      description:
        'Custom content for each legend item in place of the marker, name and value. The context has the item (label, color, hidden, value) as $implicit and its index. The toggle button stays around it, so its text becomes the button name.',
    },
  ];
}
