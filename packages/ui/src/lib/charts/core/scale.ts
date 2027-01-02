// Scales, ticks and colours shared by the chart components. Plain functions,
// no DOM, so they run on the server and in unit tests.

/** One band of a band scale: where it starts, how wide it is, its middle. */
export interface ElChartBand {
  readonly start: number;
  readonly width: number;
  readonly centre: number;
}

/** Number of categorical colour tokens in the theme (`--el-color-chart-1` to `-8`). */
export const EL_CHART_COLOR_COUNT = 8;

/**
 * Colour for the series at `index` (0-based): `var(--el-color-chart-1)` and up.
 * The order is part of the colour-blind safety: keep series in a fixed order
 * so a series keeps its colour when others are hidden. Past eight series the
 * colours repeat; fold small series into "Other" instead.
 */
export function chartColor(index: number): string {
  const slot =
    (((index % EL_CHART_COLOR_COUNT) + EL_CHART_COLOR_COUNT) %
      EL_CHART_COLOR_COUNT) +
    1;
  return `var(--el-color-chart-${slot})`;
}

/**
 * A round step (1, 2 or 5 times a power of ten) that splits `span` into
 * about `count` parts.
 */
export function niceStep(span: number, count: number): number {
  const raw = Math.abs(span) / Math.max(1, Math.round(count));
  if (!Number.isFinite(raw) || raw === 0) {
    return 1;
  }
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / magnitude;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  return nice * magnitude;
}

function decimalsOf(step: number): number {
  return Math.max(0, -Math.floor(Math.log10(step)));
}

function round(value: number, decimals: number): number {
  // toFixed drops float noise such as 0.30000000000000004; `+ 0` turns -0 into 0.
  return Number(value.toFixed(decimals)) + 0;
}

/**
 * Widens `[min, max]` to whole steps, so the axis starts and ends on a tick.
 * An empty span (all values equal) is widened so there is something to draw.
 */
export function niceDomain(
  min: number,
  max: number,
  count = 5,
): [number, number] {
  let lo = Math.min(min, max);
  let hi = Math.max(min, max);
  if (lo === hi) {
    if (lo === 0) {
      hi = 1;
    } else if (lo > 0) {
      lo = 0;
    } else {
      hi = 0;
    }
  }
  const step = niceStep(hi - lo, count);
  const decimals = decimalsOf(step);
  return [
    round(Math.floor(round(lo / step, 9)) * step, decimals),
    round(Math.ceil(round(hi / step, 9)) * step, decimals),
  ];
}

/** Round tick values covering `[min, max]`, about `count` steps apart. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  const [lo, hi] = niceDomain(min, max, count);
  const step = niceStep(hi - lo, count);
  const decimals = decimalsOf(step);
  const ticks: number[] = [];
  const steps = Math.round((hi - lo) / step);
  for (let i = 0; i <= steps; i++) {
    ticks.push(round(lo + i * step, decimals));
  }
  return ticks;
}

/**
 * Maps a value from `domain` to `range` in a straight line. A zero-width
 * domain maps everything to the start of the range.
 */
export function linearScale(
  domain: readonly [number, number],
  range: readonly [number, number],
): (value: number) => number {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0;
  if (span === 0) {
    return () => r0;
  }
  return (value) => r0 + ((value - d0) / span) * (r1 - r0);
}

/**
 * Splits `[start, end]` into `count` equal bands. `paddingInner` is the gap
 * between bands and `paddingOuter` the space before the first and after the
 * last, both as a share of one step (0 to 1).
 */
export function bandScale(
  count: number,
  range: readonly [number, number],
  paddingInner = 0.2,
  paddingOuter = 0.1,
): ElChartBand[] {
  if (count <= 0) {
    return [];
  }
  const [start, end] = range;
  const inner = Math.min(Math.max(paddingInner, 0), 1);
  const outer = Math.max(paddingOuter, 0);
  const step = (end - start) / (count - inner + outer * 2);
  const width = step * (1 - inner);
  return Array.from({ length: count }, (_, i) => {
    const bandStart = start + step * outer + step * i;
    return { start: bandStart, width, centre: bandStart + width / 2 };
  });
}

/**
 * Logarithmic scale (base 10) from `domain` to `range`. The domain must be
 * above zero; values at or below zero map to the start of the range.
 */
