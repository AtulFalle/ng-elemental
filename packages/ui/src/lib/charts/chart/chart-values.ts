import { computed, type Signal } from '@angular/core';
import {
  linearScale,
  logDomain,
  logScale,
  niceDomain,
  stackValues,
  tickCountFor,
  type ElChartStackSpan,
} from '../core/scale';
import type { ElChart } from './chart';
import { VALUE_TICK_ROOM, chartValue } from './chart-layout';
import type { ChartRows } from './chart-rows';
import type { ChartSeriesSet } from './chart-series';
import { tweenDomain } from './chart-tween';
import type { ElChartAxis, ElChartDatum } from './chart-types';
import type { ChartUpdate } from './chart-update';

type Stacks = (ElChartStackSpan | null)[][] | null;

/** The inputs the value axes read. */
export type ChartValuesInputs = Pick<
  ElChart,
  'stacked' | 'yMin' | 'yMax' | 'y2Min' | 'y2Max' | 'yTicks' | 'height'
>;

/** What the value axes read from pieces built after them. */
export interface ChartValuesLinks {
  /** Room the outside value labels need at the low and high end, in pixels. */
  readonly labelRoom: () => [number, number];
  /** Values of the reference lines and bands on an axis, so the domain takes them in. */
  readonly referenceValues: (axis: 'y' | 'y2') => readonly number[];
}

/**
 * The value axes of `el-chart`: stacks, the range of each axis (as drawn and
 * once an update ends), the scales, the base lines, and the top of a series
 * at a row.
 */
