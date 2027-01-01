import { computed } from '@angular/core';
import type { ElChartBand, ElChartStackSpan } from '../core/scale';
import { LABEL_CHAR, LABEL_GAP, LABEL_LINE } from './chart-layout';
import type {
  ElChartAxis,
  ElChartDatum,
  ElChartFormat,
  ElChartValueLabels,
  ResolvedSeries,
  ValueLabelItem,
  ValueLabelPlace,
} from './chart-types';

/** What the value labels read from the chart. */
export interface ChartValueLabelsHost {
  readonly valueLabels: () => ElChartValueLabels;
  readonly valueLabelFormat: () => ElChartFormat | null;
  readonly activeIndex: () => number | undefined;
  readonly series: () => readonly ResolvedSeries[];
  readonly hasBars: () => boolean;
  readonly empty: () => boolean;
  readonly horizontal: () => boolean;
  readonly width: () => number;
  readonly height: () => number;
  /** The rows as drawn, mid-update. */
  readonly rows: () => readonly ElChartDatum[];
  /** The rows with their new values. */
  readonly targetRows: () => readonly ElChartDatum[];
  readonly stacks: () => (ElChartStackSpan | null)[][] | null;
  readonly bands: () => readonly ElChartBand[];
  readonly value: (row: ElChartDatum, key: string) => number | null;
  readonly formatFor: (si: number) => ElChartFormat;
  readonly isExpanded: (si: number) => boolean;
  readonly expandedAxis: (axis: ElChartAxis) => boolean;
  readonly shareText: (i: number, si: number) => string;
  readonly scaleOf: (si: number) => (value: number) => number;
  readonly baseOf: (si: number) => number;
  readonly barSlot: (
    band: ElChartBand,
    si: number,
  ) => { start: number; size: number };
}

/**
 * Value labels of the bars of `el-chart`: their text, the room they need at
 * the ends of the value axis, and where they go. Labels that do not fit or
 * would overlap another are left out.
 */
export class ChartValueLabels {
  constructor(private readonly chart: ChartValueLabelsHost) {}

  /** Value labels of bars, before they are placed. */
  private readonly items = computed<ValueLabelItem[]>(() => {
    const mode = this.chart.valueLabels();
    const series = this.chart.series();
    if (mode === 'none' || !this.chart.hasBars() || this.chart.empty()) {
      return [];
    }
    const inside = mode === 'inside';
    const stacks = this.chart.stacks();
    const custom = this.chart.valueLabelFormat();
    const items: ValueLabelItem[] = [];
    const targets = this.chart.targetRows();
    this.chart.rows().forEach((row, i) => {
      // Stacks of bars get their total past the end, per axis.
      const totals = new Map<
        ElChartAxis,
        { si: number; total: number; up: number; down: number }
      >();
      series.forEach((s, si) => {
        if (s.type !== 'bar') {
          return;
        }
        const drawn = this.chart.value(row, s.key);
        // The text is the new value at once; the label moves with its bar.
        const v = targets[i] ? this.chart.value(targets[i], s.key) : drawn;
        if (v === null || drawn === null) {
          return;
        }
        const span = s.stacked ? stacks?.[i][si] : null;
        if (s.stacked && !span) {
          return;
        }
        if (span && !inside) {
          const sum = totals.get(s.axis) ?? { si, total: 0, up: 0, down: 0 };
          sum.total += v;
          sum.up = Math.max(sum.up, span[1]);
          sum.down = Math.min(sum.down, span[1]);
          totals.set(s.axis, sum);
          return;
        }
        const format = custom ?? this.chart.formatFor(si);
        const share = span ? Math.abs(span[1] - span[0]) : 0;
        const text = this.chart.isExpanded(si)
          ? custom
            ? custom(share)
            : this.chart.shareText(i, si)
          : format(v);
        items.push({
          i,
          si,
          text,
          value: v,
          total: false,
          from: span ? span[0] : null,
          to: span ? span[1] : drawn,
          inside,
        });
      });
      for (const [axis, sum] of totals) {
        // A 100 % stack always totals 100 %, so it gets no total.
        if (this.chart.expandedAxis(axis)) {
          continue;
        }
        const format = custom ?? this.chart.formatFor(sum.si);
        items.push({
          i,
          si: sum.si,
          text: format(sum.total),
          value: sum.total,
          total: true,
          from: 0,
          to: sum.total < 0 ? sum.down : sum.up,
          inside,
        });
      }
    });
    return items;
  });

