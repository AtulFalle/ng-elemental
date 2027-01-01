import { computed, type ModelSignal, type WritableSignal } from '@angular/core';
import {
  indexRange,
  panIndexes,
  zoomIndexes,
  type ElChartRange,
} from '../core/scale';

/** What zooming and panning read from and write to the chart. */
export interface ChartZoomHost {
  readonly zoom: () => boolean;
  readonly horizontal: () => boolean;
  /** How many rows `data` has, on screen or not. */
  readonly dataLength: () => number;
  /** First and last row on screen. */
  readonly view: () => [number, number];
  readonly zoomed: () => boolean;
  readonly range: ModelSignal<ElChartRange | null>;
  readonly allTimes: () => number[] | null;
  /** The row under the crosshair, on screen. */
  readonly active: WritableSignal<number | null>;
  /** Categories on screen. */
  readonly categories: () => readonly string[];
  readonly isRtl: (element: HTMLElement) => boolean;
  readonly announce: (text: string) => void;
}

/**
 * Zoom and pan of `el-chart`: the buttons and keys, Ctrl / ⌘ and the wheel,
 * dragging to pan, pinching to zoom and double-click to reset.
 */
export class ChartZoom {
  constructor(private readonly chart: ChartZoomHost) {}

  /** Pointers down on the plot, for dragging to pan and pinching to zoom. */
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private drag: {
    x: number;
    view: [number, number];
    moved: boolean;
    distance: number;
    anchor: number;
  } | null = null;
  /** Set after a drag, so the click that ends it does not pick a point. */
  private dragged = false;

  /** True when the view can get narrower. */
  readonly canZoomIn = computed(() => {
    const [a, b] = this.chart.view();
    return b - a > 1;
  });

  /** Shows rows `start` to `end`, writing them back to `range`. */
  setView([start, end]: readonly [number, number]): void {
    const [a, b] = this.chart.view();
    if (start === a && end === b) {
      return;
    }
    const count = this.chart.dataLength();
    this.chart.range.set(indexRange(start, end, count, this.chart.allTimes()));
    const active = this.chart.active();
    if (active !== null) {
      // Keep the same row active when it is still on screen.
      const row = a + active;
      this.chart.active.set(Math.min(end - start, Math.max(0, row - start)));
    }
    this.announceView();
  }

  /** Moves the view `rows` rows along, keeping its size. */
  pan(rows: number): void {
    this.setView(panIndexes(this.chart.view(), this.chart.dataLength(), rows));
  }

  /** Zooms by `factor` (below 1 zooms in) around a point `anchor` of the way across the plot. */
  zoomBy(factor: number, anchor?: number): void {
    const count = this.chart.dataLength();
    if (count < 3) {
      return;
    }
    const [a, b] = this.chart.view();
    const active = this.chart.active();
    const at = anchor ?? (active === null || b === a ? 0.5 : active / (b - a));
    this.setView(zoomIndexes([a, b], count, factor, at));
  }

  /** Shows every row again. */
  reset(): void {
    if (this.chart.zoomed()) {
      this.chart.range.set(null);
      this.announceView();
    }
  }

  private announceView(): void {
    const [a, b] = this.chart.view();
    const count = this.chart.dataLength();
    const names = this.chart.categories();
    this.chart.announce(
      this.chart.zoomed()
        ? `Showing ${names[0]} to ${names[names.length - 1]}, ${b - a + 1} of ${count}`
        : `Showing all ${count}`,
    );
  }

  /** True once after a drag ends, so the click that ends it does not pick a point. */
  takeDragged(): boolean {
    const dragged = this.dragged;
    this.dragged = false;
    return dragged;
  }

  /** Position of the pointer across the plot, from 0 at the start to 1 at the end. */
  private fraction(event: { clientX: number }, plot: HTMLElement): number {
    const rect = plot.getBoundingClientRect();
    const across = (event.clientX - rect.left) / (rect.width || 1);
    const at = this.chart.isRtl(plot) ? 1 - across : across;
    return Math.min(1, Math.max(0, at));
  }

  onPointerDown(event: PointerEvent): void {
    this.dragged = false;
    if (
      this.chart.zoom() &&
      !this.chart.horizontal() &&
      (event.pointerType !== 'mouse' || event.button === 0)
    ) {
      const plot = event.currentTarget as HTMLElement;
      this.pointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
      try {
        // Keeps a drag's moves coming after the pointer leaves the plot.
        plot.setPointerCapture?.(event.pointerId);
      } catch {
        // The pointer is already gone; moves over the plot still arrive.
      }
      this.startDrag(plot);
    }
  }

  private startDrag(plot: HTMLElement): void {
    const points = [...this.pointers.values()];
    const x = points.reduce((sum, p) => sum + p.x, 0) / (points.length || 1);
    this.drag = {
      x,
      view: this.chart.view(),
      moved: false,
      distance:
        points.length > 1
          ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y)
          : 0,
      anchor: this.fraction({ clientX: x }, plot),
    };
  }

  /** Pans or pinches while a drag is on. Returns true when it used the move. */
  onPointerMove(event: PointerEvent): boolean {
    const drag = this.drag;
    if (!drag || !this.pointers.has(event.pointerId)) {
      return false;
    }
    const plot = event.currentTarget as HTMLElement;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = [...this.pointers.values()];
    const count = this.chart.dataLength();
    if (points.length > 1 && drag.distance > 0) {
      // Pinch: the window shrinks as the fingers move apart.
      const distance = Math.hypot(
        points[0].x - points[1].x,
        points[0].y - points[1].y,
      );
      drag.moved = true;
      this.setView(
        zoomIndexes(
          drag.view,
          count,
          drag.distance / Math.max(1, distance),
          drag.anchor,
        ),
      );
      return true;
    }
    const dx = event.clientX - drag.x;
    if (drag.moved || Math.abs(dx) > 4) {
      drag.moved = true;
      const [a, b] = drag.view;
      const step = plot.getBoundingClientRect().width / Math.max(1, b - a + 1);
      const rows = (this.chart.isRtl(plot) ? dx : -dx) / step;
      this.setView(panIndexes(drag.view, count, rows));
      return true;
    }
    return false;
  }

  onPointerUp(event: PointerEvent): void {
    if (!this.pointers.delete(event.pointerId)) {
      return;
    }
    if (this.drag?.moved) {
      this.dragged = true;
    }
    if (this.pointers.size) {
      // One finger of a pinch lifted: the other carries on as a drag.
      this.startDrag(event.currentTarget as HTMLElement);
      if (this.drag) {
        this.drag.moved = true;
      }
    } else {
      this.drag = null;
    }
  }

  onWheel(event: WheelEvent): void {
    // A plain wheel scrolls the page; with Ctrl or ⌘, or a trackpad pinch, it zooms.
    if (
      !this.chart.zoom() ||
      this.chart.horizontal() ||
      !(event.ctrlKey || event.metaKey) ||
      !event.deltaY
    ) {
      return;
    }
    event.preventDefault();
    const plot = event.currentTarget as HTMLElement;
    this.zoomBy(event.deltaY < 0 ? 0.8 : 1.25, this.fraction(event, plot));
  }

  onDoubleClick(): void {
    if (this.chart.zoom()) {
      this.reset();
    }
  }
}