export function chartValues(
  chart: ChartValuesInputs,
  seriesSet: ChartSeriesSet,
  rowSet: ChartRows,
  update: ChartUpdate,
  plotWidth: Signal<number>,
  links: ChartValuesLinks,
) {
  /** Number of steps on the value axis that fit its length, or `yTicks`. */
  const tickCount = computed(() => {
    const wanted = chart.yTicks();
    if (wanted !== undefined && wanted >= 1) {
      return Math.round(wanted);
    }
    return rowSet.horizontal()
      ? Math.max(2, Math.floor(plotWidth() / VALUE_TICK_ROOM))
      : tickCountFor(chart.height());
  });

  /**
   * Start and end of each value in its stack, or null for series that do not
   * stack. Bars and areas stack separately, and so does each axis.
   */
  const stacks = computed(() => stacksOf(rowSet.drawn()));

  /** Stack spans of the rows with their new values. */
  const targetStacks = computed(() =>
    update.tween() ? stacksOf(rowSet.target()) : stacks(),
  );

  function stacksOf(rows: readonly ElChartDatum[]): Stacks {
    const series = seriesSet.drawn();
    if (!series.some((s) => s.stacked)) {
      return null;
    }
    const matrix: (ElChartStackSpan | null)[][] = rows.map(() =>
      series.map(() => null),
    );
    const groups = new Map<string, number[]>();
    series.forEach((s, si) => {
      if (s.stacked) {
        const group = `${s.axis}-${s.type === 'bar' ? 'bar' : 'area'}`;
        groups.set(group, [...(groups.get(group) ?? []), si]);
      }
    });
    for (const members of groups.values()) {
      const spans = stackValues(
        rows,
        members.map((si) => series[si].key),
        chart.stacked() === 'expand',
      );
      spans.forEach((row, i) =>
        row.forEach((span, j) => (matrix[i][members[j]] = span)),
      );
    }
    return matrix;
  }

  /** Lowest and highest value drawn against `axis`: stack ends, or the values. */
  function extentOf(
    axis: ElChartAxis,
    rows: readonly ElChartDatum[],
    stacks: Stacks,
    positiveOnly = false,
  ): [number, number] | null {
    let min = Infinity;
    let max = -Infinity;
    seriesSet.drawn().forEach((s, si) => {
      if (s.axis !== axis) {
        return;
      }
      rows.forEach((row, i) => {
        const span = s.stacked ? stacks?.[i][si] : null;
        const values = span ? span : [chartValue(row, s.key)];
        for (const v of values) {
          if (v !== null && Number.isFinite(v) && (!positiveOnly || v > 0)) {
            min = Math.min(min, v);
            max = Math.max(max, v);
          }
        }
      });
    });
    for (const v of links.referenceValues(axis === 'left' ? 'y' : 'y2')) {
      if (!positiveOnly || v > 0) {
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
    return min === Infinity ? null : [min, max];
  }

  /** Range of the left y axis for these rows. */
  function domainOf(
    rows: readonly ElChartDatum[],
    stacks: Stacks,
  ): [number, number] {
    const yMin = chart.yMin();
    const yMax = chart.yMax();
    if (seriesSet.log()) {
      const extent = extentOf('left', rows, stacks, true);
      const low = yMin !== undefined && yMin > 0 ? yMin : (extent?.[0] ?? 1);
      const high =
        yMax !== undefined && yMax > low ? yMax : (extent?.[1] ?? low * 10);
      const [logLo, logHi] = logDomain(low, high);
      return [
        yMin !== undefined && yMin > 0 ? yMin : logLo,
        yMax !== undefined && yMax > low ? yMax : logHi,
      ];
    }
    const [lo, hi] = extentOf('left', rows, stacks) ?? [0, 0];
    const min = yMin ?? Math.min(0, lo);
    const max = yMax ?? Math.max(0, hi);
    const [niceLo, niceHi] = niceDomain(min, max, tickCount());
    return [yMin ?? niceLo, yMax ?? niceHi];
  }

  /** Range of the right y axis for these rows. */
  function domain2Of(
    rows: readonly ElChartDatum[],
    stacks: Stacks,
  ): [number, number] {
    const [lo, hi] = extentOf('right', rows, stacks) ?? [0, 0];
    const min = chart.y2Min() ?? Math.min(0, lo);
    const max = chart.y2Max() ?? Math.max(0, hi);
    const [niceLo, niceHi] = niceDomain(min, max, tickCount());
    return [chart.y2Min() ?? niceLo, chart.y2Max() ?? niceHi];
  }

  /** Ranges of both y axes once an update ends: ticks and their format come from these. */
  const targetDomain = computed(() =>
    domainOf(rowSet.target(), targetStacks()),
  );
  const targetDomain2 = computed(() =>
    domain2Of(rowSet.target(), targetStacks()),
  );

  /**
   * Ranges of the y axes as drawn. During an update they move from the old
   * range to the new one with the values, so nothing jumps.
   */
  const domain = computed(() => {
    const tween = update.tween();
    return tween
      ? tweenDomain(
          tween.domain,
          targetDomain(),
          update.progress(),
          seriesSet.log(),
        )
      : targetDomain();
  });
  const domain2 = computed(() => {
    const tween = update.tween();
    return tween
      ? tweenDomain(tween.domain2, targetDomain2(), update.progress(), false)
      : targetDomain2();
  });

  /**
   * The value scale of the left axis: data value to y position, or to x
   * position for horizontal bars. Outside value labels get room at the ends.
   */
  const y = computed(() => {
    const [low, high] = links.labelRoom();
    const scale = seriesSet.log() ? logScale : linearScale;
    return rowSet.horizontal()
      ? scale(domain(), [low, plotWidth() - high])
      : scale(domain(), [chart.height() - low, high]);
  });

  /** The value scale of the right axis. */
  const y2 = computed(() => {
    const [low, high] = links.labelRoom();
    return linearScale(domain2(), [chart.height() - low, high]);
  });

  /** The scale series `si` is drawn against. */
  function scaleOf(si: number): (value: number) => number {
    return seriesSet.drawn()[si]?.axis === 'right' ? y2() : y();
  }

  /** Base line of the left axis: zero when it is on the axis, else the bottom. */
  const baseline = computed(() => {
    const [lo, hi] = domain();
    return y()(Math.min(Math.max(0, lo), hi));
  });

  /** Base line of the right axis, for its bars and areas. */
  const baseline2 = computed(() => {
    const [lo, hi] = domain2();
    return y2()(Math.min(Math.max(0, lo), hi));
  });

  function baseOf(si: number): number {
    return seriesSet.drawn()[si]?.axis === 'right' ? baseline2() : baseline();
  }

  /** Top of each series at row `i`: the value, or the end of its stack. */
  function topValue(i: number, si: number): number | null {
    const s = seriesSet.drawn()[si];
    if (!s) {
      return null;
    }
    if (s.stacked) {
      return stacks()?.[i]?.[si]?.[1] ?? null;
    }
    const row = rowSet.drawn()[i];
    const v = row ? chartValue(row, s.key) : null;
    // A log axis has no place for zero or less.
    return v !== null && seriesSet.log() && s.axis === 'left' && v <= 0
      ? null
      : v;
  }

  /** Share of row `i` that series `si` has, as a percentage, from its stack span. */
  function shareText(i: number, si: number): string {
    const span = targetStacks()?.[i]?.[si];
    return span
      ? seriesSet.percentFormat().format(Math.abs(span[1] - span[0]))
      : '';
  }

  return {
    tickCount,
    stacks,
    targetStacks,
    stacksOf,
    domainOf,
    domain2Of,
    targetDomain,
    targetDomain2,
    domain,
    domain2,
    y,
    y2,
    scaleOf,
    baseline,
    baseOf,
    topValue,
    shareText,
  };
}

export type ChartValues = ReturnType<typeof chartValues>;