export function logScale(
  domain: readonly [number, number],
  range: readonly [number, number],
): (value: number) => number {
  const d0 = Math.log10(Math.max(domain[0], Number.MIN_VALUE));
  const d1 = Math.log10(Math.max(domain[1], Number.MIN_VALUE));
  const [r0, r1] = range;
  const span = d1 - d0 || 1;
  return (value) =>
    value <= 0 ? r0 : r0 + ((Math.log10(value) - d0) / span) * (r1 - r0);
}

/** Powers of ten around `[min, max]`, for a log axis. Both must be above zero. */
export function logDomain(min: number, max: number): [number, number] {
  const lo = Math.max(min, Number.MIN_VALUE);
  const hi = Math.max(max, lo);
  const low = 10 ** Math.floor(Math.log10(lo));
  let high = 10 ** Math.ceil(Math.log10(hi));
  if (high <= low) {
    high = low * 10;
  }
  return [low, high];
}

/**
 * Ticks of a log axis from `min` to `max`: the powers of ten, with 2 and 5
 * times each power in between when there are fewer decades than `count`.
 */
export function logTicks(min: number, max: number, count = 5): number[] {
  if (min <= 0 || max <= min) {
    return min > 0 ? [min] : [];
  }
  const first = Math.floor(Math.log10(min));
  const last = Math.ceil(Math.log10(max));
  const steps = last - first < count ? [1, 2, 5] : [1];
  const ticks: number[] = [];
  for (let e = first; e <= last; e++) {
    for (const m of steps) {
      const value = Number((m * 10 ** e).toPrecision(12));
      if (value >= min * (1 - 1e-9) && value <= max * (1 + 1e-9)) {
        ticks.push(value);
      }
    }
  }
  return ticks;
}

/**
 * Index of the band under `position` when `[start, end]` is split into
 * `count` equal slots (gaps count towards the nearest band). Clamped to the
 * first and last band.
 */
export function bandIndexAt(
  position: number,
  count: number,
  range: readonly [number, number],
): number {
  if (count <= 0) {
    return -1;
  }
  const [start, end] = range;
  const span = end - start;
  if (span === 0) {
    return 0;
  }
  const index = Math.floor(((position - start) / span) * count);
  return Math.min(count - 1, Math.max(0, index));
}

/**
 * Show every n-th category label so labels `labelWidth` wide (plus a gap)
 * fit in `available` space. Returns 1 when all fit.
 */
export function tickLabelStep(
  count: number,
  available: number,
  labelWidth: number,
  gap = 8,
): number {
  if (count <= 1 || available <= 0 || labelWidth <= 0) {
    return 1;
  }
  const slot = available / count;
  return Math.max(1, Math.ceil((labelWidth + gap) / slot));
}

