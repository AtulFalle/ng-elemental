import type { Signal, WritableSignal } from '@angular/core';
import { bandIndexAt, nearestIndex } from '../core/scale';
import type { ElChart } from './chart';
import { chartValue } from './chart-layout';
import type { ChartRows } from './chart-rows';
import type { ChartSelection } from './chart-selection';
import type { ChartSeriesSet } from './chart-series';
import type { ElChartPointEvent } from './chart-types';
import type { ChartValues } from './chart-values';
import type { ChartZoom } from './chart-zoom';

/** The inputs and outputs the pointer uses. */
export type ChartPointerInputs = Pick<
  ElChart,
  'data' | 'xKey' | 'height' | 'drillable' | 'selectable' | 'pointClick' | 'drillDown'
>;

/** State of the chart the pointer reads and sets, and the elements it works on. */
export interface ChartPointerView {
  active: WritableSignal<number | null>;
  announcement: WritableSignal<string>;
  width: Signal<number>;
  host: HTMLElement;
  plot: () => HTMLElement | undefined;
  isRtl: (element: HTMLElement) => boolean;
  checkDirection: () => void;
  describeRow: (i: number) => string;
}

/**
 * Pointer and focus on the plot of `el-chart`: which category is active,
 * clicks and taps on points, focus moving in and out, and what is read out.
 */
export function chartPointer(
  chart: ChartPointerInputs,
  seriesSet: ChartSeriesSet,
  rowSet: ChartRows,
  valueAxes: ChartValues,
  zoomer: ChartZoom,
  selection: ChartSelection,
  view: ChartPointerView,
) {
  const { active, announcement } = view;
  let focused = false;

  /** Makes the category under the pointer active. */
  function point(event: PointerEvent): void {
    const plot = event.currentTarget as HTMLElement;
    const rect = plot.getBoundingClientRect();
    if (rowSet.horizontal()) {
      const index = bandIndexAt(event.clientY - rect.top, rowSet.drawn().length, [0, rect.height]);
      active.set(index < 0 ? null : index);
      return;
    }
    let position = event.clientX - rect.left;
    if (view.isRtl(plot)) {
      position = rect.width - position;
    }
    const index = rowSet.isTime()
      ? nearestIndex(rowSet.centres(), (position / rect.width) * view.width())
      : bandIndexAt(position, rowSet.drawn().length, [0, rect.width]);
    active.set(index < 0 ? null : index);
  }

  function down(event: PointerEvent): void {
    zoomer.onPointerDown(event);
    point(event);
  }

  function move(event: PointerEvent): void {
    if (!zoomer.onPointerMove(event)) {
      point(event);
    }
  }

  function leave(event: PointerEvent): void {
    seriesSet.hovered.set(null);
    // After a tap the tooltip stays until a tap elsewhere.
    if (!focused && event.pointerType !== 'touch') {
      active.set(null);
    }
  }

  /** A tap outside the chart hides the tooltip a tap opened. */
  function tapOutside(event: PointerEvent): void {
    if (!focused && !view.host.contains(event.target as Node)) {
      active.set(null);
      seriesSet.hovered.set(null);
    }
  }

  function focus(): void {
    view.checkDirection();
    focused = true;
    if (active() === null && !rowSet.empty()) {
      active.set(0);
    }
  }

  function blur(): void {
    focused = false;
    active.set(null);
    announcement.set('');
  }

  function announce(i: number): void {
    announcement.set(view.describeRow(i));
  }

  /** First drawn series with a value in row `i`, or 0. */
  function firstSeriesAt(i: number): number {
    const row = rowSet.drawn()[i];
    const found = seriesSet.drawn().findIndex((s) => row && chartValue(row, s.key) !== null);
    return Math.max(0, found);
  }

  /** Emits `pointClick` for point `i` of series `si`, and `drillDown` too when `drill` is set on a drillable chart. */
  function emitPoint(i: number, si: number, drill = false): void {
    const row = rowSet.target()[i];
    const s = seriesSet.drawn()[si];
    if (!row || !s) {
      return;
    }
    const event: ElChartPointEvent = {
      key: s.key,
      index: i + rowSet.view()[0],
      x: row[chart.xKey()] as ElChartPointEvent['x'],
      value: chartValue(row, s.key),
    };
    chart.pointClick.emit(event);
    if (drill && chart.drillable()) {
      chart.drillDown.emit(event);
    }
  }

  /** The series closest to the pointer's height in row `i`, or -1. */
  function nearestSeries(event: MouseEvent, i: number): number {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const y = ((event.clientY - rect.top) / rect.height) * chart.height();
    let best = Infinity;
    let si = -1;
    seriesSet.drawn().forEach((_, index) => {
      const v = valueAxes.topValue(i, index);
      if (v === null) {
        return;
      }
      const distance = Math.abs(valueAxes.scaleOf(index)(v) - y);
      if (distance < best) {
        best = distance;
        si = index;
      }
    });
    return si;
  }

  /** A click or tap: the point of the series under the pointer, or the closest one in that row. */
  function click(event: MouseEvent): void {
    if (zoomer.takeDragged()) {
      return;
    }
    const i = active();
    if (i === null) {
      return;
    }
    const target = (event.target as Element | null)?.closest?.('[data-series]');
    const key = target?.getAttribute('data-series');
    let si = key ? seriesSet.drawn().findIndex((s) => s.key === key) : -1;
    if (si < 0) {
      si = nearestSeries(event, i);
    }
    const chosen = si < 0 ? firstSeriesAt(i) : si;
    const modified = event.shiftKey || event.ctrlKey || event.metaKey;
    // On a drillable chart a plain click opens the category; a click with a modifier still selects.
    const drill = chart.drillable() && !modified;
    if (chart.selectable() !== 'none' && !drill) {
      selection.select(
        i,
        chosen,
        event.shiftKey ? 'range' : event.ctrlKey || event.metaKey ? 'toggle' : 'replace',
      );
    }
    emitPoint(i, chosen, drill);
  }

  /** Moves focus to the plot, on row `index` of `data`, and announces it unless `say` is false. */
  function focusRow(index: number, say: boolean): void {
    const plot = view.plot();
    if (!plot) {
      return;
    }
    plot.focus();
    const count = rowSet.drawn().length;
    if (!count) {
      return;
    }
    const i = Math.min(count - 1, Math.max(0, index - rowSet.view()[0]));
    active.set(i);
    if (say) {
      announce(i);
    } else {
      announcement.set('');
    }
  }

  return {
    down,
    move,
    leave,
    tapOutside,
    focus,
    blur,
    click,
    announce,
    firstSeriesAt,
    emitPoint,
    focusRow,
  };
}

export type ChartPointer = ReturnType<typeof chartPointer>;
