import type { WritableSignal } from '@angular/core';
import { tickLabelStep } from '../core/scale';

/**
 * What `el-chart` measures on screen: the layout direction, the plot width
 * and how many x labels fit without overlapping.
 */
export function chartMeasure(
  host: HTMLElement,
  plot: () => HTMLElement | undefined,
  xAxis: () => HTMLElement | undefined,
  width: WritableSignal<number>,
  xLabelStep: WritableSignal<number>,
  rtl: WritableSignal<boolean>,
) {
  function isRtl(element: HTMLElement): boolean {
    return getComputedStyle(element).direction === 'rtl';
  }

  /** Reads the layout direction again, so the axis names follow a change of `dir`. */
  function checkDirection(): void {
    const next = isRtl(host);
    if (next !== rtl()) {
      rtl.set(next);
    }
  }

  /** Shows every n-th x label, so they do not overlap on narrow screens. */
  function measureLabels(): void {
    const axis = xAxis();
    if (!axis) {
      return;
    }
    let widest = 0;
    for (const label of Array.from(axis.children) as HTMLElement[]) {
      widest = Math.max(widest, label.offsetWidth);
    }
    const step = tickLabelStep(axis.children.length, axis.clientWidth, widest);
    if (step !== xLabelStep()) {
      xLabelStep.set(step);
    }
  }

  /** The plot was resized: read its width, the direction and the label room again. */
  function measure(): void {
    const element = plot();
    if (!element) {
      return;
    }
    checkDirection();
    const next = element.clientWidth;
    if (next > 0 && next !== width()) {
      width.set(next);
    }
    measureLabels();
  }

  return { isRtl, checkDirection, measureLabels, measure };
}

export type ChartMeasure = ReturnType<typeof chartMeasure>;