/** Smallest and largest finite number under `keys` in `rows`, or null if none. */
export function valueExtent(
  rows: readonly Readonly<Record<string, unknown>>[],
  keys: readonly string[],
): [number, number] | null {
  let min = Infinity;
  let max = -Infinity;
  for (const row of rows) {
    for (const key of keys) {
      const value = row[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    }
  }
  return min === Infinity ? null : [min, max];
}

/** Number of y-axis steps that fit `height` pixels, about one per 56 px. */
export function tickCountFor(height: number): number {
  return Math.max(2, Math.floor(height / 56));
}

function num(value: number): string {
  return String(round(value, 2));
}

/**
 * SVG path for a bar from `base` to `value` (both y positions), `x` to
 * `x + width`, with the end away from the base rounded by `radius`. The end at
 * the base stays square. Works for bars going up or down.
 */
export function barPath(
  x: number,
  width: number,
  base: number,
  value: number,
  radius = 4,
): string {
  const height = Math.abs(base - value);
  if (width <= 0 || height === 0) {
    return '';
  }
  const r = Math.max(0, Math.min(radius, width / 2, height));
  const dir = value < base ? 1 : -1;
  const x1 = x + width;
  if (r === 0) {
    return `M${num(x)},${num(base)}V${num(value)}H${num(x1)}V${num(base)}Z`;
  }
  return [
    `M${num(x)},${num(base)}`,
    `V${num(value + dir * r)}`,
    `Q${num(x)},${num(value)} ${num(x + r)},${num(value)}`,
    `H${num(x1 - r)}`,
    `Q${num(x1)},${num(value)} ${num(x1)},${num(value + dir * r)}`,
    `V${num(base)}Z`,
  ].join('');
}

/**
 * SVG path for a horizontal bar from `base` to `value` (both x positions),
 * `y` to `y + height`, with the end away from the base rounded by `radius`.
 * The end at the base stays square. Works for bars going either way.
 */
export function barPathH(
  y: number,
  height: number,
  base: number,
  value: number,
  radius = 4,
): string {
  const length = Math.abs(value - base);
  if (height <= 0 || length === 0) {
    return '';
  }
  const r = Math.max(0, Math.min(radius, height / 2, length));
  const dir = value > base ? 1 : -1;
  const y1 = y + height;
  if (r === 0) {
    return `M${num(base)},${num(y)}H${num(value)}V${num(y1)}H${num(base)}Z`;
  }
  return [
    `M${num(base)},${num(y)}`,
    `H${num(value - dir * r)}`,
    `Q${num(value)},${num(y)} ${num(value)},${num(y + r)}`,
    `V${num(y1 - r)}`,
    `Q${num(value)},${num(y1)} ${num(value - dir * r)},${num(y1)}`,
    `H${num(base)}Z`,
  ].join('');
}

/** How a line goes from one point to the next. */
export type ElChartCurve = 'linear' | 'monotone' | 'step' | 'step-before' | 'step-after';

/** What a line or area does at a missing value: break (`gap`) or join the points either side (`connect`). */
export type ElChartGaps = 'gap' | 'connect';

type Point = { x: number; y: number };

/**
 * Slope at each point for a monotone cubic through `points` (Steffen's method).
 * Between two points the curve never goes above the higher or below the lower
 * one, so a smooth line does not invent peaks or dips the data does not have.
 */
function monotoneTangents(points: readonly Point[]): number[] {
  const n = points.length;
  const h: number[] = [];
  const s: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    h.push(points[i + 1].x - points[i].x);
    s.push(h[i] === 0 ? 0 : (points[i + 1].y - points[i].y) / h[i]);
  }
  const m = new Array<number>(n).fill(0);
  if (n < 2) {
    return m;
  }
  m[0] = s[0];
  m[n - 1] = s[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (s[i - 1] * s[i] <= 0) {
      m[i] = 0;
      continue;
    }
    const span = h[i - 1] + h[i];
    const p = span === 0 ? 0 : (s[i - 1] * h[i] + s[i] * h[i - 1]) / span;
    m[i] =
      Math.sign(s[i]) *
      2 *
      Math.min(Math.abs(s[i - 1]), Math.abs(s[i]), 0.5 * Math.abs(p));
  }
  return m;
}

/** Path commands from the first point of a run (already moved to) through the rest. */
function curveCommands(points: readonly Point[], curve: ElChartCurve): string {
  let d = '';
  if (curve === 'monotone' && points.length > 2) {
    const m = monotoneTangents(points);
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const third = (b.x - a.x) / 3;
      d += `C${num(a.x + third)},${num(a.y + m[i] * third)} ${num(b.x - third)},${num(b.y - m[i + 1] * third)} ${num(b.x)},${num(b.y)}`;
    }
    return d;
  }
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (curve === 'step') {
      const mid = (a.x + b.x) / 2;
      d += `H${num(mid)}V${num(b.y)}H${num(b.x)}`;
    } else if (curve === 'step-before') {
      d += `V${num(b.y)}H${num(b.x)}`;
    } else if (curve === 'step-after') {
      d += `H${num(b.x)}V${num(b.y)}`;
    } else {
      d += `L${num(b.x)},${num(b.y)}`;
    }
  }
  return d;
}

/** The same curve drawn the other way, for the lower edge of an area. */
function reversedCurve(curve: ElChartCurve): ElChartCurve {
  return curve === 'step-before' ? 'step-after' : curve === 'step-after' ? 'step-before' : curve;
}

/**
 * SVG path through `points`. A null point breaks the line, so a missing month
 * shows as a gap instead of a made-up slope. `curve` sets how the line goes
 * from point to point: straight (`linear`), smooth without overshooting
 * (`monotone`), or in steps that change halfway (`step`), at the start of the
 * next point (`step-before`) or at the end (`step-after`). `gaps="connect"`
 * skips missing points and joins the ones either side.
 */
