import { computed, signal, untracked } from '@angular/core';
import type { ElChartBand, ElChartStackSpan } from '../core/scale';
import { LABEL_CHAR, LABEL_GAP, REFERENCE_LINE } from './chart-layout';
import type { ChartReferenceHandles } from './chart-reference-handles';
import type { ChartReferences } from './chart-references';
import type { ReferenceLabel, ResolvedSeries } from './chart-types';

type Box = [number, number, number, number];

/** What the reference labels read from the chart. */
export interface ChartReferenceLabelsHost {
  readonly references: ChartReferences;
  readonly handles: ChartReferenceHandles;
  readonly width: () => number;
  readonly height: () => number;
  readonly empty: () => boolean;
  readonly horizontal: () => boolean;
  readonly bands: () => readonly ElChartBand[];
  readonly rowCount: () => number;
  readonly series: () => readonly ResolvedSeries[];
  readonly stacks: () => (ElChartStackSpan | null)[][] | null;
  readonly scaleOf: (si: number) => (value: number) => number;
  readonly baseOf: (si: number) => number;
  readonly topValue: (i: number, si: number) => number | null;
  readonly barSlot: (
    band: ElChartBand,
    si: number,
  ) => { start: number; size: number };
}

/**
 * Labels of the references on `el-chart`, kept inside the plot and clear of
 * each other and of the data.
 */
export class ChartReferenceLabels {
  constructor(private readonly chart: ChartReferenceLabelsHost) {}

  /** Measured width of each reference label in pixels, by reference index. */
  private readonly widths = signal<Readonly<Record<number, number>>>({});

  /**
   * Boxes the drawn data covers, in plot pixels: bars, and points along each
   * line or area top. Reference labels avoid them so they never hide data.
   */
  private readonly dataBoxes = computed<Box[]>(() => {
    const chart = this.chart;
    if (!chart.references.refs().length || chart.empty()) {
      return [];
    }
    const horizontal = chart.horizontal();
    const bands = chart.bands();
    const count = chart.rowCount();
    const boxes: Box[] = [];
    const dot = (x: number, y: number) =>
      boxes.push([x - 3, y - 3, x + 3, y + 3]);
    chart.series().forEach((s, si) => {
      const y = chart.scaleOf(si);
      const base = chart.baseOf(si);
      let previous: { x: number; y: number } | null = null;
      for (let i = 0; i < count; i++) {
        const v = chart.topValue(i, si);
        if (v === null) {
          previous = null;
          continue;
        }
        if (s.type === 'bar') {
          const { start, size } = chart.barSlot(bands[i], si);
          const span = s.stacked ? chart.stacks()?.[i]?.[si] : null;
          const a = span ? y(span[0]) : base;
          const b = y(v);
          const lo = Math.min(a, b);
          const hi = Math.max(a, b);
          boxes.push(
            horizontal
              ? [lo, start, hi, start + size]
              : [start, lo, start + size, hi],
          );
          continue;
        }
        const point = { x: bands[i].centre, y: y(v) };
        if (previous) {
          // Points along the segment, so a label never sits across the line.
          const steps = Math.max(
            1,
            Math.ceil(Math.abs(point.x - previous.x) / 8),
          );
          for (let k = 1; k < steps; k++) {
            const t = k / steps;
            dot(
              previous.x + (point.x - previous.x) * t,
              previous.y + (point.y - previous.y) * t,
            );
          }
        }
        dot(point.x, point.y);
        previous = point;
      }
    });
    return boxes;
  });

