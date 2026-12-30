import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ElReportChartCardBlock } from '@ng-elemental/ui/block/report-chart-card/report-chart-card';
import template from '@ng-elemental/ui/block/report-chart-card/report-chart-card.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

@Component({
  selector: 'app-report-chart-card-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElReportChartCardBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './report-chart-card-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss', './report-chart-card-doc.scss'],
})
export class ReportChartCardBlockDocPage {
  protected readonly template = template;

  protected readonly addCode = 'npx @ng-elemental/cli add block/report-chart-card';

  protected readonly filesCode = `src/app/ui/block/report-chart-card/report-chart-card.ts
src/app/ui/block/report-chart-card/report-chart-card.html
src/app/ui/block/report-chart-card/report-chart-card.scss
+ charts/chart, charts/core, select and what they use, if missing`;

  protected readonly pageCode = `// signups-card.ts
import { Component, signal } from '@angular/core';
import {
  ElReportChartCardBlock,
  type ElReportChartPeriod,
} from './ui/block/report-chart-card/report-chart-card';

@Component({
  selector: 'app-signups-card',
  imports: [ElReportChartCardBlock],
  template: \`
    <el-report-chart-card-block
      heading="Sign-ups per month"
      description="Trials started, by plan."
      type="line"
      unit="sign-ups"
      xKey="month"
      xLabel="Month"
      [series]="series"
      [periods]="periods"
      [(period)]="period"
    />\`,
})
export class SignupsCard {
  protected readonly series = [
    { key: 'team', label: 'Team' },
    { key: 'business', label: 'Business' },
  ];
  protected readonly periods: ElReportChartPeriod[] = [
    { value: '2026', label: '2026', data: [{ month: 'Jan', team: 120, business: 41 } /* … */] },
    { value: '2025', label: '2025', data: [{ month: 'Jan', team: 96, business: 30 } /* … */] },
  ];
  protected readonly period = signal('2026');
}`;

  protected readonly props: PropDefinition[] = [
    { name: 'periods', type: 'ElReportChartPeriod[]', default: 'three quarters', description: 'The choices of the period select: value, label and the rows to draw for it.' },
    { name: 'period', type: 'string', default: "''", description: 'The chosen period by value. Two-way bindable with [(period)]. Empty or unknown shows the first period.' },
    { name: 'series', type: 'ElChartSeries[]', default: 'online, store', description: 'Which fields of the rows to draw, and their names in the legend.' },
    { name: 'xKey', type: 'string', default: "'week'", description: 'The field of each row that names it on the x axis.' },
    { name: 'xLabel', type: 'string', default: "'Week'", description: 'The name of the x axis, for the table and announcements.' },
    { name: 'type', type: 'ElChartType', default: "'bar'", description: 'Any el-chart type: bar, line or area.' },
    { name: 'valueFormat', type: '(value: number) => string', default: 'whole numbers with commas', description: 'Formats values in the tooltip, table and total.' },
    { name: 'unit', type: 'string', default: "'orders'", description: 'The words after the total.' },
    { name: 'heading', type: 'string', default: "'Orders per week'", description: 'The card title, an h2. It also names the chart and the download file.' },
    { name: 'description', type: 'string', default: "'Online and in-store…'", description: 'The line under the title. Empty hides it.' },
  ];
}