export function linePath(
  points: readonly (Point | null)[],
  curve: ElChartCurve = 'linear',
  gaps: ElChartGaps = 'gap',
): string {
  let d = '';
  for (const run of runs(points, gaps)) {
    d += `M${num(run[0].x)},${num(run[0].y)}${curveCommands(run, curve)}`;
  }
  return d;
}

/** Runs of points without a gap. With `connect`, one run of every point there is. */
function runs(points: readonly (Point | null)[], gaps: ElChartGaps): Point[][] {
  const result: Point[][] = [];
  let run: Point[] = [];
  for (const point of points) {
    if (point) {
      run.push(point);
    } else if (gaps === 'gap' && run.length > 0) {
      result.push(run);
      run = [];
    }
  }
  if (run.length > 0) {
    result.push(run);
  }
  return result;
}

/**
 * SVG path for a filled area between `top` and `bottom`, point by point. A
 * null in either breaks the area, like a gap in a line; with
 * `gaps="connect"` the points either side are joined instead. Both edges
 * follow `curve`.
 */
export function areaPath(
  top: readonly (Point | null)[],
  bottom: readonly (Point | null)[],
  curve: ElChartCurve = 'linear',
  gaps: ElChartGaps = 'gap',
): string {
  let d = '';
  let upper: Point[] = [];
  let lower: Point[] = [];
  const close = (): void => {
    if (upper.length > 0) {
      const back = [...lower].reverse();
      d += `M${num(upper[0].x)},${num(upper[0].y)}${curveCommands(upper, curve)}`;
      d += `L${num(back[0].x)},${num(back[0].y)}${curveCommands(back, reversedCurve(curve))}`;
      d += 'Z';
    }
    upper = [];
    lower = [];
  };
  for (let i = 0; i < top.length; i++) {
    const t = top[i];
    const b = bottom[i];
    if (t && b) {
      upper.push(t);
      lower.push(b);
    } else if (gaps === 'gap') {
      close();
    }
  }
  close();
  return d;
}

/** Where one value of a stack starts and ends. */
export type ElChartStackSpan = readonly [number, number];

/**
 * Stacks the values under `keys`, row by row, in key order. Positive values
 * stack up from 0 and negative values down from 0, so a negative month does
 * not hide behind a positive one. A missing value gets null and adds nothing.
 * With `expand`, each value becomes its share of the row's total (positive
 * and negative values counted by size), so every stack spans 1, or 100 %.
 */
export function stackValues(
  rows: readonly Readonly<Record<string, unknown>>[],
  keys: readonly string[],
  expand = false,
): (ElChartStackSpan | null)[][] {
  return rows.map((row) => {
    let up = 0;
    let down = 0;
    let total = 0;
    if (expand) {
      for (const key of keys) {
        const value = row[key];
        if (typeof value === 'number' && Number.isFinite(value)) {
          total += Math.abs(value);
        }
      }
    }
    return keys.map((key) => {
      const raw = row[key];
      if (typeof raw !== 'number' || !Number.isFinite(raw)) {
        return null;
      }
      const value = expand ? (total === 0 ? 0 : raw / total) : raw;
      if (value >= 0) {
        const span: ElChartStackSpan = [up, up + value];
        up += value;
        return span;
      }
      const span: ElChartStackSpan = [down, down + value];
      down += value;
      return span;
    });
  });
}

/** Lowest and highest end of any stack, or null when there is no value. */
export function stackExtent(
  stacks: readonly (readonly (ElChartStackSpan | null)[])[],
): [number, number] | null {
  let min = Infinity;
  let max = -Infinity;
  for (const row of stacks) {
    for (const span of row) {
      if (span) {
        min = Math.min(min, span[0], span[1]);
        max = Math.max(max, span[0], span[1]);
      }
    }
  }
  return min === Infinity ? null : [min, max];
}

/**
 * Index of the position in `sorted` (ascending) closest to `position`.
 * Binary search, so a pointer over 1,000 points stays cheap.
 */
export function nearestIndex(sorted: readonly number[], position: number): number {
  if (sorted.length === 0) {
    return -1;
  }
  let lo = 0;
  let hi = sorted.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] <= position) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return Math.abs(sorted[hi] - position) < Math.abs(position - sorted[lo])
    ? hi
    : lo;
}

