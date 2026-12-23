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
 * SVG path through `points`. A null point breaks the line, so a missing month
 * shows as a gap instead of a made-up slope.
 */
export function linePath(
  points: readonly ({ x: number; y: number } | null)[],
): string {
  let d = '';
  let pen = false;
  for (const point of points) {
    if (!point) {
      pen = false;
      continue;
    }
    d += `${pen ? 'L' : 'M'}${num(point.x)},${num(point.y)}`;
    pen = true;
  }
  return d;
}
