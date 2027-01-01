import { computed } from '@angular/core';
import {
  placeLabels,
  type ElChartBand,
  type ElChartLabelCandidate,
} from '../core/scale';
import type {
  Dot,
  ElChartDatum,
  ElChartDots,
  ElChartFormat,
  ResolvedSeries,
} from './chart-types';

/** What the dots and point labels read from the chart. */
export interface ChartPointsHost {
  readonly dots: () => ElChartDots;
  readonly pointLabels: () => boolean;
  readonly empty: () => boolean;
  readonly width: () => number;
  /** The row under the crosshair, on screen. */
  readonly active: () => number | null;
  readonly activeBand: () => ElChartBand | null;
  readonly bands: () => readonly ElChartBand[];
  readonly rowCount: () => number;
  /** The rows with their new values. */
  readonly targetRows: () => readonly ElChartDatum[];
  readonly series: () => readonly ResolvedSeries[];
  readonly value: (row: ElChartDatum, key: string) => number | null;
  readonly topValue: (i: number, si: number) => number | null;
  readonly scaleOf: (si: number) => (value: number) => number;
  readonly isExpanded: (si: number) => boolean;
  readonly shareText: (i: number, si: number) => string;
  readonly formatFor: (si: number) => ElChartFormat;
}

/**
 * The dots of the lines and areas of `el-chart`, at the crosshair or always,
 * and the values written at the points with `pointLabels`.
 */
export class ChartPoints {
  constructor(private readonly chart: ChartPointsHost) {}

  readonly active = computed<Dot[]>(() => {
    const i = this.chart.active();
    const band = this.chart.activeBand();
    if (i === null || !band || this.chart.dots() === 'none') {
      return [];
    }
    return this.chart.series().flatMap((s, si) => {
      const v = s.type === 'bar' ? null : this.chart.topValue(i, si);
      return v === null
        ? []
        : [
            {
              key: s.key,
              id: `${s.key}-active`,
              color: s.color,
              x: band.centre,
              y: this.chart.scaleOf(si)(v),
            },
          ];
    });
  });

  /** Dots that stay on screen with `dots="all"` or `"last"`. */
  readonly fixed = computed<Dot[]>(() => {
    const mode = this.chart.dots();
    if (mode !== 'all' && mode !== 'last') {
      return [];
    }
    const bands = this.chart.bands();
    const count = this.chart.rowCount();
    return this.chart.series().flatMap((s, si) => {
      const dots: Dot[] = [];
      if (s.type === 'bar') {
        return dots;
      }
      const y = this.chart.scaleOf(si);
      for (let i = count - 1; i >= 0; i--) {
        const v = this.chart.topValue(i, si);
        if (v === null) {
          continue;
        }
        dots.push({
          key: s.key,
          id: `${s.key}-${i}`,
          color: s.color,
          x: bands[i].centre,
          y: y(v),
        });
        if (mode === 'last') {
          break;
        }
      }
      return dots;
    });
  });

  /** Values written at the points with `pointLabels`, without overlaps. */
  readonly labels = computed(() => {
    if (!this.chart.pointLabels() || this.chart.empty()) {
      return [];
    }
    const bands = this.chart.bands();
    const width = this.chart.width();
    const count = this.chart.rowCount();
    const candidates: (ElChartLabelCandidate & { i: number; si: number })[] =
      [];
    this.chart.series().forEach((s, si) => {
      if (s.type === 'bar') {
        return;
      }
      const y = this.chart.scaleOf(si);
      const values = Array.from({ length: count }, (_, i) =>
        this.chart.topValue(i, si),
      );
      const present = values.flatMap((v, i) => (v === null ? [] : [i]));
      const first = present[0];
      const last = present[present.length - 1];
      for (const i of present) {
        const v = values[i] as number;
        const before = values[i - 1];
        const after = values[i + 1];
        const extreme =
          before !== null &&
          before !== undefined &&
          after !== null &&
          after !== undefined &&
          ((v > before && v > after) || (v < before && v < after));
        candidates.push({
          i,
          si,
          x: bands[i].centre,
          y: y(v),
          text: this.text(i, si),
          priority: i === last ? 3 : i === first ? 2 : extreme ? 1 : 0,
        });
      }
    });
    return placeLabels(candidates, width).map((label) => ({
      ...label,
      percent: (label.x / width) * 100,
    }));
  });

  /** A point's label: the value, or its share with `stacked="expand"`. */
  private text(i: number, si: number): string {
    const row = this.chart.targetRows()[i];
    const v = this.chart.value(row, this.chart.series()[si].key);
    if (v === null) {
      return '';
    }
    return this.chart.isExpanded(si)
      ? this.chart.shareText(i, si)
      : this.chart.formatFor(si)(v);
  }
}
