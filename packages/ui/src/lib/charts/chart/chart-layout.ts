// Layout constants and small input helpers of el-chart.
import { booleanAttribute, numberAttribute } from '@angular/core';
import { toTime, type ElChartRange } from '../core/scale';
import type { ElChartDatum, ElChartStacked } from './chart-types';

/** Reads a number input that may be left empty: null, undefined and '' become undefined. */
export function optionalNumber(value: unknown): number | undefined {
  return value === null || value === undefined || value === ''
    ? undefined
    : numberAttribute(value);
}

/** Reads the `stacked` input: `expand` stays, anything else is a boolean attribute. */
export function stackedAttribute(value: unknown): ElChartStacked {
  return value === 'expand' ? 'expand' : booleanAttribute(value);
}

/** Width used on the server and before the plot is measured. */
export const DEFAULT_WIDTH = 600;
/** Widest bar, so a chart with few categories does not get slabs. */
export const MAX_BAR = 24;
/** Room beside a category that a tooltip needs, in pixels. */
export const TOOLTIP_ROOM = 176;
/** Surface gap between bars of one category. */
export const BAR_GAP = 2;
/** Room per time tick label, in pixels. */
export const TIME_TICK_ROOM = 96;
/** Half the width of a time label: closer than this to an end, it lines up with the end. */
export const EDGE_ROOM = 40;
/** Room per value tick on the axis of horizontal bars, in pixels. */
export const VALUE_TICK_ROOM = 80;
/** Estimated width of one character of a value label, generous for any font. */
export const LABEL_CHAR = 7;
/** Height of a value label. */
export const LABEL_LINE = 16;
/** Space between a bar's end and its outside label. */
export const LABEL_GAP = 4;
/** Height of a reference label or tag. */
export const REFERENCE_LINE = 18;

/** The number in `row[key]`, or null when it is missing or not a finite number. */
export function chartValue(row: ElChartDatum, key: string): number | null {
  const v = row[key];
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** Whether two ranges are the same, dates by their time. */
export function sameRange(
  a: ElChartRange | null | undefined,
  b: ElChartRange | null | undefined,
): boolean {
  if (!a || !b) {
    return (a ?? null) === (b ?? null);
  }
  return toTime(a.from) === toTime(b.from) && toTime(a.to) === toTime(b.to);
}
