// Tweening for el-chart updates: rows and y ranges between two states.
import type { ElChartDatum } from './chart-types';

/** An update in progress: the data it starts from and goes to, and the y ranges drawn when it started. */
export interface ChartTween {
  readonly from: readonly ElChartDatum[];
  readonly to: readonly ElChartDatum[];
  readonly domain: [number, number];
  readonly domain2: [number, number];
}

/**
 * True when an update from `a` to `b` can move the marks: the same rows with
 * the same x values, in the same order. Anything else draws at once.
 */
export function sameRows(a: readonly ElChartDatum[], b: readonly ElChartDatum[], xKey: string): boolean {
  return (
    a !== b &&
    a.length === b.length &&
    a.length > 0 &&
    a.every((row, i) => String(row[xKey] ?? '') === String(b[i][xKey] ?? ''))
  );
}

/**
 * Rows between `from` and `to` at progress `t` (0 to 1). A value that is a
 * number on both sides moves; one that appears or goes away does so at once.
 */
export function tweenRows(
  from: readonly ElChartDatum[],
  to: readonly ElChartDatum[],
  t: number,
  xKey: string,
): ElChartDatum[] {
  return to.map((row, i) => {
    const before = from[i];
    const out: Record<string, unknown> = { ...row };
    for (const key of Object.keys(row)) {
      const a = before?.[key];
      const b = row[key];
      if (key !== xKey && typeof a === 'number' && typeof b === 'number' && Number.isFinite(a) && Number.isFinite(b)) {
        out[key] = a + (b - a) * t;
      }
    }
    return out as ElChartDatum;
  });
}

/** A y range between two others at progress `t`; on a log axis, in powers of ten. */
export function tweenDomain(
  from: [number, number],
  to: [number, number],
  t: number,
  log: boolean,
): [number, number] {
  if (log && from[0] > 0 && from[1] > 0 && to[0] > 0 && to[1] > 0) {
    const mix = (a: number, b: number) => 10 ** (Math.log10(a) + (Math.log10(b) - Math.log10(a)) * t);
    return [mix(from[0], to[0]), mix(from[1], to[1])];
  }
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
}

/** Ease out (cubic): fast at first, settling at the end. */
export function easeOut(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** A duration token such as "700ms" or "0.7s" in milliseconds, or null. */
export function parseDuration(value: string): number | null {
  const text = value.trim();
  const n = parseFloat(text);
  if (!Number.isFinite(n)) {
    return null;
  }
  return text.endsWith('ms') ? n : text.endsWith('s') ? n * 1000 : n;
}
