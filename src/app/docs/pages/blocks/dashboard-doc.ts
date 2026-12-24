import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ElDashboardBlock } from '@ng-elemental/ui/block/dashboard/dashboard';
import template from '@ng-elemental/ui/block/dashboard/dashboard.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

@Component({
  selector: 'app-dashboard-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElDashboardBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './dashboard-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class DashboardBlockDocPage {
  protected readonly template = template;

  protected readonly addCode = 'npx @ng-elemental/cli add block/dashboard';

  protected readonly filesCode = `src/app/ui/block/dashboard/dashboard.ts
src/app/ui/block/dashboard/dashboard.html
src/app/ui/block/dashboard/dashboard.scss
+ chart, stat, table and what they use, if missing`;

  protected readonly pageCode = `// overview-page.ts
import { Component, inject, resource } from '@angular/core';
import { ElDashboardBlock } from './ui/block/dashboard/dashboard';
import { MetricsService } from './metrics.service';

@Component({
  imports: [ElDashboardBlock],
  template: \`
    <el-dashboard-block
      [stats]="overview.value()?.stats ?? []"
      [revenue]="overview.value()?.revenue ?? []"
      [invoices]="overview.value()?.invoices ?? []"
      [loading]="overview.isLoading()"
    />\`,
})
export class OverviewPage {
  private readonly metrics = inject(MetricsService);
  protected readonly overview = resource({ loader: () => this.metrics.overview() });
}`;

  protected readonly statCode = `{
  label: 'Churn',
  value: '1.8%',
  delta: '-0.4 pt',
  invertTrend: true, // down is good, so it shows green
  trend: [2.4, 2.3, 2.3, 2.2, 2.1, 2.1, 2.0, 1.9, 1.9, 1.8],
}`;

  protected readonly props: PropDefinition[] = [
    { name: 'stats', type: 'ElDashboardStat[]', default: 'four examples', description: 'The figures in the top row: label, value, delta, trend and invertTrend.' },
    { name: 'revenue', type: 'ElChartDatum[]', default: '12 months', description: 'Rows for the chart, one per month, with month and one number per series.' },
    { name: 'revenueSeries', type: 'ElChartSeries[]', default: 'renewals, new', description: 'Which fields of the rows to stack, and their names in the legend.' },
    { name: 'invoices', type: 'ElDashboardInvoice[]', default: 'five examples', description: 'The latest invoices: customer, plan, amount, status and date.' },
    { name: 'loading', type: 'boolean', default: 'false', description: 'Placeholders in the figures and the table while the data loads.' },
    { name: 'heading', type: 'string', default: "'Overview'", description: 'The page title, an h1.' },
    { name: 'period', type: 'string', default: "'Last 30 days…'", description: 'The line under the heading: what the figures cover.' },
  ];
}
