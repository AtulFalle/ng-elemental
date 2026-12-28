import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElGauge } from '@ng-elemental/ui/charts/gauge/gauge';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsExample } from '../../ui/docs-example';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

/** /docs/charts/gauge */
@Component({
  selector: 'app-gauge-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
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
  templateUrl: './gauge-doc.html',
  styleUrl: '../page.scss',
})
export class GaugeDocPage {
  protected readonly installTab = signal('cli');

  protected readonly percent = (value: number) => `${value}%`;
  protected readonly score = (value: number) => String(value);

  protected readonly addCode = `npx @ng-elemental/cli add charts/gauge`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add theme charts/core`;

  protected readonly manualFilesCode = `ui/charts/gauge/gauge.ts
ui/charts/gauge/gauge.html
ui/charts/gauge/gauge.scss`;

  protected readonly importSnippet = `import { ElGauge } from './ui/charts/gauge/gauge';`;

  protected readonly usageSnippet = `<el-gauge label="Storage used" [value]="72" />`;

  protected readonly heroCode = `<el-gauge label="Storage used" [value]="72" [valueFormat]="percent" />

<el-gauge
  label="Credit score"
  [value]="720"
  [min]="300"
  [max]="850"
  color="var(--el-color-success)"
/>

// percent = (v: number) => \`\${v}%\`;`;

  protected readonly edgeCode = `<el-gauge label="API calls" [value]="11400" [max]="10000" [size]="160" />

<el-gauge label="Uptime" [value]="null" [size]="160" />`;

  protected readonly scopedTokensCode = `.usage-panel {
  --el-color-chart-1: light-dark(#0f766e, #2dd4bf);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'number | null',
      default: 'required',
      description:
        'The value. Null shows "No data". A value past either end fills the arc to that end and keeps its real number in the text.',
    },
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description:
        'What the value is. The accessible name, also shown under the value.',
    },
    {
      name: 'min',
      type: 'number',
      default: '0',
      description: 'Start of the range.',
    },
    {
      name: 'max',
      type: 'number',
      default: '100',
      description: 'End of the range.',
    },
    {
      name: 'hideLabel',
      type: 'boolean',
      default: 'false',
      description:
        'Hides the label under the value when a heading beside the gauge already says it.',
    },
    {
      name: 'size',
      type: 'number',
      default: '200',
      description:
        'Width in pixels; the height is half of it plus the range. It shrinks to fit.',
    },
    {
      name: 'thickness',
      type: 'number',
      default: '0.2',
      description:
        'Width of the arc as a share of the radius, from 0.1 to 0.5.',
    },
    {
      name: 'color',
      type: 'string',
      default: "''",
      description:
        'Any CSS colour for the filled part. Defaults to --el-color-chart-1.',
    },
    {
      name: 'valueFormat',
      type: '((value: number) => string) | null',
      default: 'null',
      description:
        'Formats the value and the ends of the range. Defaults to the app locale.',
    },
  ];
}
