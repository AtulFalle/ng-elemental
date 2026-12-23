import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The chart's data as a table. Hidden on screen by default and read by screen
 * readers in place of the drawing; set `visible` to show it to everyone.
 */
@Component({
  selector: 'el-chart-table',
  templateUrl: './chart-table.html',
  styleUrl: './chart-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-chart-table',
    '[class.el-chart-table--visible]': 'visible()',
  },
})
export class ElChartTable {
  /** What the table shows, usually the chart's label. */
  readonly caption = input.required<string>();
  /** Column headers. The first one heads the row labels. */
  readonly columns = input.required<readonly string[]>();
  /** One array of cell text per row. The first cell is the row header. */
  readonly rows = input.required<readonly (readonly string[])[]>();
  readonly visible = input(false);
}