/**
 * A date, a timestamp in milliseconds or a date string, as a timestamp. NaN
 * if it is none of these. A date-only string (`YYYY-MM-DD`) is read as local
 * midnight, so it lands on that calendar day in every time zone; strings
 * with a time keep their usual `Date.parse` meaning.
 */
export function toTime(value: unknown): number {
  if (value instanceof Date) {
    return value.getTime();
  }
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string' && value !== '') {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (dateOnly) {
      const year = Number(dateOnly[1]);
      const month = Number(dateOnly[2]);
      const day = Number(dateOnly[3]);
      const date = new Date(year, month - 1, day);
      const valid =
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;
      return valid ? date.getTime() : NaN;
    }
    return Date.parse(value);
  }
  return NaN;
}

/** How far apart time ticks are. */
export type ElChartTimeUnit = 'second' | 'minute' | 'hour' | 'day' | 'month' | 'year';

interface TimeInterval {
  readonly unit: ElChartTimeUnit;
  readonly step: number;
  readonly ms: number;
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Backward offset change over the next day, or zero when there is none. */
function rollbackMinutes(date: Date): number {
  const next = new Date(date.getTime() + DAY);
  return Math.max(0, next.getTimezoneOffset() - date.getTimezoneOffset()) || 0;
}

/** Return the later occurrence only if it represents the same local hour. */
function laterHourOccurrence(date: Date): number {
  const time = date.getTime();
  const rollback = rollbackMinutes(date);
  if (!rollback) {
    return time;
  }
  const later = new Date(time + rollback * MINUTE);
  return later.getFullYear() === date.getFullYear() &&
    later.getMonth() === date.getMonth() &&
    later.getDate() === date.getDate() &&
    later.getHours() === date.getHours() &&
    later.getMinutes() === 0 &&
    later.getSeconds() === 0
    ? later.getTime()
    : time;
}

const TIME_INTERVALS: readonly TimeInterval[] = [
  ...[1, 5, 15, 30].map((step) => ({ unit: 'second' as const, step, ms: step * SECOND })),
  ...[1, 5, 15, 30].map((step) => ({ unit: 'minute' as const, step, ms: step * MINUTE })),
  ...[1, 3, 6, 12].map((step) => ({ unit: 'hour' as const, step, ms: step * HOUR })),
  ...[1, 2, 7, 14].map((step) => ({ unit: 'day' as const, step, ms: step * DAY })),
  ...[1, 3, 6].map((step) => ({ unit: 'month' as const, step, ms: step * 30 * DAY })),
];

/**
 * Round time ticks between `start` and `end` (timestamps), about `count` of
 * them: whole minutes, hours, midnights, firsts of the month or new years in
 * the local time zone.
 */
export function timeTicks(
  start: number,
  end: number,
  count = 5,
): { readonly ticks: number[]; readonly unit: ElChartTimeUnit } {
  // A coarse unit can fall between its round dates (30 days in March has no
  // first of a month after the 2nd): try finer steps until two ticks fit.
  let result = timeTicksAt(start, end, count);
  for (let more = Math.max(1, count) + 1; result.ticks.length < 2 && more <= Math.max(1, count) * 4 + 4; more++) {
    result = timeTicksAt(start, end, more);
  }
  return result;
}

function timeTicksAt(
  start: number,
  end: number,
  count: number,
): { readonly ticks: number[]; readonly unit: ElChartTimeUnit } {
  const lo = Math.min(start, end);
  const hi = Math.max(start, end);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
    return { ticks: [], unit: 'day' };
  }
  if (lo === hi) {
    return { ticks: [lo], unit: 'day' };
  }
  const span = hi - lo;
  const target = Math.max(1, count);
  const interval = TIME_INTERVALS.find((i) => span / i.ms <= target);
  const ticks: number[] = [];
  if (!interval) {
    const years = span / (365 * DAY);
    // Smallest of 1, 2, 5, 10, 20, 50… years that gives at most `count` ticks.
    let step = 1;
    for (let k = 0; years / step > target; k++) {
      step = [1, 2, 5][k % 3] * 10 ** Math.floor(k / 3);
    }
    const date = new Date(lo);
    let year = Math.ceil(date.getFullYear() / step) * step;
    if (new Date(year, 0, 1).getTime() < lo) {
      year += step;
    }
    for (let t = new Date(year, 0, 1).getTime(); t <= hi; year += step, t = new Date(year, 0, 1).getTime()) {
      ticks.push(t);
    }
    return { ticks, unit: 'year' };
  }
  const { unit, step } = interval;
  if (unit === 'month') {
    const date = new Date(lo);
    let month = date.getFullYear() * 12 + Math.ceil(date.getMonth() / step) * step;
    const at = (m: number) => new Date(Math.floor(m / 12), m % 12, 1).getTime();
    if (at(month) < lo) {
      month += step;
    }
    for (let t = at(month); t <= hi; month += step, t = at(month)) {
      ticks.push(t);
    }
    return { ticks, unit };
  }
  if (unit === 'day') {
    const date = new Date(lo);
    date.setHours(0, 0, 0, 0);
    if (date.getTime() < lo) {
      date.setDate(date.getDate() + 1);
    }
    if (step === 7 || step === 14) {
      // Weeks start on Monday.
      const offset = (date.getDay() + 6) % 7;
      if (offset) {
        date.setDate(date.getDate() + 7 - offset);
      }
    }
    while (date.getTime() <= hi) {
      ticks.push(date.getTime());
      date.setDate(date.getDate() + step);
    }
    return { ticks, unit };
  }
  if (unit === 'hour') {
    const startDate = new Date(lo);
    // If the clock will move back, an earlier local hour may still occur
    // inside the domain. Look back by the size of that offset change.
    const firstHour =
      Math.floor(
        (startDate.getHours() - rollbackMinutes(startDate) / 60) / step,
      ) * step;
    for (let hour = firstHour; ; hour += step) {
      // Set each intended local hour independently. Advancing the previous
      // Date could carry a spring clock adjustment into every later tick.
      const date = new Date(lo);
      date.setHours(hour, 0, 0, 0);
      let time = date.getTime();
      if (!Number.isFinite(time)) {
        // An initial lookback can cross the lower limit of Date.
        if (hour <= startDate.getHours()) {
          continue;
        }
        break;
      }
      // A nonexistent local hour is moved forward by setHours. Skip it
      // instead of drawing the adjusted time, which may not be a round hour.
      if (
        date.getHours() !== ((hour % 24) + 24) % 24 ||
        date.getMinutes() !== 0 ||
        date.getSeconds() !== 0
      ) {
        continue;
      }
      if (time > hi) {
        break;
      }
      // setHours picks the earlier occurrence of a repeated hour. Only
      // choose the later occurrence when the earlier one is outside the domain.
      if (time < lo) {
        time = laterHourOccurrence(date);
      }
      if (time >= lo && time <= hi) {
        ticks.push(time);
      }
    }
    // A multi-hour rollback can reorder local labels in actual time.
    return { ticks: [...new Set(ticks)].sort((a, b) => a - b), unit };
  }
  // Seconds and minutes: round to the local clock.
  const zone = new Date(lo).getTimezoneOffset() * MINUTE;
  const first = Math.ceil((lo - zone) / interval.ms) * interval.ms + zone;
  for (let t = first; t <= hi; t += interval.ms) {
    ticks.push(t);
  }
  return { ticks, unit };
}

