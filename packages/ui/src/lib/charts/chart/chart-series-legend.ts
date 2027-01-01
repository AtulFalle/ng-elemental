import { computed, type ModelSignal, type WritableSignal } from '@angular/core';
import type {
  ElChartLegendItem,
  ElChartLegendTotal,
} from '../core/chart-legend';
import type {
  ElChartDatum,
  ElChartFormat,
  ElChartLegendEvent,
  ResolvedSeries,
} from './chart-types';

/** What the legend reads from and writes to the chart. */
export interface ChartSeriesLegendHost {
  readonly legendValues: () => boolean;
  readonly legendTotal: () => string;
  readonly hiddenSeries: ModelSignal<readonly string[]>;
  /** Every series, shown or hidden. */
  readonly allSeries: () => readonly ResolvedSeries[];
  /** The series drawn. */
  readonly series: () => readonly ResolvedSeries[];
  readonly targetRows: () => readonly ElChartDatum[];
  readonly active: () => number | null;
  readonly activeSeries: WritableSignal<number | null>;
  readonly hoveredSeries: WritableSignal<string | null>;
  readonly rowValues: (i: number) => string[];
  readonly nameOf: (s: ResolvedSeries) => string;
  readonly value: (row: ElChartDatum, key: string) => number | null;
  readonly formatValue: () => ElChartFormat;
  readonly emit: (event: ElChartLegendEvent) => void;
}

/**
 * The legend of `el-chart`: its items with live values and a total, and the
 * series it hides, isolates and highlights.
 */
export class ChartSeriesLegend {
  constructor(private readonly chart: ChartSeriesLegendHost) {}

  /** Row of the values in the legend: the one under the crosshair, else the last on screen. */
  private readonly row = computed(() => {
    const rows = this.chart.targetRows().length;
    if (!rows) {
      return null;
    }
    const active = this.chart.active();
    return active !== null && active < rows ? active : rows - 1;
  });

  /** Each drawn series' formatted value in the legend's row, by key. */
  private readonly values = computed(() => {
    const map = new Map<string, string>();
    const i = this.row();
    if (!this.chart.legendValues() || i === null) {
      return map;
    }
    const values = this.chart.rowValues(i);
    this.chart.series().forEach((s, si) => map.set(s.key, values[si]));
    return map;
  });

  readonly items = computed<ElChartLegendItem[]>(() => {
    const hidden = this.chart.hiddenSeries();
    const values = this.values();
    const live = this.chart.legendValues();
    return this.chart.allSeries().map((s) => {
      const item: ElChartLegendItem = {
        label: this.chart.nameOf(s),
        color: s.color,
        marker: s.type === 'line' ? 'line' : 'square',
        hidden: hidden.includes(s.key),
      };
      return live && values.has(s.key)
        ? { ...item, value: values.get(s.key) }
        : item;
    });
  });

  /** The total row under the legend: the shown left-axis series added up in the legend's row. */
  readonly totalRow = computed<ElChartLegendTotal | null>(() => {
    const label = this.chart.legendTotal();
    const i = this.row();
    if (!label || !this.chart.legendValues() || i === null) {
      return null;
    }
    const row = this.chart.targetRows()[i];
    let sum = 0;
    let any = false;
    for (const s of this.chart.series()) {
      const v = s.axis === 'left' ? this.chart.value(row, s.key) : null;
      if (v !== null) {
        sum += v;
        any = true;
      }
    }
    return { label, value: any ? this.chart.formatValue()(sum) : 'No value' };
  });

  onToggle(index: number): void {
    const s = this.chart.allSeries()[index];
    if (!s) {
      return;
    }
    const hidden = this.chart.hiddenSeries();
    const now = !hidden.includes(s.key);
    this.chart.hiddenSeries.set(
      now ? [...hidden, s.key] : hidden.filter((k) => k !== s.key),
    );
    this.chart.activeSeries.set(null);
    this.chart.emit({ key: s.key, hidden: now });
  }

  /** Shows only the series at `index`, or every series when it is already the only one shown. */
  onIsolate(index: number): void {
    const all = this.chart.allSeries();
    const s = all[index];
    if (!s) {
      return;
    }
    const others = all.map((each) => each.key).filter((key) => key !== s.key);
    const hidden = this.chart.hiddenSeries();
    const alone =
      others.every((key) => hidden.includes(key)) && !hidden.includes(s.key);
    this.chart.hiddenSeries.set(alone ? [] : others);
    this.chart.activeSeries.set(null);
  }

  /** Switches every series back on. */
  showAll(): void {
    this.chart.hiddenSeries.set([]);
    this.chart.activeSeries.set(null);
  }

  onHover(index: number | null): void {
    const s = index === null ? null : this.chart.allSeries()[index];
    this.chart.hoveredSeries.set(
      s && !this.chart.hiddenSeries().includes(s.key) ? s.key : null,
    );
  }
}