  /** Pixels kept free at the low and high end of the value axis for outside labels. */
  readonly room = computed<[number, number]>(() => {
    const outside = this.items().filter((item) => !item.inside);
    if (!outside.length) {
      return [0, 0];
    }
    const negative = (item: ValueLabelItem) => item.to < (item.from ?? 0);
    if (!this.chart.horizontal()) {
      const room = LABEL_LINE + LABEL_GAP;
      return [
        outside.some(negative) ? room : 0,
        outside.some((item) => !negative(item)) ? room : 0,
      ];
    }
    const widest = (list: ValueLabelItem[]) =>
      list.reduce(
        (max, item) =>
          Math.max(max, item.text.length * LABEL_CHAR + LABEL_GAP * 2),
        0,
      );
    const cap = this.chart.width() * 0.3;
    return [
      Math.min(cap, widest(outside.filter(negative))),
      Math.min(cap, widest(outside.filter((item) => !negative(item)))),
    ];
  });

  /** Value labels placed by their bars. Labels that do not fit or would overlap another are left out. */
  readonly boxes = computed(() => {
    const items = this.items();
    if (!items.length) {
      return [];
    }
    const horizontal = this.chart.horizontal();
    const bands = this.chart.bands();
    const width = this.chart.width();
    const height = this.chart.height();
    const focus = this.chart.activeIndex();
    const placed: {
      i: number;
      si: number;
      value: number;
      total: boolean;
      text: string;
      percent: number;
      top: number;
      place: ValueLabelPlace;
      dim: boolean;
      box: [number, number, number, number];
    }[] = [];
    for (const item of items) {
      const band = bands[item.i];
      if (!band) {
        continue;
      }
      const slot = this.chart.barSlot(band, item.si);
      const y = this.chart.scaleOf(item.si);
      const across = slot.start + slot.size / 2;
      const from =
        item.from === null ? this.chart.baseOf(item.si) : y(item.from);
      const to = y(item.to);
      const length = Math.abs(to - from);
      const textWidth = item.text.length * LABEL_CHAR + 4;
      // The end of the bar is towards higher values: up on screen, or right.
      const forward = horizontal ? to > from : to < from;
      let x: number;
      let top: number;
      let place: ValueLabelPlace;
      if (item.inside) {
        const fits = horizontal
          ? length >= textWidth + LABEL_GAP * 2 && slot.size >= LABEL_LINE - 2
          : length >= LABEL_LINE + LABEL_GAP && slot.size >= textWidth;
        if (!fits) {
          continue;
        }
        place = 'centre';
        x = horizontal ? (from + to) / 2 : across;
        top = horizontal ? across : (from + to) / 2;
      } else if (horizontal) {
        place = forward ? 'after' : 'before';
        x = to + (forward ? LABEL_GAP : -LABEL_GAP);
        top = across;
      } else {
        place = forward ? 'above' : 'below';
        x = across;
        top = to + (forward ? -LABEL_GAP : LABEL_GAP);
      }
      const left =
        place === 'after'
          ? x
          : place === 'before'
            ? x - textWidth
            : x - textWidth / 2;
      const upper =
        place === 'above'
          ? top - LABEL_LINE
          : place === 'below'
            ? top
            : top - LABEL_LINE / 2;
      if (
        left < -LABEL_GAP ||
        left + textWidth > width + LABEL_GAP ||
        upper < -LABEL_LINE ||
        upper + LABEL_LINE > height + LABEL_LINE
      ) {
        continue;
      }
      const box: [number, number, number, number] = [
        left,
        upper,
        left + textWidth,
        upper + LABEL_LINE,
      ];
      const clash = placed.some(
        (other) =>
          box[0] < other.box[2] &&
          box[2] > other.box[0] &&
          box[1] < other.box[3] &&
          box[3] > other.box[1],
      );
      if (clash) {
        continue;
      }
      placed.push({
        i: item.i,
        si: item.si,
        value: item.value,
        total: item.total,
        text: item.text,
        percent: (x / width) * 100,
        top,
        place,
        dim: focus !== undefined && focus !== item.i,
        box,
      });
    }
    return placed;
  });
}
