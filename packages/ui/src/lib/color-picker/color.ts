/** How `value` is written: `#2563eb`, `rgb(37 99 235)` or `oklch(54.6% 0.215 262.9)`. */
export type ElColorFormat = 'hex' | 'rgb' | 'oklch';

/** A colour as hue (0–360), saturation and brightness (0–1) and alpha (0–1). */
export interface ElHsv {
  readonly h: number;
  readonly s: number;
  readonly v: number;
  readonly a: number;
}

/** A colour as red, green and blue (0–255) and alpha (0–1). */
export interface ElRgb {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
const round = (value: number, places = 0) => {
  const f = 10 ** places;
  return Math.round(value * f) / f;
};

export function hsvToRgb({ h, s, v, a }: ElHsv): ElRgb {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: round(f(5) * 255), g: round(f(3) * 255), b: round(f(1) * 255), a };
}

/** `hue` is kept when the colour has none (greys), so the hue slider does not jump. */
export function rgbToHsv({ r, g, b, a }: ElRgb, hue = 0): ElHsv {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = hue;
  if (d > 0) {
    if (max === rn) {
      h = 60 * (((gn - bn) / d + 6) % 6);
    } else if (max === gn) {
      h = 60 * ((bn - rn) / d + 2);
    } else {
      h = 60 * ((rn - gn) / d + 4);
    }
  }
  return { h, s: max === 0 ? 0 : d / max, v: max, a };
}

const hex2 = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');

/** `#rrggbb`, or `#rrggbbaa` when alpha is below 1. Lower case. */
export function rgbToHex({ r, g, b, a }: ElRgb): string {
  const base = `#${hex2(r)}${hex2(g)}${hex2(b)}`;
  return a < 1 ? `${base}${hex2(a * 255)}` : base;
}

// sRGB <-> OKLab, from the published OKLab matrices.
const toLinear = (c: number) => {
  const n = c / 255;
  return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (c: number) =>
  255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

/** OKLCH lightness (0–1), chroma and hue (degrees). */
export function rgbToOklch({ r, g, b }: ElRgb): { l: number; c: number; h: number } {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const c = Math.sqrt(A * A + B * B);
  const h = c < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  return { l: L, c, h };
}

/** Colours outside sRGB are clipped to it. */
export function oklchToRgb(l: number, c: number, h: number, a = 1): ElRgb {
  const hr = (h * Math.PI) / 180;
  const A = c * Math.cos(hr);
  const B = c * Math.sin(hr);
  const l_ = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m_ = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s_ = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const r = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  const g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  const b = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;
  return {
    r: clamp(round(fromLinear(clamp(r, 0, 1))), 0, 255),
    g: clamp(round(fromLinear(clamp(g, 0, 1))), 0, 255),
    b: clamp(round(fromLinear(clamp(b, 0, 1))), 0, 255),
    a,
  };
}

/** Reads a number, or a percentage of `full`. */
function part(text: string, full: number): number {
  const t = text.trim();
  return t.endsWith('%') ? (parseFloat(t) / 100) * full : parseFloat(t);
}

/** Reads the alpha after `/` (or a fourth comma value): 0.5 or 50%. */
function alphaPart(text: string | undefined): number {
  return text === undefined ? 1 : clamp(part(text, 1), 0, 1);
}

/**
 * Reads `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()` / `rgba()` (commas or spaces,
 * `/` alpha) and `oklch()`. Returns `null` for anything else.
 */
export function parseColor(text: string | null | undefined): ElRgb | null {
  if (!text) {
    return null;
  }
  const t = text.trim().toLowerCase();
  const hex = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(t);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) {
      h = h
        .split('')
        .map((c) => c + c)
        .join('');
    }
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? round(n(6) / 255, 3) : 1 };
  }
  const fn = /^(rgba?|oklch)\(\s*([^)]*)\)$/.exec(t);
  if (!fn) {
    return null;
  }
  const [main, slashAlpha] = fn[2].split('/');
  const parts = main.split(/[\s,]+/).filter(Boolean);
  if (fn[1] === 'oklch') {
    if (parts.length !== 3) {
      return null;
    }
    const l = part(parts[0], 1);
    const c = part(parts[1], 0.4);
    const h = parseFloat(parts[2]);
    if ([l, c, h].some((n) => Number.isNaN(n))) {
      return null;
    }
    return oklchToRgb(clamp(l, 0, 1), Math.max(0, c), h, alphaPart(slashAlpha));
  }
  if (parts.length < 3 || parts.length > 4) {
    return null;
  }
  const [r, g, b] = parts.slice(0, 3).map((p) => part(p, 255));
  if ([r, g, b].some((n) => Number.isNaN(n))) {
    return null;
  }
  return {
    r: clamp(round(r), 0, 255),
    g: clamp(round(g), 0, 255),
    b: clamp(round(b), 0, 255),
    a: alphaPart(slashAlpha ?? parts[3]),
  };
}

/** Writes a colour in `format`. Alpha below 1 is added (`/ 0.5` or `#rrggbbaa`). */
export function formatColor(rgb: ElRgb, format: ElColorFormat): string {
  const alpha = rgb.a < 1 ? ` / ${round(rgb.a, 2)}` : '';
  if (format === 'rgb') {
    return `rgb(${rgb.r} ${rgb.g} ${rgb.b}${alpha})`;
  }
  if (format === 'oklch') {
    const { l, c, h } = rgbToOklch(rgb);
    return `oklch(${round(l * 100, 1)}% ${round(c, 3)} ${round(h, 1)}${alpha})`;
  }
  return rgbToHex(rgb);
}

/** True when two colours are the same once rounded to 8-bit channels. */
export function sameColor(a: ElRgb | null, b: ElRgb | null): boolean {
  return (
    !!a &&
    !!b &&
    a.r === b.r &&
    a.g === b.g &&
    a.b === b.b &&
    Math.abs(a.a - b.a) < 0.005
  );
}
