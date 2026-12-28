import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** One entry in a chart legend. */
export interface ElChartLegendItem {
  readonly label: string;
  /** Any CSS colour, usually `chartColor(index)`. */
  readonly color: string;
  /** This item's marker, when series of one chart are drawn differently. Defaults to the legend's `marker`. */
  readonly marker?: ElChartLegendMarker;
}

/** `square` for bars and slices, `line` for lines. */
export type ElChartLegendMarker = 'square' | 'line';

/**
 * The names and colours of a chart's series, as a list that wraps. Text stays
 * in the text colour; the marker beside it carries the series colour.
 */
@Component({
  selector: 'el-chart-legend',
  templateUrl: './chart-legend.html',
  styleUrl: './chart-legend.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-chart-legend' },
})
export class ElChartLegend {
  readonly items = input.required<readonly ElChartLegendItem[]>();
  readonly marker = input<ElChartLegendMarker>('square');
  /** Accessible name of the list. */
  readonly ariaLabel = input('Legend');
}
