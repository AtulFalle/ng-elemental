import { computed } from '@angular/core';
import type { ChartReferences } from './chart-references';
import type {
  ElChartReferenceAxis,
  ElChartReferenceValueEvent,
  ReferenceHandle,
} from './chart-types';

/** What the handles of draggable lines read from the chart. */
export interface ChartReferenceHandlesHost {
  readonly references: ChartReferences;
  readonly width: () => number;
  readonly height: () => number;
  readonly log: () => boolean;
  readonly rtl: () => boolean;
  readonly plot: () => HTMLElement | undefined;
  readonly valueText: (value: unknown, axis: ElChartReferenceAxis) => string;
  readonly emit: (event: ElChartReferenceValueEvent) => void;
}

/**
 * The handles of draggable reference lines on `el-chart`: sliders over the
 * drawing, moved with the arrow keys, Page Up / Down, Home / End or a drag.
 */
export class ChartReferenceHandles {
  constructor(private readonly chart: ChartReferenceHandlesHost) {}

  private drag: { id: number; pointer: number } | null = null;

  /** Handles of the draggable lines that are on the plot. */
  readonly list = computed<ReferenceHandle[]>(() => {
    const references = this.chart.references;
    const placed = new Map(references.placed().map((p) => [p.id, p]));
    const width = this.chart.width();
    const height = this.chart.height();
    return references.refs().flatMap((ref, id) => {
      const at = placed.get(id);
      if (
        ref.kind !== 'line' ||
        !ref.draggable ||
        ref.axis === 'x' ||
        !at ||
        this.chart.log()
      ) {
        return [];
      }
      const axis = ref.axis === 'y2' ? 'y2' : 'y';
      const domain = references.scaleFor(axis)?.domain;
      if (!domain || typeof ref.value !== 'number') {
        return [];
      }
      const min = ref.min ?? domain[0];
      const max = ref.max ?? domain[1];
      return [
        {
          id,
          label: ref.label,
          direction: at.direction,
          percent: (at.at / (at.direction === 'across' ? height : width)) * 100,
          value: ref.value,
          min: Math.min(min, max),
          max: Math.max(min, max),
          text: this.chart.valueText(ref.value, axis),
        },
      ];
    });
  });

  /** Sets a draggable line to `value`, kept between its min and max and on its step, and emits it. */
  private move(id: number, value: number): void {
    const ref = this.chart.references.refs()[id];
    const handle = this.list().find((h) => h.id === id);
    if (!ref || ref.kind !== 'line' || !handle) {
      return;
    }
    const step = ref.step && ref.step > 0 ? ref.step : 1;
    const decimals = (String(step).split('.')[1] ?? '').length;
    const snapped = Number(
      (Math.round((value - handle.min) / step) * step + handle.min).toFixed(
        decimals,
      ),
    );
    const next = Math.min(handle.max, Math.max(handle.min, snapped));
    if (next === ref.value) {
      return;
    }
    this.chart.references.setValue(id, next);
    this.chart.emit({
      index: id,
      reference: { ...ref, value: next },
      value: next,
    });
  }

  onKeydown(event: KeyboardEvent, id: number): void {
    const handle = this.list().find((h) => h.id === id);
    const ref = this.chart.references.refs()[id];
    if (!handle || !ref || ref.kind !== 'line') {
      return;
    }
    const step = ref.step && ref.step > 0 ? ref.step : 1;
    const big = step * 10;
    const rtl = this.chart.rtl();
    let next: number | null = null;
    switch (event.key) {
      case 'ArrowUp':
        next = handle.value + (event.shiftKey ? big : step);
        break;
      case 'ArrowDown':
        next = handle.value - (event.shiftKey ? big : step);
        break;
      case 'ArrowRight':
      case 'ArrowLeft': {
        const up = (event.key === 'ArrowRight') !== rtl;
        next = handle.value + (up ? 1 : -1) * (event.shiftKey ? big : step);
        break;
      }
      case 'PageUp':
        next = handle.value + big;
        break;
      case 'PageDown':
        next = handle.value - big;
        break;
      case 'Home':
        next = handle.min;
        break;
      case 'End':
        next = handle.max;
        break;
      default:
        // Keys the slider does not use still go nowhere else: the plot's own keys stay with the plot.
        event.stopPropagation();
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.move(id, next);
  }

  onPointerDown(event: PointerEvent, id: number): void {
    event.preventDefault();
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    target.focus();
    try {
      target.setPointerCapture?.(event.pointerId);
    } catch {
      // A pointer the browser does not track (a synthetic event) cannot be captured.
    }
    this.drag = { id, pointer: event.pointerId };
  }

  onPointerMove(event: PointerEvent): void {
    event.stopPropagation();
    const drag = this.drag;
    const plot = this.chart.plot();
    const handle = drag && this.list().find((h) => h.id === drag.id);
    const ref = drag && this.chart.references.refs()[drag.id];
    if (
      !drag ||
      drag.pointer !== event.pointerId ||
      !plot ||
      !handle ||
      !ref ||
      ref.kind !== 'line'
    ) {
      return;
    }
    const scale = this.chart.references.scaleFor(
      ref.axis === 'y2' ? 'y2' : 'y',
    );
    if (!scale) {
      return;
    }
    const rect = plot.getBoundingClientRect();
    const across = handle.direction === 'across';
    const pixel = across
      ? ((event.clientY - rect.top) / rect.height) * this.chart.height()
      : ((this.chart.rtl()
          ? rect.right - event.clientX
          : event.clientX - rect.left) /
          rect.width) *
        this.chart.width();
    const [lo, hi] = scale.domain;
    const a = scale.scale(lo);
    const b = scale.scale(hi);
    if (a === b) {
      return;
    }
    this.move(drag.id, lo + ((pixel - a) / (b - a)) * (hi - lo));
  }

  onPointerUp(event: PointerEvent): void {
    event.stopPropagation();
    if (this.drag?.pointer === event.pointerId) {
      this.drag = null;
    }
  }
}
