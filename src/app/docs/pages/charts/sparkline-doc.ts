import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElSparkline } from '@ng-elemental/ui/charts/sparkline/sparkline';
import { ElStat } from '@ng-elemental/ui/stat/stat';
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

/** /docs/charts/sparkline */
@Component({
  selector: 'app-sparkline-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElSparkline,
    ElStat,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './sparkline-doc.html',
  styleUrl: '../page.scss',
})
export class SparklineDocPage {
  protected readonly installTab = signal('cli');

  protected readonly euro = (value: number) => euroFormat.format(value);

  protected readonly signupTrend = [
    61, 58, 70, 74, 69, 81, 88, 84, 92, 97, 95, 104, 109, 112,
  ];
  protected readonly revenueTrend = [
    2100, 2350, 1980, 2400, 2620, 2580, 2900, 3050, 2870, 3120, 3300, 3260,
    3480, 3610,
  ];
  protected readonly refundTrend = [3, 1, 4, 2, 0, 5, 2, 1, 3, 6, 2, 1, 0, 2];
  protected readonly uptimeTrend = [99.9, 99.8, null, 99.95, 99.7, 99.9, 99.92];

  protected readonly addCode = `npx @ng-elemental/cli add charts/sparkline`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add theme charts/core`;

  protected readonly manualFilesCode = `ui/charts/sparkline/sparkline.ts
ui/charts/sparkline/sparkline.html
ui/charts/sparkline/sparkline.scss`;

  protected readonly importSnippet = `import { ElSparkline } from './ui/charts/sparkline/sparkline';`;

  protected readonly usageSnippet = `<el-sparkline label="Daily sign-ups, last 14 days" [data]="signups" />`;

  protected readonly heroCode = `<el-sparkline label="Daily sign-ups, last 14 days" [data]="signups" />

<el-sparkline type="area" label="Daily revenue, last 14 days"
  [data]="revenue" [valueFormat]="euro" />

<el-sparkline type="bar" label="Refunds per day, last 14 days"
  [data]="refunds" color="var(--el-color-chart-2)" />`;

  protected readonly statCode = `<el-stat label="Sign-ups" value="112" delta="+84%" deltaLabel="vs 14 days ago">
  <el-sparkline elStatChart label="Daily sign-ups, last 14 days" [data]="signups" />
</el-stat>`;

  protected readonly gapCode = `<el-sparkline
  label="Uptime per day, last 7 days"
  [data]="[99.9, 99.8, null, 99.95, 99.7, 99.9, 99.92]"
  [height]="48"
/>`;

  protected readonly scopedTokensCode = `.billing-dashboard {
  --el-color-chart-1: light-dark(#0f766e, #2dd4bf);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'data',
      type: 'readonly (number | null)[]',
      default: 'required',
      description: 'The values in order. A null leaves a gap.',
    },
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description:
        'What the values are. Starts the accessible name, which goes on with the first, last, lowest and highest value.',
    },
    {
      name: 'type',
      type: "'line' | 'area' | 'bar'",
      default: "'line'",
      description:
        'Bars start at zero; a line or area spans the lowest to the highest value.',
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
      description:
        'Formats the numbers in the accessible name. Defaults to the app locale.',
    },
    {
      name: 'syncId',
      type: 'string',
      default: "''",
      description:
        'Joins the el-chart group with the same syncId. Needs keys. The value under the group\'s crosshair gets a dot (a marked bar on type="bar"), and pointing at the sparkline moves the group\'s crosshair. It announces nothing.',
    },
    {
      name: 'keys',
      type: 'readonly unknown[]',
      default: '[]',
      description:
        'The x value of each entry of data, in the same order: the categories of the synced charts, or on a time axis each date as a Date or its time in milliseconds.',
    },
  ];
}