  /**
   * Labels of the references, kept inside the plot: at the end of a line
   * across, at the top beside a line down, on a tag for an event. A label
   * that would cover another moves to the other side of its line, or down.
   */
  readonly labels = computed<ReferenceLabel[]>(() => {
    const width = this.chart.width();
    const height = this.chart.height();
    const refs = this.chart.references.refs();
    const measured = this.widths();
    const labels: ReferenceLabel[] = [];
    const boxes: Box[] = [];
    const overlaps = (box: Box, others: Box[]) =>
      others.some(
        (o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1],
      );
    const data = this.dataBoxes();
    const clashes = (box: Box) => overlaps(box, boxes);
    const coversData = (box: Box) => overlaps(box, data);
    const clampTop = (top: number) =>
      Math.min(Math.max(0, top), height - REFERENCE_LINE);
    // Event tags are placed first, then lines, then bands, which have the most room.
    const rank = { marker: 0, line: 1, band: 2 } as const;
    const order = [...this.chart.references.placed()].sort(
      (a, b) => rank[a.kind] - rank[b.kind],
    );
    // A draggable line carries its label on its handle.
    const handled = new Set(this.chart.handles.list().map((h) => h.id));
    for (const ref of order) {
      const text = refs[ref.id]?.label ?? '';
      if (!text || handled.has(ref.id)) {
        continue;
      }
      const tag = ref.kind === 'marker';
      // The rendered width once measured; an estimate generous for any font before that.
      const textWidth =
        measured[ref.id] ?? text.length * LABEL_CHAR + (tag ? 16 : 8);
      const fit = (left: number) =>
        Math.min(Math.max(0, left), Math.max(0, width - textWidth));
      const tries: { left: number; top: number }[] = [];
      if (ref.direction === 'across') {
        // At the end of the line first, then at its start.
        for (const left of [
          fit(width - textWidth - LABEL_GAP),
          fit(LABEL_GAP),
        ]) {
          if (ref.kind === 'band' && ref.end - ref.at >= REFERENCE_LINE) {
            tries.push({ left, top: (ref.at + ref.end - REFERENCE_LINE) / 2 });
          }
          if (tag) {
            tries.push({ left, top: clampTop(ref.at - REFERENCE_LINE / 2) });
          }
          tries.push(
            { left, top: ref.at - REFERENCE_LINE - 2 },
            { left, top: ref.end + 2 },
          );
        }
      } else {
        const tops: number[] = [];
        for (
          let top = 0;
          top + REFERENCE_LINE <= height;
          top += REFERENCE_LINE + 4
        ) {
          tops.push(top);
        }
        let lefts: number[];
        if (tag) {
          lefts = [fit(ref.at - textWidth / 2)];
        } else if (ref.kind === 'band' && ref.end - ref.at >= textWidth) {
          lefts = [fit((ref.at + ref.end - textWidth) / 2)];
        } else {
          const after = ref.end + LABEL_GAP;
          const before = ref.at - LABEL_GAP - textWidth;
          lefts =
            after + textWidth <= width
              ? [after, fit(before)]
              : [fit(before), fit(after)];
        }
        for (const top of tops) {
          for (const left of lefts) {
            tries.push({ left, top });
          }
        }
      }
      const inside = tries.filter(
        (t) => t.top >= 0 && t.top + REFERENCE_LINE <= height,
      );
      const boxOf = (t: { left: number; top: number }): Box => [
        t.left,
        t.top,
        t.left + textWidth,
        t.top + REFERENCE_LINE,
      ];
      // Clear of other labels and of the data; else clear of labels; else the first place.
      const chosen = inside.find(
        (t) => !clashes(boxOf(t)) && !coversData(boxOf(t)),
      ) ??
        inside.find((t) => !clashes(boxOf(t))) ??
        inside[0] ?? { left: tries[0].left, top: clampTop(tries[0].top) };
      boxes.push([
        chosen.left,
        chosen.top,
        chosen.left + textWidth,
        chosen.top + REFERENCE_LINE,
      ]);
      labels.push({
        id: ref.id,
        text,
        color: ref.color,
        tag,
        left: (chosen.left / width) * 100,
        top: chosen.top,
      });
    }
    // In reference order, so the labels read in the same order as the table.
    return labels.sort((a, b) => a.id - b.id);
  });

  /** Reads the rendered widths of `labels` in `plot`, so they are placed again with them. */
  measure(
    plot: HTMLElement | undefined,
    labels: readonly ReferenceLabel[],
  ): void {
    if (!plot || !labels.length) {
      return;
    }
    const elements = plot.querySelectorAll<HTMLElement>(
      '.el-chart__reference-label',
    );
    const known = untracked(this.widths);
    const next: Record<number, number> = { ...known };
    let changed = false;
    labels.forEach((label, i) => {
      const width = elements[i]?.offsetWidth ?? 0;
      if (width > 0 && Math.abs((known[label.id] ?? 0) - width) > 1) {
        next[label.id] = width;
        changed = true;
      }
    });
    if (changed) {
      this.widths.set(next);
    }
  }
}