/** A value label to write next to a point, in plot pixels. */
export interface ElChartLabelCandidate {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  /** Higher goes first when labels compete for room. */
  readonly priority: number;
}

/** A label that has room, with where its box sits. */
export interface ElChartPlacedLabel extends ElChartLabelCandidate {
  /** Top of the label box. Above the point, or below it when the top is too close. */
  readonly top: number;
  readonly width: number;
}

/**
 * Picks the labels that fit without overlapping, highest priority first, and
 * puts each one above its point, or below it near the top of the plot. Widths
 * are estimated from the text length and `charWidth`, so pass a size that is
 * generous for your font; labels that would touch are left out, never moved
 * away from their point. Extra fields on the candidates are kept.
 */
export function placeLabels<T extends ElChartLabelCandidate = ElChartLabelCandidate>(
  candidates: readonly T[],
  width: number,
  options: { charWidth?: number; lineHeight?: number; gap?: number } = {},
): (T & Pick<ElChartPlacedLabel, 'top' | 'width'>)[] {
  const charWidth = options.charWidth ?? 7.5;
  const lineHeight = options.lineHeight ?? 16;
  const gap = options.gap ?? 6;
  const placed: (T & Pick<ElChartPlacedLabel, 'top' | 'width'>)[] = [];
  const order = candidates
    .map((candidate, index) => ({ candidate, index }))
    .sort((a, b) => b.candidate.priority - a.candidate.priority || a.index - b.index);
  for (const { candidate } of order) {
    const labelWidth = candidate.text.length * charWidth + 4;
    const left = candidate.x - labelWidth / 2;
    if (left < -labelWidth / 4 || left + labelWidth > width + labelWidth / 4) {
      continue;
    }
    const above = candidate.y - gap - lineHeight;
    const top = above >= 0 ? above : candidate.y + gap;
    const clash = placed.some(
      (other) =>
        left < other.x + other.width / 2 + 2 &&
        left + labelWidth > other.x - other.width / 2 - 2 &&
        top < other.top + lineHeight &&
        top + lineHeight > other.top,
    );
    if (!clash) {
      placed.push({ ...candidate, top, width: labelWidth });
    }
  }
  return placed.sort((a, b) => a.x - b.x);
}

