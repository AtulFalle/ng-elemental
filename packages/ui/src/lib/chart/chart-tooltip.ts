import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** One line in a chart tooltip: a series, its colour and its formatted value. */
export interface ElChartTooltipRow {
  readonly label: string;
  readonly value: string;
  /** Any CSS colour, usually `chartColor(index)`. */
  readonly color: string;
}

/**
 * The card a chart shows for the point under the pointer or the keyboard. It
 * only draws the content: the chart places it and announces the same text in
 * a live region, so the card itself is hidden from screen readers.
 */
@Component({
  selector: 'el-chart-tooltip',
  templateUrl: './chart-tooltip.html',
  styleUrl: './chart-tooltip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-chart-tooltip', 'aria-hidden': 'true' },
})
export class ElChartTooltip {
  /** The category, such as the month. */
  readonly heading = input('');
  readonly rows = input.required<readonly ElChartTooltipRow[]>();
}
