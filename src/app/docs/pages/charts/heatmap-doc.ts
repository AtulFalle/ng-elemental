import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElHeatmap,
  type ElHeatmapDay,
} from '@ng-elemental/ui/charts/heatmap/heatmap';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsExample } from '../../ui/docs-example';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

/** Sample data: commits per day, 1 January to 30 June 2026, from a fixed sequence. */
function sampleCommits(): ElHeatmapDay[] {
  const days: ElHeatmapDay[] = [];
  let seed = 7;
  for (
    let t = Date.UTC(2026, 0, 1);
    t <= Date.UTC(2026, 5, 30);
    t += 86_400_000
  ) {
    seed = (seed * 9301 + 49297) % 233280;
    const weekday = new Date(t).getUTCDay();
    const busy = weekday === 0 || weekday === 6 ? 0.3 : 1;
    days.push({
      date: new Date(t).toISOString().slice(0, 10),
      value: Math.floor((seed / 233280) * 9 * busy),
    });
  }
  return days;
}

/** /docs/charts/heatmap */
@Component({
  selector: 'app-heatmap-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElHeatmap,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './heatmap-doc.html',
  styleUrl: '../page.scss',
})
export class HeatmapDocPage {
  protected readonly installTab = signal('cli');

  protected readonly weekdays = [
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
    'Sun',
  ];

  protected readonly hours = [
    '00:00',
    '03:00',
    '06:00',
    '09:00',
    '12:00',
    '15:00',
    '18:00',
    '21:00',
  ];

  /** Sample data: sign-ups by weekday and time of day. */
  protected readonly signups: (number | null)[][] = [
    [2, 1, 6, 28, 34, 30, 18, 7],
    [1, 0, 7, 31, 38, 33, 20, 8],
    [2, 1, 5, 27, 36, 35, 22, 9],
    [1, 1, 6, 30, 40, 31, 19, 6],
    [3, 2, 4, 22, 29, 24, 15, 10],
    [5, 3, 2, 9, 14, 16, 12, 11],
    [4, 2, 1, 6, 11, 13, 10, null],
  ];

  protected readonly commits = sampleCommits();

  protected readonly teams = ['Billing', 'Accounts', 'Integrations', 'Mobile'];

  protected readonly weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];

  /** Sample data: support tickets per team and week. */
  protected readonly tickets: number[][] = [
    [12, 18, 9, 22, 15],
    [7, 5, 11, 6, 8],
    [21, 26, 30, 17, 24],
    [3, 9, 4, 12, 6],
  ];

  protected readonly addCode = `npx @ng-elemental/cli add charts/heatmap`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add theme charts/core`;

  protected readonly manualFilesCode = `ui/charts/heatmap/heatmap.ts
ui/charts/heatmap/heatmap.html
ui/charts/heatmap/heatmap.scss`;

  protected readonly importSnippet = `import { ElHeatmap, type ElHeatmapDay } from './ui/charts/heatmap/heatmap';`;

  protected readonly usageSnippet = `rows = ['Mon', 'Tue', 'Wed'];
columns = ['00:00', '12:00'];
values = [
  [2, 34],
  [1, 38],
  [2, null],
];

<el-heatmap label="Sign-ups by weekday and time" [rows]="rows" [columns]="columns" [values]="values" />`;

  protected readonly heroCode = `<el-heatmap
  label="Sign-ups by weekday and time"
  rowHeader="Weekday"
  valueLabel="Sign-ups"
  [rows]="['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']"
  [columns]="['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00']"
  [values]="signups"
/>`;

  protected readonly calendarCode = `// commits: ElHeatmapDay[] = [{ date: '2026-01-01', value: 4 }, …]
<el-heatmap label="Commits per day" valueLabel="Commits" [days]="commits" />`;

  protected readonly labelsCode = `<el-heatmap
  label="Support tickets by team and week"
  rowHeader="Team"
  valueLabel="Tickets"
  [rows]="['Billing', 'Accounts', 'Integrations', 'Mobile']"
  [columns]="['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5']"
  [values]="tickets"
  [levels]="4"
  color="var(--el-color-chart-3)"
  cellLabels
  showTable
/>`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description:
        'What the chart shows. Names the figure, the group and the table.',
    },
    {
      name: 'rows',
      type: 'string[]',
      default: '[]',
      description: 'Row names, top to bottom.',
    },
    {
      name: 'columns',
      type: 'string[]',
      default: '[]',
      description: 'Column names, in reading order.',
    },
    {
      name: 'values',
      type: '(number | null)[][]',
      default: '[]',
      description:
        'One array per row, one value per column. null or a missing value reads "No data".',
    },
    {
      name: 'days',
      type: '{ date: string; value: number | null }[] | null',
      default: 'null',
      description:
        'Days for a contribution calendar, dates as YYYY-MM-DD in any order. When set, rows, columns and values are not used.',
    },
    {
      name: 'weekStart',
      type: '0 | 1',
      default: '1',
      description:
        'First weekday of each calendar column: 1 for Monday, 0 for Sunday.',
    },
    {
      name: 'levels',
      type: 'number',
      default: '5',
      description:
        'Colour steps, the empty step included, from 3 to 9. The lowest value (0, or the smallest negative value) and no data take the empty step; the rest of the range is split evenly.',
    },
    {
      name: 'color',
      type: 'string',
      default: "''",
      description:
        'Any CSS colour for the darkest step. Empty uses --el-color-chart-1.',
    },
    {
      name: 'valueLabel',
      type: 'string',
      default: "'Value'",
      description:
        'What a value is, e.g. "Commits". Shown in the tooltip and heads the calendar table.',
    },
    {
      name: 'rowHeader',
      type: 'string',
      default: "''",
      description: 'Heads the row names in the table. Empty reads "Row".',
    },
    {
      name: 'valueFormat',
      type: '(value: number) => string',
      default: 'null',
      description:
        'Formats values in the tooltip, announcements, table and cells. Defaults to the app locale.',
    },
    {
      name: 'cellLabels',
      type: 'boolean',
      default: 'false',
      description: 'Writes each value in its cell. Not drawn in a calendar.',
    },
    {
      name: 'legend',
      type: 'boolean',
      default: 'true',
      description: 'Shows the "Less … More" key under the grid.',
    },
    {
      name: 'showTable',
      type: 'boolean',
      default: 'false',
      description:
        'Shows the data table under the chart. Without it the table is still there for screen readers.',
    },
  ];
}
