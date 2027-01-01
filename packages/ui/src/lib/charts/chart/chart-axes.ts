import { computed } from '@angular/core';
import {
  linearScale,
  logTicks,
  niceTicks,
  timeTicks,
  type ElChartBand,
  type ElChartTimeUnit,
} from '../core/scale';
import { EDGE_ROOM, TIME_TICK_ROOM } from './chart-layout';
import type { ElChartAxis, ElChartFormat } from './chart-types';

/** What the axes read from the chart. */
export interface ChartAxesHost {
  readonly locale: string;
  readonly horizontal: () => boolean;
  readonly isTime: () => boolean;
  readonly dual: () => boolean;
  readonly log: () => boolean;
  readonly width: () => number;
  readonly height: () => number;
  /** Ranges of the value axes as drawn, mid-update. */
  readonly domain: () => readonly [number, number];
  readonly domain2: () => readonly [number, number];
  /** Ranges of the value axes for the new data. */
  readonly targetDomain: () => readonly [number, number];
  readonly targetDomain2: () => readonly [number, number];
  readonly y: () => (value: number) => number;
  readonly y2: () => (value: number) => number;
  readonly tickCount: () => number;
  readonly tickFormat: () => ElChartFormat | null;
  readonly y2Format: () => ElChartFormat | null;
  readonly expandedAxis: (axis: ElChartAxis) => boolean;
  readonly numberFormat: () => Intl.NumberFormat;
  readonly percentFormat: () => Intl.NumberFormat;
  /** Show every n-th x label. */
  readonly xLabelStep: () => number;
  readonly timeDomain: () => readonly [number, number] | null;
  /** Timestamps of the rows on a time axis. */
  readonly times: () => readonly number[];
  readonly bands: () => readonly ElChartBand[];
  readonly categories: () => readonly string[];
}

/**
 * The axes of `el-chart`: ticks of the value axes with their formats, the
 * x labels (categories, dates or, on horizontal bars, values) and the
 * category names down the side of horizontal bars.
 */
export class ChartAxes {
  constructor(private readonly chart: ChartAxesHost) {}

  /** Length of the value axis in pixels: the height, or the width for horizontal bars. */
  private readonly valueLength = computed(() =>
    this.chart.horizontal() ? this.chart.width() : this.chart.height(),
  );

  /** Ticks of the left value axis: down the side, or along the bottom of horizontal bars. */
  readonly leftTicks = computed(() => {
    // During an update the new ticks slide into place with the scale.
    const [lo, hi] = this.chart.domain();
    const [tlo, thi] = this.chart.targetDomain();
    const format = this.tickFormatter();
    const y = this.chart.y();
    const length = this.valueLength();
    const values = this.chart.log()
      ? logTicks(tlo, thi, this.chart.tickCount())
      : niceTicks(tlo, thi, this.chart.tickCount());
    return values
      .filter((value) => value >= lo && value <= hi)
      .map((value) => ({
        value,
        label: format(value),
        y: y(value),
        percent: (y(value) / length) * 100,
      }));
  });

  /** Ticks of the right y axis. It has no grid lines of its own. */
  readonly rightTicks = computed(() => {
    if (!this.chart.dual() || this.chart.horizontal()) {
      return [];
    }
    const [lo, hi] = this.chart.domain2();
    const [tlo, thi] = this.chart.targetDomain2();
    const format = this.tickFormatter2();
    const y = this.chart.y2();
    const height = this.chart.height();
    return niceTicks(tlo, thi, this.chart.tickCount())
      .filter((value) => value >= lo && value <= hi)
      .map((value) => ({
        value,
        label: format(value),
        percent: (y(value) / height) * 100,
      }));
  });

  /** True when the value axis runs through zero, so the zero line is drawn stronger. */
  readonly crossesZero = computed(() => {
    const [lo, hi] = this.chart.domain();
    return lo < 0 && hi > 0;
  });

  private axisFormat(lo: number, hi: number): ElChartFormat {
    const compact = Math.max(Math.abs(lo), Math.abs(hi)) >= 10_000;
    const format = compact
      ? new Intl.NumberFormat(this.chart.locale, { notation: 'compact' })
      : this.chart.numberFormat();
    return (v) => format.format(v);
  }

