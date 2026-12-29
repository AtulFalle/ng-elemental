import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  type TemplateRef,
} from '@angular/core';

/** One line in a chart tooltip: a series, its colour and its formatted value. */
export interface ElChartTooltipRow {
  readonly label: string;
  readonly value: string;
  /** Any CSS colour, usually `chartColor(index)`. */
  readonly color: string;
}

/** The mark before each series name: a `square` (the default), a `dot`, a solid `line` or a `dashed` one. */
export type ElChartTooltipIndicator = 'square' | 'dot' | 'line' | 'dashed';

/** What a custom tooltip template gets: the rows as `$implicit`, the heading and the row index. */
export interface ElChartTooltipContext {
  readonly $implicit: readonly ElChartTooltipRow[];
  readonly heading: string;
  /** Index of the row in the chart's `data`. */
  readonly index: number;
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
  imports: [NgTemplateOutlet],
  host: { class: 'el-chart-tooltip', 'aria-hidden': 'true' },
})
export class ElChartTooltip {
  /** The category, such as the month. */
  readonly heading = input('');
  readonly rows = input.required<readonly ElChartTooltipRow[]>();
  readonly indicator = input<ElChartTooltipIndicator>('square');
  /** Leaves out the heading. */
  readonly hideLabel = input(false, { transform: booleanAttribute });
  /** Leaves out the colour marks before the series names. */
  readonly hideIndicator = input(false, { transform: booleanAttribute });
  /** Replaces the content of the card. The card, its place and the announcements stay. */
  readonly template = input<TemplateRef<ElChartTooltipContext> | null>(null);
  /** Index of the row, passed to `template`. */
  readonly index = input(0);
}
