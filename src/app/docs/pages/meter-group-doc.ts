import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElMeterGroup,
  type ElMeterGroupItem,
} from '@ng-elemental/ui/meter-group/meter-group';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-meter-group-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElMeterGroup,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './meter-group-doc.html',
  styleUrl: './page.scss',
})
export class MeterGroupDocPage {
  protected readonly installTab = signal('cli');

  /** Sample data: storage on a made-up 100 GB plan. */
  protected readonly storage: ElMeterGroupItem[] = [
    { label: 'Photos', value: 12 },
    { label: 'Videos', value: 28 },
    { label: 'Documents', value: 6 },
    { label: 'Apps', value: 9 },
  ];

  /** Sample data: a made-up team's hours this week. */
  protected readonly hours: ElMeterGroupItem[] = [
    { label: 'Meetings', value: 11, color: 'warning' },
    { label: 'Focus work', value: 22, color: 'primary' },
    { label: 'Support', value: 5, color: 'info' },
  ];

  /** Sample data: a made-up poll. */
  protected readonly votes: ElMeterGroupItem[] = [
    { label: 'Yes', value: 42, color: 'success' },
    { label: 'No', value: 18, color: 'error' },
  ];

  protected readonly gb = (value: number) => `${value} GB`;
  protected readonly hoursFormat = (value: number) => `${value} h`;

  protected readonly heroCode = `<el-meter-group
  label="Storage"
  [items]="storage"
  [max]="100"
  [valueFormat]="gb"
  remainingLabel="Free"
/>

// storage = [
//   { label: 'Photos', value: 12 },
//   { label: 'Videos', value: 28 },
//   { label: 'Documents', value: 6 },
//   { label: 'Apps', value: 9 },
// ];
// gb = (value: number) => \`\${value} GB\`;`;

  protected readonly addCode = `npx @ng-elemental/cli add meter-group`;

  protected readonly manualFilesCode = `ui/meter-group/meter-group.ts
ui/meter-group/meter-group.html
ui/meter-group/meter-group.scss`;

  protected readonly importSnippet = `import { ElMeterGroup } from './ui/meter-group/meter-group';`;

  protected readonly usageSnippet = `<el-meter-group label="Storage" [items]="items" [max]="100" />`;

  protected readonly colorsCode = `<el-meter-group
  label="Hours this week"
  [items]="[
    { label: 'Meetings', value: 11, color: 'warning' },
    { label: 'Focus work', value: 22, color: 'primary' },
    { label: 'Support', value: 5, color: 'info' },
  ]"
  [max]="40"
  [valueFormat]="hours"
  remainingLabel="Unplanned"
  legend="beside"
/>`;

  protected readonly verticalCode = `<el-meter-group
  label="Storage"
  [items]="storage"
  [max]="100"
  [valueFormat]="gb"
  orientation="vertical"
  [height]="180"
/>`;

  protected readonly noMaxCode = `<el-meter-group
  label="Votes"
  [items]="[
    { label: 'Yes', value: 42, color: 'success' },
    { label: 'No', value: 18, color: 'error' },
  ]"
  size="lg"
/>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'items',
      type: 'readonly ElMeterGroupItem[]',
      default: 'required',
      description:
        '{ label, value, color? } per part, in order from the start of the bar (the bottom when vertical). Negative and missing values count as 0.',
    },
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description:
        'What the bar measures, such as "Storage". The meter\'s accessible name.',
    },
    {
      name: 'max',
      type: 'number | null',
      default: 'null',
      description:
        'The value of a full bar. null uses the sum of the values. When the values add up to more, the parts shrink to fit and the reading keeps the real values.',
    },
    {
      name: 'orientation',
      type: "'horizontal' | 'vertical'",
      default: "'horizontal'",
      description:
        'A vertical bar fills from the bottom, with the legend beside it.',
    },
    {
      name: 'legend',
      type: "'below' | 'beside' | 'none'",
      default: "'below'",
      description:
        'Where the legend goes. beside is at the inline end and wraps under the bar when there is no room. none leaves it out; the reading still names every part.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Thickness of the bar: 6, 10 or 16 px.',
    },
    {
      name: 'height',
      type: 'number',
      default: '160',
      description: 'Length of a vertical bar in pixels.',
    },
    {
      name: 'valueFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description:
        "Formats the values in the legend and the reading, such as (v) => v + ' GB'. Defaults to the app locale's numbers.",
    },
    {
      name: 'remainingLabel',
      type: 'string',
      default: "''",
      description:
        'Adds what is left of max to the legend and the reading under this name, such as "Free". Left out when nothing is left.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description: 'Name in the legend and the reading.',
    },
    {
      name: 'value',
      type: 'number',
      default: 'required',
      description: 'Size of the part, in the same unit as max.',
    },
    {
      name: 'color',
      type: "'primary' | 'info' | 'success' | 'warning' | 'error' | 'chart-1' … 'chart-8'",
      default: "'chart-N' by position",
      description:
        'A theme role or one of the eight chart colours. By default the parts take chart-1, chart-2 and so on.',
    },
  ];
}
