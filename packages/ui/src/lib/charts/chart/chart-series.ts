import { computed, signal, type Signal } from '@angular/core';
import { chartColor } from '../core/scale';
import type { ElChart } from './chart';
import type { ElChartAxis, ElChartFormat, ResolvedSeries } from './chart-types';

/** The inputs the series read. */
export type ChartSeriesInputs = Pick<
  ElChart,
  | 'series'
  | 'type'
  | 'stacked'
  | 'yScale'
  | 'hiddenSeries'
  | 'valueFormat'
  | 'y2Format'
>;

/**
 * The series of `el-chart`: every series and the drawn ones, the series to
 * emphasise, their names, and how their values are formatted.
 */
export function chartSeries(
  chart: ChartSeriesInputs,
  rtl: Signal<boolean>,
  locale: string,
) {
  const log = computed(() => chart.yScale() === 'log');

  /** Every series, switched off or not, for the legend. */
  const all = computed<ResolvedSeries[]>(() => {
    const stacking = !!chart.stacked();
    const logAxis = log();
    return chart.series().map((s, i) => {
      const type = s.type ?? chart.type();
      const axis: ElChartAxis = s.axis === 'right' ? 'right' : 'left';
      return {
        key: s.key,
        label: s.label,
        color: s.color || chartColor(i),
        type,
        axis,
        stacked: stacking && type !== 'line' && !(logAxis && axis === 'left'),
      };
    });
  });

  /** The series that are drawn: every one not in `hiddenSeries`. */
  const drawn = computed<ResolvedSeries[]>(() => {
    const hidden = chart.hiddenSeries();
    return all().filter((s) => !hidden.includes(s.key));
  });

  /** Key of the series under the pointer or on a hovered or focused legend item. */
  const hovered = signal<string | null>(null);
  /** Index (among drawn series) of the series chosen with the keyboard, or null for all of them. */
  const active = signal<number | null>(null);

  /** Key of the series to emphasise, if any. */
  const emphasised = computed(() => {
    // A series chosen with the keyboard wins over one under a resting pointer.
    const keyboard = active();
    const chosen = keyboard === null ? null : (drawn()[keyboard]?.key ?? null);
    const pointer = hovered();
    // A legend item switched off while under the pointer emphasises nothing.
    const shown = pointer !== null && drawn().some((s) => s.key === pointer);
    return chosen ?? (shown ? pointer : null);
  });

  /** True when some series use the right y axis. */
  const dual = computed(() => drawn().some((s) => s.axis === 'right'));

  /** True when some series are bars. */
  const hasBars = computed(() => drawn().some((s) => s.type === 'bar'));

  /** A drawn series' name, with the side of its axis when there are two axes: "Margin (right axis)". */
  function name(si: number): string {
    return nameOf(drawn()[si]);
  }

  function nameOf(s: ResolvedSeries | undefined): string {
    if (!s) {
      return '';
    }
    if (!dual()) {
      return s.label;
    }
    const side = (s.axis === 'left') !== rtl() ? 'left' : 'right';
    return `${s.label} (${side} axis)`;
  }

  const numberFormat = computed(() => new Intl.NumberFormat(locale));

  const percentFormat = computed(
    () =>
      new Intl.NumberFormat(locale, {
        style: 'percent',
        maximumFractionDigits: 0,
      }),
  );

  const formatValue = computed<ElChartFormat>(
    () => chart.valueFormat() ?? ((v) => numberFormat().format(v)),
  );

  /** Formats a value of series `si`: `y2Format` for the right axis, else `valueFormat`. */
  function formatFor(si: number): ElChartFormat {
    if (drawn()[si]?.axis === 'right') {
      return chart.y2Format() ?? ((v) => numberFormat().format(v));
    }
    return formatValue();
  }

  /** True when series `si` is in a 100 % stack, where values read as shares. */
  function isExpanded(si: number): boolean {
    return chart.stacked() === 'expand' && !!drawn()[si]?.stacked;
  }

  /** True for an axis whose stacks reach 100 %, so it reads in percent. */
  function expandedAxis(axis: ElChartAxis): boolean {
    return (
      chart.stacked() === 'expand' &&
      drawn().some((s) => s.stacked && s.axis === axis)
    );
  }

  return {
    log,
    all,
    drawn,
    hovered,
    active,
    emphasised,
    dual,
    hasBars,
    name,
    nameOf,
    numberFormat,
    percentFormat,
    formatValue,
    formatFor,
    isExpanded,
    expandedAxis,
  };
}

export type ChartSeriesSet = ReturnType<typeof chartSeries>;
