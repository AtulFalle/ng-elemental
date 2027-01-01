import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ElAnalyticsOverviewBlock } from '@ng-elemental/ui/block/analytics-overview/analytics-overview';
import template from '@ng-elemental/ui/block/analytics-overview/analytics-overview.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

@Component({
  selector: 'app-analytics-overview-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElAnalyticsOverviewBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './analytics-overview-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class AnalyticsOverviewBlockDocPage {
  protected readonly template = template;

  protected readonly addCode = 'npx @ng-elemental/cli add block/analytics-overview';

  protected readonly filesCode = `src/app/ui/block/analytics-overview/analytics-overview.ts
src/app/ui/block/analytics-overview/analytics-overview.html
src/app/ui/block/analytics-overview/analytics-overview.scss
+ charts/chart, charts/sparkline, segmented-button, stat and what they use, if missing`;

  protected readonly pageCode = `// traffic-page.ts
import { Component, inject, resource, signal } from '@angular/core';
import { ElAnalyticsOverviewBlock } from './ui/block/analytics-overview/analytics-overview';
import { TrafficService } from './traffic.service';

@Component({
  imports: [ElAnalyticsOverviewBlock],
  template: \`
    <el-analytics-overview-block
      [stats]="report.value()?.stats ?? []"
      [traffic]="report.value()?.days ?? []"
      [sources]="report.value()?.sources ?? []"
      [loading]="report.isLoading()"
      [(range)]="range"
    />\`,
})
export class TrafficPage {
  private readonly traffic = inject(TrafficService);
  protected readonly range = signal('30d');
  protected readonly report = resource({ loader: () => this.traffic.last90Days() });
}`;

  protected readonly rowsCode = `// One row per day, oldest first. day is a Date.
{ day: new Date(2026, 11, 28), desktop: 512, mobile: 381 }

// The range control shows the last \`days\` rows.
ranges = [
  { value: '7d', label: '7 days', days: 7 },
  { value: '30d', label: '30 days', days: 30 },
  { value: '90d', label: '90 days', days: 90 },
];`;

  protected readonly props: PropDefinition[] = [
    { name: 'stats', type: 'ElAnalyticsOverviewStat[]', default: 'four examples', description: 'The figures in the top row: label, value, delta, trend and invertTrend.' },
    { name: 'traffic', type: 'ElChartDatum[]', default: '90 days', description: 'One row per day, oldest first, with day (a Date) and one number per series.' },
    { name: 'trafficSeries', type: 'ElChartSeries[]', default: 'desktop, mobile', description: 'Which fields of the rows to draw, and their names in the legend.' },
    { name: 'ranges', type: 'ElAnalyticsOverviewRange[]', default: '7, 30 and 90 days', description: 'The choices of the time range control: value, label and how many of the latest rows to show.' },
    { name: 'range', type: 'string', default: "'90d'", description: 'The chosen range by value. Two-way bindable with [(range)]. An unknown value shows every row.' },
    { name: 'sources', type: 'ElChartDatum[]', default: 'five sources', description: 'Rows for the bars, with source and visitors.' },
    { name: 'loading', type: 'boolean', default: 'false', description: 'Placeholders in the figures while the data loads.' },
    { name: 'heading', type: 'string', default: "'Analytics'", description: 'The page title, an h1.' },
    { name: 'period', type: 'string', default: "'Last 30 days…'", description: 'The line under the heading: what the figures cover.' },
  ];
}
