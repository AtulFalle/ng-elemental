import { computed, type Signal } from '@angular/core';
import {
  bandScale,
  linearScale,
  rangeIndexes,
  toTime,
  type ElChartBand,
} from '../core/scale';
import type { ElChart } from './chart';
import { MAX_BAR } from './chart-layout';
import type { ChartSeriesSet } from './chart-series';
import { tweenRows } from './chart-tween';
import type { ElChartDatum, ElChartDateFormat } from './chart-types';
import type { ChartUpdate } from './chart-update';

/** The inputs the rows read. */
export type ChartRowsInputs = Pick<
  ElChart,
  'data' | 'xKey' | 'range' | 'xType' | 'xFormat' | 'orientation' | 'height'
>;

/**
 * The category axis of `el-chart`: the rows on screen (zoom range and
 * mid-update values), times and the time layout, category names, the band
 * of each row and where a category value sits along the axis.
 */
export function chartRows(
  chart: ChartRowsInputs,
  seriesSet: ChartSeriesSet,
  update: ChartUpdate,
  plotWidth: Signal<number>,
  locale: string,
) {
  const isTime = computed(() => chart.xType() === 'time');

  /** Timestamps of every row with `xType="time"`, else null. */
  const allTimes = computed(() =>
    isTime() ? chart.data().map((row) => toTime(row[chart.xKey()])) : null,
  );

  /** First and last row on screen, from `range`. */
  const view = computed(() =>
    rangeIndexes(chart.range(), chart.data().length, allTimes()),
  );

  /** True when `range` leaves some rows off screen. */
  const zoomed = computed(() => {
    const [a, b] = view();
    return a > 0 || b < chart.data().length - 1;
  });

  /** The rows of `data` that are on screen. */
  function inView(data: readonly ElChartDatum[]): readonly ElChartDatum[] {
    if (!zoomed()) {
      return data;
    }
    const [a, b] = view();
    return data.slice(a, b + 1);
  }

  /** The rows on screen with their new values: the table, tooltip and labels read these. */
  const target = computed(() => inView(chart.data()));

  /** The rows on screen as drawn: during an update, between the old and the new values. */
  const drawn = computed(() => {
    const tween = update.tween();
    return tween
      ? inView(tweenRows(tween.from, tween.to, update.progress(), chart.xKey()))
      : target();
  });

  const empty = computed(() => drawn().length === 0);

  /** Bars running along the x axis, with the categories down the side. Every series must be a bar on the left axis. */
  const horizontal = computed(() => {
    const series = seriesSet.drawn();
    return (
      chart.orientation() === 'horizontal' &&
      series.length > 0 &&
      series.every((s) => s.type === 'bar' && s.axis === 'left')
    );
  });

  /** Timestamps of the rows with `xType="time"`, else empty. */
  const times = computed(() =>
    isTime() ? drawn().map((row) => toTime(row[chart.xKey()])) : [],
  );

  const timeDomain = computed<[number, number] | null>(() => {
    const finite = times().filter((t) => Number.isFinite(t));
    return finite.length ? [Math.min(...finite), Math.max(...finite)] : null;
  });

  const dateFormat = computed<ElChartDateFormat>(() => {
    const custom = chart.xFormat();
    if (custom) {
      return custom;
    }
    const withTime = times().some(
      (t) =>
        Number.isFinite(t) &&
        new Date(t).toTimeString().slice(0, 8) !== '00:00:00',
    );
    const format = new Intl.DateTimeFormat(
      locale,
      withTime
        ? { dateStyle: 'medium', timeStyle: 'short' }
        : { dateStyle: 'medium' },
    );
    return (d) => format.format(d);
  });

  const categories = computed(() => {
    if (isTime()) {
      const format = dateFormat();
      return times().map((t) =>
        Number.isFinite(t) ? format(new Date(t)) : '',
      );
    }
    return drawn().map((row) => String(row[chart.xKey()] ?? ''));
  });

  /** Where each row sits on the x axis. On a time axis, a band is as wide as the closest two rows allow. */
  const bands = computed<ElChartBand[]>(() => {
    const width = plotWidth();
    if (horizontal()) {
      return bandScale(drawn().length, [0, chart.height()], 0.2, 0.1);
    }
    if (!isTime()) {
      return bandScale(drawn().length, [0, width], 0.2, 0.1);
    }
    const stamps = times();
    const layout = timeLayout();
    if (!layout) {
      return stamps.map(() => ({ start: 0, width: 0, centre: 0 }));
    }
    const { x, slot, pad } = layout;
    let previous = pad;
    return stamps.map((t) => {
      const centre = Number.isFinite(t) ? x(t) : previous;
      previous = centre;
      return { start: centre - slot / 2, width: slot, centre };
    });
  });

  /** On a time axis: where a timestamp sits in plot pixels, and how wide a row's band is. */
  const timeLayout = computed(() => {
    const domain = timeDomain();
    if (!isTime() || !domain) {
      return null;
    }
    const width = plotWidth();
    const [t0, t1] = domain;
    const span = t1 - t0;
    let gap = span || 1;
    let last = NaN;
    for (const t of times()) {
      if (Number.isFinite(t)) {
        if (Number.isFinite(last) && t > last) {
          gap = Math.min(gap, t - last);
        }
        last = t;
      }
    }
    const share = span ? gap / span : 1;
    const pad = seriesSet.hasBars()
      ? Math.min(MAX_BAR, (width * share) / 2)
      : 0;
    const x = span
      ? linearScale([t0, t1], [pad, width - pad])
      : () => width / 2;
    const slot = Math.max(1, (width - pad * 2) * share * 0.8);
    return { x, slot, pad, t0, t1 };
  });

  /** Centre of each row in plot pixels, for finding the point under the pointer. */
  const centres = computed(() => bands().map((band) => band.centre));

  /** Distance between neighbouring rows on the category axis, in pixels. */
  function step(): number {
    const all = bands();
    const length = horizontal() ? chart.height() : plotWidth();
    return all.length > 1 ? all[1].centre - all[0].centre : length;
  }

  /**
   * Where a value of the category axis sits along it, in pixels, or null when
   * it is not on the axis. `start` and `end` give the edges of a category's
   * slot, so a band covers whole categories.
   */
  function position(
    value: unknown,
    edge: 'centre' | 'start' | 'end' = 'centre',
  ): number | null {
    const layout = timeLayout();
    if (layout) {
      const t = toTime(value);
      return Number.isFinite(t) && t >= layout.t0 && t <= layout.t1
        ? layout.x(t)
        : null;
    }
    if (isTime()) {
      return null;
    }
    const i = indexAt(value);
    const band = bands()[i];
    if (!band) {
      return null;
    }
    const length = horizontal() ? chart.height() : plotWidth();
    const half = step() / 2;
    if (edge === 'start') {
      return Math.max(0, band.centre - half);
    }
    if (edge === 'end') {
      return Math.min(length, band.centre + half);
    }
    return band.centre;
  }

  /** Index on screen of the row whose x value is `at`, or -1. */
  function indexAt(at: unknown): number {
    const key = chart.xKey();
    if (isTime()) {
      const t = toTime(at);
      return drawn().findIndex((row) => toTime(row[key]) === t);
    }
    const text = String(at ?? '');
    return drawn().findIndex((row) => String(row[key] ?? '') === text);
  }

  return {
    isTime,
    allTimes,
    view,
    zoomed,
    inView,
    target,
    drawn,
    empty,
    horizontal,
    times,
    timeDomain,
    dateFormat,
    categories,
    bands,
    centres,
    position,
    indexAt,
  };
}

export type ChartRows = ReturnType<typeof chartRows>;
