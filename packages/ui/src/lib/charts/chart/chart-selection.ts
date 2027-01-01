import { computed, type ModelSignal } from '@angular/core';
import type { ElChartBand } from '../core/scale';
import type {
  Dot,
  ElChartDatum,
  ElChartPointEvent,
  ElChartSelectable,
  ElChartSelectionEvent,
  ResolvedSeries,
} from './chart-types';

/** What selection reads from and writes to the chart. */
export interface ChartSelectionHost {
  readonly selectable: () => ElChartSelectable;
  readonly selected: ModelSignal<readonly string[]>;
  readonly data: () => readonly ElChartDatum[];
  readonly targetRows: () => readonly ElChartDatum[];
  readonly rowCount: () => number;
  readonly offset: () => number;
  readonly xKey: () => string;
  readonly series: () => readonly ResolvedSeries[];
  readonly bands: () => readonly ElChartBand[];
  readonly categories: () => readonly string[];
  readonly seriesName: (si: number) => string;
  readonly value: (row: ElChartDatum, key: string) => number | null;
  readonly scaleOf: (si: number) => (value: number) => number;
  readonly topValue: (i: number, si: number) => number | null;
  readonly emit: (event: ElChartSelectionEvent) => void;
  readonly announce: (text: string) => void;
}

/**
 * Selected points of `el-chart`, as `series:index` keys in `selected`: one
 * point, or several with Ctrl / Cmd and Shift ranges.
 */
export class ChartSelection {
  constructor(private readonly chart: ChartSelectionHost) {}

  /** Index in `data` and series key of the last point selected on its own, for Shift ranges. */
  private anchor: { key: string; index: number } | null = null;

  /** The selected keys as a set while anything is selected and selection is on, else null. */
  readonly set = computed(() => {
    const keys = this.chart.selected();
    return this.chart.selectable() !== 'none' && keys.length
      ? new Set(keys)
      : null;
  });

  /** Selected points of drawn lines and areas, as dots with a ring. */
  readonly dots = computed<Dot[]>(() => {
    const chosen = this.set();
    if (!chosen) {
      return [];
    }
    const chart = this.chart;
    const bands = chart.bands();
    const offset = chart.offset();
    const count = chart.rowCount();
    return chart.series().flatMap((s, si) => {
      if (s.type === 'bar') {
        return [];
      }
      const y = chart.scaleOf(si);
      const dots: Dot[] = [];
      for (let i = 0; i < count; i++) {
        const v = chosen.has(`${s.key}:${i + offset}`)
          ? chart.topValue(i, si)
          : null;
        if (v !== null && bands[i]) {
          dots.push({
            key: s.key,
            id: `${s.key}-selected-${i}`,
            color: s.color,
            x: bands[i].centre,
            y: y(v),
          });
        }
      }
      return dots;
    });
  });

  /**
   * Selects point `i` (on screen) of series `si`: on its own, added or taken
   * away, or as a range from the anchor in the same series.
   */
  select(i: number, si: number, how: 'replace' | 'toggle' | 'range'): void {
    const chart = this.chart;
    const mode = chart.selectable();
    const s = chart.series()[si];
    if (mode === 'none' || !s || !chart.targetRows()[i]) {
      return;
    }
    const index = i + chart.offset();
    const key = `${s.key}:${index}`;
    const before = chart.selected();
    const multiple = mode === 'multiple';
    let next: string[];
    if (multiple && how === 'range' && this.anchor?.key === s.key) {
      const from = Math.min(this.anchor.index, index);
      const to = Math.max(this.anchor.index, index);
      next = [];
      for (let at = from; at <= to; at++) {
        const row = chart.data()[at];
        if (row && chart.value(row, s.key) !== null) {
          next.push(`${s.key}:${at}`);
        }
      }
    } else if (multiple && how === 'toggle') {
      next = before.includes(key)
        ? before.filter((k) => k !== key)
        : [...before, key];
      this.anchor = { key: s.key, index };
    } else {
      next = before.length === 1 && before[0] === key ? [] : [key];
      this.anchor = { key: s.key, index };
    }
    chart.selected.set(next);
    chart.emit({ keys: next, points: next.map((k) => this.pointOf(k)) });
    const state = next.includes(key) ? 'selected' : 'not selected';
    chart.announce(
      `${chart.categories()[i]}, ${chart.seriesName(si)}: ${state}. ${next.length} selected`,
    );
  }

  /** The point behind a selection key, `series:index`. */
  private pointOf(key: string): ElChartPointEvent {
    const cut = key.lastIndexOf(':');
    const series = key.slice(0, cut);
    const index = Number(key.slice(cut + 1));
    const row = this.chart.data()[index];
    return {
      key: series,
      index,
      x: row?.[this.chart.xKey()] as ElChartPointEvent['x'],
      value: row ? this.chart.value(row, series) : null,
    };
  }
}