  private readonly tickFormatter = computed<ElChartFormat>(() => {
    const custom = this.chart.tickFormat();
    if (custom) {
      return custom;
    }
    if (this.chart.expandedAxis('left')) {
      const percent = this.chart.percentFormat();
      return (v) => percent.format(v);
    }
    const [lo, hi] = this.chart.targetDomain();
    return this.axisFormat(lo, hi);
  });

  private readonly tickFormatter2 = computed<ElChartFormat>(() => {
    const custom = this.chart.y2Format();
    if (custom) {
      return custom;
    }
    if (this.chart.expandedAxis('right')) {
      const percent = this.chart.percentFormat();
      return (v) => percent.format(v);
    }
    const [lo, hi] = this.chart.targetDomain2();
    return this.axisFormat(lo, hi);
  });

  private readonly timeLabelFormat = computed(() => {
    const domain = this.chart.timeDomain();
    const crossesYear =
      !!domain &&
      new Date(domain[0]).getFullYear() !== new Date(domain[1]).getFullYear();
    const options: Record<ElChartTimeUnit, Intl.DateTimeFormatOptions> = {
      second: { timeStyle: 'medium' },
      minute: { timeStyle: 'short' },
      hour: { timeStyle: 'short' },
      day: { day: 'numeric', month: 'short' },
      month: crossesYear
        ? { month: 'short', year: 'numeric' }
        : { month: 'short' },
      year: { year: 'numeric' },
    };
    return (t: number, unit: ElChartTimeUnit) =>
      new Intl.DateTimeFormat(this.chart.locale, options[unit]).format(
        new Date(t),
      );
  });

  /** The x labels' text only, so hiding some of them does not trigger a new measurement. */
  readonly labelTexts = computed(() =>
    this.xLabels()
      .map((tick) => tick.label)
      .join('\n'),
  );

  /** Category names down the side of horizontal bars, at the centre of each row. */
  readonly categoryLabels = computed(() => {
    const height = this.chart.height();
    return this.chart.bands().map((band, i) => ({
      label: this.chart.categories()[i],
      percent: (band.centre / height) * 100,
    }));
  });

  readonly xLabels = computed(() => {
    const width = this.chart.width();
    const step = this.chart.xLabelStep();
    const domain = this.chart.timeDomain();
    if (this.chart.horizontal()) {
      // The values run along the bottom.
      return this.leftTicks().map((tick, i) => ({
        label: tick.label,
        percent: tick.percent,
        hidden: i % step !== 0,
        edge:
          tick.y < EDGE_ROOM / 2
            ? 'start'
            : tick.y > width - EDGE_ROOM / 2
              ? 'end'
              : null,
      }));
    }
    if (this.chart.isTime()) {
      if (!domain) {
        return [];
      }
      const bands = this.chart.bands();
      const first = bands.find((_, i) =>
        Number.isFinite(this.chart.times()[i]),
      );
      const lastBand = [...bands]
        .reverse()
        .find((_, i) =>
          Number.isFinite(this.chart.times()[bands.length - 1 - i]),
        );
      const x0 = first?.centre ?? 0;
      const x1 = lastBand?.centre ?? width;
      const [t0, t1] = domain;
      const x = t1 > t0 ? linearScale([t0, t1], [x0, x1]) : () => x0;
      const { ticks, unit } = timeTicks(
        t0,
        t1,
        Math.max(2, Math.floor(width / TIME_TICK_ROOM)),
      );
      const format = this.timeLabelFormat();
      return ticks.map((t, i) => {
        const px = x(t);
        return {
          label: format(t, unit),
          percent: (px / width) * 100,
          hidden: i % step !== 0,
          // A tick near an end lines up with it instead of spilling past it.
          edge:
            px < EDGE_ROOM ? 'start' : px > width - EDGE_ROOM ? 'end' : null,
        };
      });
    }
    return this.chart.bands().map((band, i) => ({
      label: this.chart.categories()[i],
      percent: (band.centre / width) * 100,
      hidden: i % step !== 0,
      edge: null,
    }));
  });
}