/**
 * A range of the x axis: dates or timestamps on a time axis, row indexes on a
 * category axis. Both ends are included.
 */
export interface ElChartRange {
  readonly from: number | Date;
  readonly to: number | Date;
}

/**
 * The first and last row index a range covers, at least two rows apart when
 * there are two rows. `times` holds each row's timestamp on a time axis, or
 * is null on a category axis. No range, or a range that covers no rows, gives
 * every row.
 */
export function rangeIndexes(
  range: ElChartRange | null,
  count: number,
  times: readonly number[] | null,
): [number, number] {
  const all: [number, number] = [0, Math.max(0, count - 1)];
  if (!range || count < 2) {
    return all;
  }
  let a: number;
  let b: number;
  if (times) {
    const from = toTime(range.from);
    const to = toTime(range.to);
    if (!Number.isFinite(from) || !Number.isFinite(to)) {
      return all;
    }
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    a = times.findIndex((t) => t >= lo);
    b = -1;
    for (let i = times.length - 1; i >= 0; i--) {
      if (times[i] <= hi) {
        b = i;
        break;
      }
    }
    if (a < 0 || b < 0 || a > b) {
      // Between two rows: show the two around it.
      if (a > 0 && b === a - 1) {
        return [b, a];
      }
      return all;
    }
  } else {
    a = Math.round(Number(range.from));
    b = Math.round(Number(range.to));
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      return all;
    }
    [a, b] = [Math.min(a, b), Math.max(a, b)];
  }
  a = Math.min(Math.max(0, a), count - 1);
  b = Math.min(Math.max(0, b), count - 1);
  if (b - a < 1) {
    b = Math.min(count - 1, a + 1);
    a = b - 1;
  }
  return [a, b];
}

/**
 * The range for rows `start` to `end`: their dates on a time axis, their
 * indexes on a category axis, or null when they are every row.
 */
export function indexRange(
  start: number,
  end: number,
  count: number,
  times: readonly number[] | null,
): ElChartRange | null {
  if (start <= 0 && end >= count - 1) {
    return null;
  }
  if (times) {
    return { from: new Date(times[start]), to: new Date(times[end]) };
  }
  return { from: start, to: end };
}

/**
 * Rows `start` to `end` zoomed by `factor` (below 1 zooms in) around a point
 * `anchor` of the way across them, from 0 to 1, kept inside `count` rows and
 * at least two rows wide. Each step changes the window by at least one row.
 */
export function zoomIndexes(
  [start, end]: readonly [number, number],
  count: number,
  factor: number,
  anchor = 0.5,
): [number, number] {
  const size = end - start + 1;
  let next = Math.round(size * factor);
  if (next === size) {
    next += factor < 1 ? -1 : factor > 1 ? 1 : 0;
  }
  next = Math.min(count, Math.max(Math.min(2, count), next));
  const at = Math.min(1, Math.max(0, anchor));
  const pivot = start + at * (size - 1);
  const from = Math.round(pivot - at * (next - 1));
  const first = Math.min(Math.max(0, from), count - next);
  return [first, first + next - 1];
}

/** Rows `start` to `end` moved by `rows`, kept inside `count` rows. */
export function panIndexes(
  [start, end]: readonly [number, number],
  count: number,
  rows: number,
): [number, number] {
  const size = end - start + 1;
  const first = Math.min(Math.max(0, start + Math.round(rows)), count - size);
  return [first, first + size - 1];
}
