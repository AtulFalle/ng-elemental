import { computed, signal, type Signal } from '@angular/core';
import type { ElChartTooltipRow } from '../core/chart-tooltip';
import { toTime } from '../core/scale';
import type { ElChart } from './chart';
import { chartValue } from './chart-layout';
import type { ChartRows } from './chart-rows';
import type { ChartSeriesSet } from './chart-series';
import { tooltipPlacement } from './chart-tooltip-place';
import type { ElChartReferenceAxis } from './chart-types';
import type { ChartValues } from './chart-values';

/** The inputs the readout reads. */
export type ChartReadoutInputs = Pick<
  ElChart,
  'data' | 'xKey' | 'xLabel' | 'y2Format' | 'height' | 'showTable'
>;

/**
 * What `el-chart` says about its data in words: the tooltip of the active
 * category, the data table, the text read out for a row, and values of
 * references and notes.
 */
export function chartReadout(
  chart: ChartReadoutInputs,
  seriesSet: ChartSeriesSet,
  rowSet: ChartRows,
  valueAxes: ChartValues,
  active: Signal<number | null>,
  plotWidth: Signal<number>,
) {
  /** A reference value in words: a formatted number, a category or a date. */
  function valueText(value: unknown, axis: ElChartReferenceAxis): string {
    if (axis === 'x') {
      if (rowSet.isTime()) {
        const t = toTime(value);
        return Number.isFinite(t) ? rowSet.dateFormat()(new Date(t)) : String(value ?? '');
      }
      return String(value ?? '');
    }
    if (typeof value !== 'number') {
      return String(value ?? '');
    }
    if (axis === 'y2') {
      const format = chart.y2Format();
      return format ? format(value) : seriesSet.numberFormat().format(value);
    }
    return seriesSet.expandedAxis('left')
      ? seriesSet.percentFormat().format(value)
      : seriesSet.formatValue()(value);
  }

  /** Each series' value at row `i`, formatted. With `withShare` and 100 % stacks, the share follows in brackets. */
  function rowValues(i: number, withShare = false): string[] {
    const row = rowSet.target()[i];
    return seriesSet.drawn().map((s, si) => {
      const v = chartValue(row, s.key);
      if (v === null) {
        return 'No value';
      }
      const format = seriesSet.formatFor(si);
      return withShare && seriesSet.isExpanded(si)
        ? `${format(v)} (${valueAxes.shareText(i, si)})`
        : format(v);
    });
  }

  /** The band of the active category, or null. */
  const activeBand = computed(() => {
    const i = active();
    return i === null ? null : (rowSet.bands()[i] ?? null);
  });

  const tooltipRows = computed<ElChartTooltipRow[]>(() => {
    const i = active();
    if (i === null || !rowSet.target()[i]) {
      return [];
    }
    return rowValues(i, true).map((value, si) => ({
      label: seriesSet.name(si),
      color: seriesSet.drawn()[si].color,
      value,
    }));
  });

  /** Where the tooltip goes, beside the active category. */
  const placement = computed(() => {
    const band = activeBand();
    return band ? tooltipPlacement(band, plotWidth(), chart.height(), rowSet.horizontal()) : null;
  });

  const tableColumns = computed(() => [
    chart.xLabel() || chart.xKey(),
    ...seriesSet.drawn().map((_, si) => seriesSet.name(si)),
  ]);

  const tableRows = computed(() =>
    rowSet.target().map((_, i) => [rowSet.categories()[i], ...rowValues(i)]),
  );

  /** Row `i` read out: its category, the values (only the chosen series' when one is), and where it sits in `data`. */
  function describeRow(i: number): string {
    const at = seriesSet.active();
    const values = rowValues(i, true)
      .map((value, si) => `${seriesSet.name(si)} ${value}`)
      .filter((_, si) => at === null || si === at)
      .join(', ');
    return `${rowSet.categories()[i]}: ${values}. ${i + rowSet.view()[0] + 1} of ${chart.data().length}`;
  }

  const tableOpen = signal<boolean | null>(null);
  /** True while the data table is shown on screen: `showTable`, or the last `toggleTable()`. */
  const tableVisible = computed(() => tableOpen() ?? chart.showTable());

  /** Shows the data table, hides it, or switches it when called with no argument. */
  function toggleTable(visible?: boolean): void {
    tableOpen.set(visible ?? !tableVisible());
  }

  return {
    valueText,
    rowValues,
    activeBand,
    tooltipRows,
    placement,
    tableColumns,
    tableRows,
    describeRow,
    tableVisible,
    toggleTable,
  };
}

export type ChartReadout = ReturnType<typeof chartReadout>;
