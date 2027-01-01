import { computed } from '@angular/core';
import {
  areaPath,
  barPath,
  barPathH,
  linePath,
  type ElChartBand,
  type ElChartCurve,
  type ElChartGaps,
  type ElChartStackSpan,
} from '../core/scale';
import { BAR_GAP, MAX_BAR, chartValue } from './chart-layout';
import type {
  ElChartAxis,
  ElChartDatum,
  ElChartType,
  Mark,
  ResolvedSeries,
} from './chart-types';

/** What the marks read from the chart. */
export interface ChartMarksHost {
  readonly series: () => readonly ResolvedSeries[];
  /** The rows as drawn, mid-update. */
  readonly rows: () => readonly ElChartDatum[];
  readonly bands: () => readonly ElChartBand[];
  readonly stacks: () => (ElChartStackSpan | null)[][] | null;
  readonly curve: () => ElChartCurve;
  readonly gaps: () => ElChartGaps;
  readonly barRadius: () => number;
  readonly activeIndex: () => number | undefined;
  /** The selected keys, or null when nothing is selected. */
  readonly selected: () => ReadonlySet<string> | null;
  /** Index in `data` of the first row on screen. */
  readonly offset: () => number;
  readonly horizontal: () => boolean;
  readonly log: () => boolean;
  readonly scaleOf: (si: number) => (value: number) => number;
  readonly baseOf: (si: number) => number;
}

/**
 * The marks of `el-chart`: a path per series (bars, a line, or an area and
 * its line), in drawing order, and where each bar series sits across a band.
 */
export class ChartMarks {
  constructor(private readonly chart: ChartMarksHost) {}

  readonly all = computed<Mark[]>(() => {
    const series = this.chart.series();
    const rows = this.chart.rows();
    const bands = this.chart.bands();
    const stacks = this.chart.stacks();
    const curve = this.chart.curve();
    const gaps = this.chart.gaps();
    const radius = Math.max(0, this.chart.barRadius());
    const focus = this.chart.activeIndex();
    const chosen = this.chart.selected();
    const offset = this.chart.offset();
    // One path per series. With `activeIndex` the other rows, and with a
    // selection the bars not selected, go in a second, dimmed path.
    const split = (key: string, bars: { i: number; d: string }[]) => {
      const keep = (i: number) =>
        chosen
          ? chosen.has(`${key}:${i + offset}`)
          : focus === undefined || i === focus;
      return {
        d: bars
          .filter((bar) => keep(bar.i))
          .map((bar) => bar.d)
          .join(''),
        dim: bars
          .filter((bar) => !keep(bar.i))
          .map((bar) => bar.d)
          .join(''),
        selected: !!chosen,
      };
    };
    const shape = this.chart.horizontal()
      ? (start: number, size: number, from: number, to: number, r: number) =>
          barPathH(start, size, from, to, r)
      : (start: number, size: number, from: number, to: number, r: number) =>
          barPath(start, size, from, to, r);
    // Only the outer end of each stack of bars is rounded: the last series
    // going up and the last going down, per axis.
    const outer = rows.map((_, i) => {
      const ends = new Map<ElChartAxis, { up: number; down: number }>();
      series.forEach((s, si) => {
        const span = s.type === 'bar' && s.stacked ? stacks?.[i][si] : null;
        if (!span) {
          return;
        }
        const end = ends.get(s.axis) ?? { up: -1, down: -1 };
        if (span[1] > span[0]) {
          end.up = si;
        } else if (span[1] < span[0]) {
          end.down = si;
        }
        ends.set(s.axis, end);
      });
      return ends;
    });
    return series.map((s, si) => {
      const y = this.chart.scaleOf(si);
      const base = this.chart.baseOf(si);
      const mark = {
        key: s.key,
        color: s.color,
        type: s.type,
        stacked: s.stacked,
        si,
        base,
      };
      if (s.type === 'bar') {
        return {
          ...mark,
          ...split(
            s.key,
            rows.flatMap((row, i) => {
              const { start, size } = this.barSlot(bands[i], si);
              let from = base;
              let to: number;
              let rounded = true;
              if (s.stacked) {
                const span = stacks?.[i][si];
                if (!span) {
                  return [];
                }
                const end = outer[i].get(s.axis);
                rounded = end?.up === si || end?.down === si;
                from = y(span[0]);
                to = y(span[1]);
              } else {
                const v = chartValue(row, s.key);
                if (
                  v === null ||
                  (this.chart.log() && s.axis === 'left' && v <= 0)
                ) {
                  return [];
                }
                to = y(v);
              }
              const d = shape(start, size, from, to, rounded ? radius : 0);
              return d ? [{ i, d }] : [];
            }),
          ),
        };
      }
      const top = rows.map((row, i) => {
        if (s.stacked) {
          const span = stacks?.[i][si];
          return span ? { x: bands[i].centre, y: y(span[1]) } : null;
        }
        const v = chartValue(row, s.key);
        return v === null || (this.chart.log() && s.axis === 'left' && v <= 0)
          ? null
          : { x: bands[i].centre, y: y(v) };
      });
      const line = linePath(top, curve, gaps);
      if (s.type === 'line') {
        return { ...mark, d: line };
      }
      const bottom = rows.map((_, i) => {
        const span = s.stacked ? stacks?.[i][si] : null;
        if (s.stacked && !span) {
          return null;
        }
        return { x: bands[i].centre, y: span ? y(span[0]) : base };
      });
      return { ...mark, d: areaPath(top, bottom, curve, gaps), line };
    });
  });

  /** Marks in drawing order: bars, then areas, then lines on top. */
  readonly ordered = computed(() => {
    const rank: Record<ElChartType, number> = { bar: 0, area: 1, line: 2 };
    return [...this.all()].sort(
      (a, b) => rank[a.type] - rank[b.type] || a.si - b.si,
    );
  });

  /**
   * Slot of each bar series across a band, and how many slots there are: one
   * per bar series side by side, one per stack of bars. -1 for lines and areas.
   */
  private readonly slots = computed(() => {
    const keys: string[] = [];
    const slotOf = this.chart.series().map((s, si) => {
      if (s.type !== 'bar') {
        return -1;
      }
      const key = s.stacked ? `stack-${s.axis}` : `bar-${si}`;
      if (!keys.includes(key)) {
        keys.push(key);
      }
      return keys.indexOf(key);
    });
    return { slotOf, count: Math.max(1, keys.length) };
  });

  /** Where series `si` sits across a band of bars: its start and thickness. */
  barSlot(band: ElChartBand, si: number): { start: number; size: number } {
    const { slotOf, count: n } = this.slots();
    const slot = Math.max(0, slotOf[si] ?? 0);
    const size = Math.max(
      1,
      Math.min(MAX_BAR, (band.width - BAR_GAP * (n - 1)) / n),
    );
    const groupWidth = size * n + BAR_GAP * (n - 1);
    return {
      start: band.centre - groupWidth / 2 + slot * (size + BAR_GAP),
      size,
    };
  }
}
