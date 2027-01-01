import type { WritableSignal } from '@angular/core';
import type { ChartSelection } from './chart-selection';
import type { ElChartSelectable } from './chart-types';
import type { ChartZoom } from './chart-zoom';

/** What the plot's keys read from and do on the chart. */
export interface ChartKeysHost {
  readonly rowCount: () => number;
  readonly seriesCount: () => number;
  readonly horizontal: () => boolean;
  readonly zoom: () => boolean;
  readonly selectable: () => ElChartSelectable;
  /** The row under the crosshair, on screen. */
  readonly active: WritableSignal<number | null>;
  /** The series picked with the keys, by index. */
  readonly activeSeries: WritableSignal<number | null>;
  readonly zoomer: ChartZoom;
  readonly selection: ChartSelection;
  readonly isRtl: (element: HTMLElement) => boolean;
  readonly firstSeriesAt: (i: number) => number;
  readonly emitPoint: (i: number, si: number, drill?: boolean) => void;
  /** Announces row `i`. */
  readonly announce: (i: number) => void;
  readonly say: (text: string) => void;
}

/**
 * The keys of the plot of `el-chart`: arrows move between rows and series,
 * Home and End go to the ends, + and - zoom, Space selects or clicks,
 * Enter clicks and drills down, Escape clears.
 */
export class ChartKeys {
  constructor(private readonly chart: ChartKeysHost) {}

  onKeydown(event: KeyboardEvent): void {
    const count = this.chart.rowCount();
    if (!count) {
      return;
    }
    const current = this.chart.active() ?? 0;
    const forward = this.chart.isRtl(event.currentTarget as HTMLElement)
      ? -1
      : 1;
    const horizontal = this.chart.horizontal();
    let next = current;
    let seriesStep = 0;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowLeft': {
        const step = event.key === 'ArrowRight' ? forward : -forward;
        if (horizontal) {
          seriesStep = event.key === 'ArrowRight' ? 1 : -1;
        } else {
          next = current + step;
        }
        break;
      }
      case 'ArrowDown':
      case 'ArrowUp': {
        const step = event.key === 'ArrowDown' ? 1 : -1;
        if (horizontal) {
          next = current + step;
        } else {
          seriesStep = step;
        }
        break;
      }
      case '+':
      case '=':
      case '-':
      case '_':
        if (!this.chart.zoom() || horizontal) {
          return;
        }
        event.preventDefault();
        this.chart.zoomer.zoomBy(
          event.key === '+' || event.key === '=' ? 0.5 : 2,
        );
        return;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = count - 1;
        break;
      case ' ':
        if (this.chart.selectable() !== 'none') {
          event.preventDefault();
          this.chart.active.set(current);
          this.chart.selection.select(
            current,
            this.chart.activeSeries() ?? this.chart.firstSeriesAt(current),
            event.shiftKey
              ? 'range'
              : this.chart.selectable() === 'multiple'
                ? 'toggle'
                : 'replace',
          );
          return;
        }
        event.preventDefault();
        this.chart.emitPoint(
          current,
          this.chart.activeSeries() ?? this.chart.firstSeriesAt(current),
        );
        return;
      case 'Enter':
        event.preventDefault();
        this.chart.emitPoint(
          current,
          this.chart.activeSeries() ?? this.chart.firstSeriesAt(current),
          true,
        );
        return;
      case 'Escape':
        if (
          this.chart.active() === null &&
          this.chart.activeSeries() === null
        ) {
          return;
        }
        event.preventDefault();
        this.chart.active.set(null);
        this.chart.activeSeries.set(null);
        this.chart.say('');
        return;
      default:
        return;
    }
    event.preventDefault();
    if (seriesStep) {
      const total = this.chart.seriesCount();
      if (!total) {
        return;
      }
      const at = this.chart.activeSeries();
      const target =
        at === null ? (seriesStep > 0 ? 0 : total - 1) : at + seriesStep;
      this.chart.activeSeries.set(Math.min(total - 1, Math.max(0, target)));
    }
    if (this.chart.zoom() && !horizontal && (next < 0 || next > count - 1)) {
      // Past the edge of a zoomed view: pan one row and stay at the edge.
      this.chart.zoomer.pan(next < 0 ? -1 : 1);
      next = next < 0 ? 0 : count - 1;
    }
    next = Math.min(count - 1, Math.max(0, next));
    this.chart.active.set(next);
    this.chart.announce(next);
  }
}
