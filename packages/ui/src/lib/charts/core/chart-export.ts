/**
 * Saving a chart as an SVG or PNG file and copying its data as CSV. Every chart in
 * the module calls these from its `exportSvg()`, `exportPng()` and `copyData()`.
 *
 * The export is read from the chart as it is drawn: SVG shapes are copied with their
 * computed colours and strokes written in as attributes, and HTML text (axis labels,
 * legend, centre values) becomes SVG `<text>` at the place it sits on screen. Colours
 * are resolved to `rgb()` so the file looks the same outside the app, in either theme.
 */

/** Options for `exportSvg()` and `exportPng()`. */
export interface ElChartExportOptions {
  /** File name without the extension. Defaults to the chart's label, in lower case with dashes. */
  readonly filename?: string;
  /** PNG only: pixels per CSS pixel. Defaults to 2 for sharp images on any screen. */
  readonly scale?: number;
  /**
   * Fill behind the chart: any CSS colour, or `null` for a transparent file. Defaults to
   * the background the chart sits on, found on its nearest ancestor that has one.
   */
  readonly background?: string | null;
  /** Set to false to get the markup or the image without saving a file. Defaults to true. */
  readonly download?: boolean;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Elements left out of an export: controls, tooltips and the data table. */
const SKIP_SELECTOR =
  '[data-el-chart-export="skip"], el-chart-table, el-chart-tooltip, el-chart-toolbar, button:not(.el-chart-legend__toggle)';

/** Presentation properties copied from the computed style of each SVG element. */
const SVG_PROPERTIES = [
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'opacity',
  'vector-effect',
  'stop-color',
  'stop-opacity',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'text-anchor',
  'dominant-baseline',
  'paint-order',
] as const;

const COLOR_PROPERTIES = new Set(['fill', 'stroke', 'stop-color']);

/** Only meaningful on `<stop>`. */
const STOP_PROPERTIES = new Set(['stop-color', 'stop-opacity']);

/** Properties SVG children inherit from their parent. */
const INHERITED = new Set([
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'text-anchor',
  'paint-order',
]);

/** Defaults of the properties above, left out of the file to keep it small. */
const SVG_DEFAULTS: Record<string, readonly string[]> = {
  'fill-opacity': ['1'],
  'fill-rule': ['nonzero'],
  'stroke-opacity': ['1'],
  'stroke-dasharray': ['none'],
  'stroke-dashoffset': ['0', '0px'],
  'stroke-linecap': ['butt'],
  'stroke-linejoin': ['miter'],
  'stroke-miterlimit': ['4'],
  opacity: ['1'],
  'vector-effect': ['none'],
  'stop-opacity': ['1'],
  'font-style': ['normal'],
  'text-anchor': ['start'],
  'dominant-baseline': ['auto'],
  'paint-order': ['normal'],
};

/** One run of HTML text, placed at its alphabetic baseline. */
interface SceneText {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly family: string;
  readonly size: number;
  readonly weight: string;
  readonly style: string;
  readonly color: string;
  readonly opacity: number;
  /** Degrees, for text set vertically (a y axis title). x and y are then its centre. */
  readonly rotate: number;
}

/** What an export draws: shapes as SVG, text kept apart so the PNG can draw it with the page's fonts. */
interface Scene {
  readonly width: number;
  readonly height: number;
  readonly background: string | null;
  readonly shapes: SVGElement[];
  readonly texts: SceneText[];
}

/** `"Invoices paid per month"` → `"invoices-paid-per-month"`. */
export function chartFileName(label: string): string {
  const slug = label
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return slug || 'chart';
}

/** Rows of cells as CSV (RFC 4180): cells with commas, quotes or line breaks are quoted. */
export function chartCsv(
  columns: readonly string[],
  rows: readonly (readonly string[])[],
): string {
  const cell = (value: string) =>
    /[",\r\n]|^\s|\s$/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  return [columns, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
}

/** Puts the rows on the clipboard as CSV. Resolves to false when the browser refuses. */
export async function copyChartCsv(
  columns: readonly string[],
  rows: readonly (readonly string[])[],
): Promise<boolean> {
  const text = chartCsv(columns, rows);
  try {
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      return false;
    }
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * The chart in `host` as a standalone SVG document, with text as `<text>`.
 * Saves `<filename>.svg` unless `download` is false. Returns '' on the server.
 */
export function exportChartSvg(
  host: HTMLElement,
  label: string,
  options: ElChartExportOptions = {},
): string {
  if (typeof document === 'undefined') {
    return '';
  }
  const scene = readScene(host, options);
  const svg = sceneSvg(scene, label, true);
  const markup = `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(svg)}`;
  if (options.download !== false) {
    save(
      new Blob([markup], { type: 'image/svg+xml' }),
      `${options.filename ?? chartFileName(label)}.svg`,
    );
  }
  return markup;
}

/**
 * The chart in `host` as a PNG at `scale` (2 by default). Shapes are drawn from the SVG
 * export and text with the page's own fonts. Saves `<filename>.png` unless `download` is
 * false. Resolves to null on the server or when the browser cannot draw it.
 */
export async function exportChartPng(
  host: HTMLElement,
  label: string,
  options: ElChartExportOptions = {},
): Promise<Blob | null> {
  if (typeof document === 'undefined') {
    return null;
  }
  const scene = readScene(host, options);
  const scale = options.scale && options.scale > 0 ? options.scale : 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(scene.width * scale));
  canvas.height = Math.max(1, Math.round(scene.height * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    return null;
  }
  context.scale(scale, scale);
  if (scene.background) {
    context.fillStyle = scene.background;
    context.fillRect(0, 0, scene.width, scene.height);
  }
  const shapes = new XMLSerializer().serializeToString(
    sceneSvg(scene, label, false),
  );
  const url = URL.createObjectURL(
    new Blob([shapes], { type: 'image/svg+xml' }),
  );
  try {
    const image = new Image();
    image.width = scene.width;
    image.height = scene.height;
    image.src = url;
    await image.decode();
    context.drawImage(image, 0, 0, scene.width, scene.height);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
  for (const text of scene.texts) {
    context.globalAlpha = text.opacity;
    context.fillStyle = text.color;
    context.font = `${text.style} ${text.weight} ${text.size}px ${text.family}`;
    context.textBaseline = 'alphabetic';
    if (text.rotate) {
      context.save();
      context.translate(text.x, text.y);
      context.rotate((text.rotate * Math.PI) / 180);
      context.textAlign = 'center';
      context.fillText(text.text, 0, text.size * 0.35);
      context.restore();
      context.textAlign = 'start';
    } else {
      context.fillText(text.text, text.x, text.y);
    }
  }
  context.globalAlpha = 1;
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  );
  if (blob && options.download !== false) {
    save(blob, `${options.filename ?? chartFileName(label)}.png`);
  }
  return blob;
}

function save(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sceneSvg(
  scene: Scene,
  label: string,
  withText: boolean,
): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('xmlns', SVG_NS);
  svg.setAttribute('width', `${scene.width}`);
  svg.setAttribute('height', `${scene.height}`);
  svg.setAttribute('viewBox', `0 0 ${scene.width} ${scene.height}`);
  const title = document.createElementNS(SVG_NS, 'title');
  title.textContent = label;
  svg.appendChild(title);
  if (withText && scene.background) {
    const back = document.createElementNS(SVG_NS, 'rect');
    back.setAttribute('width', '100%');
    back.setAttribute('height', '100%');
    back.setAttribute('fill', scene.background);
    svg.appendChild(back);
  }
  for (const shape of scene.shapes) {
    svg.appendChild(shape.cloneNode(true));
  }
  if (withText) {
    for (const item of scene.texts) {
      const text = document.createElementNS(SVG_NS, 'text');
      if (item.rotate) {
        text.setAttribute(
          'transform',
          `translate(${round(item.x)} ${round(item.y)}) rotate(${item.rotate})`,
        );
        text.setAttribute('x', '0');
        text.setAttribute('y', round(item.size * 0.35));
        text.setAttribute('text-anchor', 'middle');
      } else {
        text.setAttribute('x', round(item.x));
        text.setAttribute('y', round(item.y));
      }
      text.setAttribute('font-family', item.family);
      text.setAttribute('font-size', `${item.size}`);
      if (item.weight !== '400') {
        text.setAttribute('font-weight', item.weight);
      }
      if (item.style !== 'normal') {
        text.setAttribute('font-style', item.style);
      }
      text.setAttribute('fill', item.color);
      if (item.opacity < 1) {
        text.setAttribute('opacity', round(item.opacity));
      }
      text.setAttribute('xml:space', 'preserve');
      text.textContent = item.text;
      svg.appendChild(text);
    }
  }
  return svg;
}

function readScene(host: HTMLElement, options: ElChartExportOptions): Scene {
  const origin = host.getBoundingClientRect();
  const scene: Scene = {
    width: Math.ceil(origin.width),
    height: Math.ceil(origin.height),
    background:
      options.background === null
        ? null
        : options.background
          ? toRgb(options.background)
          : backgroundOf(host),
    shapes: [],
    texts: [],
  };
  readElement(host, origin, scene, 1);
  return scene;
}

function readElement(
  element: Element,
  origin: DOMRect,
  scene: Scene,
  opacity: number,
): void {
  const style = getComputedStyle(element);
  if (style.display === 'none' || style.visibility === 'hidden') {
    return;
  }
  const alpha = opacity * Number(style.opacity || 1);
  if (alpha <= 0) {
    return;
  }
  if (element instanceof SVGSVGElement) {
    scene.shapes.push(copySvg(element, origin));
    return;
  }
  if (!(element instanceof HTMLElement)) {
    return;
  }
  const rect = element.getBoundingClientRect();
  if (rect.width <= 1 && rect.height <= 1 && style.overflow !== 'visible') {
    // Visually hidden text for screen readers.
    return;
  }
  readBox(element, style, rect, origin, scene, alpha);
  for (const node of Array.from(element.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      readText(node as Text, style, origin, scene, alpha);
    } else if (node instanceof Element && !node.matches(SKIP_SELECTOR)) {
      readElement(node, origin, scene, alpha);
    }
  }
}

/** Backgrounds and borders of HTML elements, such as legend markers, as rectangles. */
function readBox(
  element: HTMLElement,
  style: CSSStyleDeclaration,
  rect: DOMRect,
  origin: DOMRect,
  scene: Scene,
  opacity: number,
): void {
  const fill = visibleColor(style.backgroundColor);
  const borderWidth = parseFloat(style.borderTopWidth) || 0;
  const border =
    borderWidth > 0 && style.borderTopStyle !== 'none'
      ? visibleColor(style.borderTopColor)
      : null;
  if ((!fill && !border) || rect.width === 0 || rect.height === 0) {
    return;
  }
  const box = document.createElementNS(SVG_NS, 'rect');
  const inset = border ? borderWidth / 2 : 0;
  box.setAttribute('x', round(rect.left - origin.left + inset));
  box.setAttribute('y', round(rect.top - origin.top + inset));
  box.setAttribute('width', round(Math.max(0, rect.width - inset * 2)));
  box.setAttribute('height', round(Math.max(0, rect.height - inset * 2)));
  const radius = radiusOf(style.borderTopLeftRadius, rect);
  if (radius > 0) {
    box.setAttribute('rx', round(radius));
  }
  box.setAttribute('fill', fill ?? 'none');
  if (border) {
    box.setAttribute('stroke', border);
    box.setAttribute('stroke-width', round(borderWidth));
  }
  if (opacity < 1) {
    box.setAttribute('opacity', round(opacity));
  }
  scene.shapes.push(box);
}

function readText(
  node: Text,
  style: CSSStyleDeclaration,
  origin: DOMRect,
  scene: Scene,
  opacity: number,
): void {
  const raw = node.textContent ?? '';
  if (!raw.trim()) {
    return;
  }
  const color = visibleColor(style.color);
  if (!color) {
    return;
  }
  const range = document.createRange();
  range.selectNodeContents(node);
  const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0);
  if (rects.length === 0) {
    return;
  }
  const font = {
    family: style.fontFamily,
    size: parseFloat(style.fontSize) || 12,
    weight: style.fontWeight,
    style: style.fontStyle,
  };
  const metrics = fontMetrics(font.style, font.weight, font.size, font.family);
  if (style.writingMode.startsWith('vertical')) {
    // Vertical text reads top to bottom, or bottom to top when turned half round.
    const box = range.getBoundingClientRect();
    const content = transformText(
      raw.replace(/\s+/g, ' ').trim(),
      style.textTransform,
    );
    const turned = parseFloat(style.rotate) === 180;
    scene.texts.push({
      text: content,
      x: box.left + box.width / 2 - origin.left,
      y: box.top + box.height / 2 - origin.top,
      ...font,
      color,
      opacity,
      rotate: turned ? -90 : 90,
    });
    return;
  }
  const place = (text: string, rect: DOMRect) => {
    const content = transformText(
      text.replace(/\s+/g, ' ').trim(),
      style.textTransform,
    );
    if (!content) {
      return;
    }
    const baseline =
      rect.top +
      (rect.height - (metrics.ascent + metrics.descent)) / 2 +
      metrics.ascent;
    scene.texts.push({
      text: content,
      x: rect.left - origin.left,
      y: baseline - origin.top,
      ...font,
      color,
      opacity,
      rotate: 0,
    });
  };
  if (rects.length === 1) {
    place(raw, rects[0]);
    return;
  }
  // Wrapped text: one run per line, found by the top of each word.
  const lines = new Map<number, { text: string[]; rect: DOMRect }>();
  const pattern = /\S+/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(raw))) {
    range.setStart(node, match.index);
    range.setEnd(node, match.index + match[0].length);
    const rect = range.getBoundingClientRect();
    const key = Math.round(rect.top);
    const line = lines.get(key);
    if (line) {
      line.text.push(match[0]);
    } else {
      lines.set(key, { text: [match[0]], rect });
    }
  }
  for (const line of lines.values()) {
    place(line.text.join(' '), line.rect);
  }
}

/**
 * A copy of an `<svg>` placed where it is drawn inside the chart, with every element's
 * computed paint written in as attributes, and classes, styles and CSS variables removed.
 */
function copySvg(source: SVGSVGElement, origin: DOMRect): SVGElement {
  // Measure the layout box without a CSS transform (a turned ring, a mirrored RTL plot),
  // then apply the transform around its origin.
  const style = getComputedStyle(source);
  const transform = style.transform;
  let rect: DOMRect;
  if (transform && transform !== 'none') {
    const previous = source.style.transform;
    source.style.transform = 'none';
    rect = source.getBoundingClientRect();
    source.style.transform = previous;
  } else {
    rect = source.getBoundingClientRect();
  }
  const copy = source.cloneNode(true) as SVGSVGElement;
  inlineStyles(source, copy);
  copy.removeAttribute('aria-hidden');
  copy.removeAttribute('focusable');
  copy.setAttribute('x', round(rect.left - origin.left));
  copy.setAttribute('y', round(rect.top - origin.top));
  copy.setAttribute('width', round(rect.width));
  copy.setAttribute('height', round(rect.height));
  if (style.overflow === 'visible') {
    copy.setAttribute('overflow', 'visible');
  }
  if (!transform || transform === 'none') {
    return copy;
  }
  const [ox, oy] = style.transformOrigin
    .split(' ')
    .map((v) => parseFloat(v) || 0);
  const cx = rect.left - origin.left + ox;
  const cy = rect.top - origin.top + oy;
  const group = document.createElementNS(SVG_NS, 'g');
  group.setAttribute(
    'transform',
    `translate(${round(cx)} ${round(cy)}) ${matrixOf(transform)} translate(${round(-cx)} ${round(-cy)})`,
  );
  group.appendChild(copy);
  return group;
}

function inlineStyles(source: Element, copy: Element): void {
  const sources = [source, ...Array.from(source.querySelectorAll('*'))];
  const copies = [copy, ...Array.from(copy.querySelectorAll('*'))];
  const drop: Element[] = [];
  sources.forEach((from, i) => {
    const to = copies[i];
    const style = getComputedStyle(from);
    if (
      from !== source &&
      (style.display === 'none' || style.visibility === 'hidden')
    ) {
      drop.push(to);
      return;
    }
    for (const attr of Array.from(to.attributes)) {
      if (
        attr.name === 'class' ||
        attr.name === 'style' ||
        attr.name.startsWith('_ng') ||
        // Written again below from the computed style, which resolves var() and currentcolor.
        (SVG_PROPERTIES as readonly string[]).includes(attr.name)
      ) {
        to.removeAttribute(attr.name);
      }
    }
    const parent = from === source ? null : from.parentElement;
    const parentStyle = parent ? getComputedStyle(parent) : null;
    for (const property of SVG_PROPERTIES) {
      if (STOP_PROPERTIES.has(property) && from.localName !== 'stop') {
        continue;
      }
      let value = style.getPropertyValue(property).trim();
      if (!value) {
        continue;
      }
      if (INHERITED.has(property) && parentStyle) {
        // Inherited paint and fonts are written where they change, not on every element.
        if (parentStyle.getPropertyValue(property).trim() === value) {
          continue;
        }
      } else if (SVG_DEFAULTS[property]?.includes(value)) {
        continue;
      }
      if (from === source && !INHERITED.has(property)) {
        continue;
      }
      if (COLOR_PROPERTIES.has(property)) {
        value = paint(value);
      } else if (property === 'font-size' || property === 'stroke-width') {
        value = value.replace(/px$/, '');
      }
      to.setAttribute(property, value);
    }
    const transform = style.transform;
    if (from !== source && transform && transform !== 'none') {
      // CSS transforms on shapes (a slice pulled out, a growing bar) stay as CSS.
      to.setAttribute(
        'style',
        `transform: ${transform}; transform-origin: ${style.transformOrigin}; transform-box: ${style.getPropertyValue('transform-box')}`,
      );
    }
  });
  for (const element of drop) {
    element.remove();
  }
  // Angular leaves comment nodes behind for control flow.
  const walker = document.createTreeWalker(copy, NodeFilter.SHOW_COMMENT);
  const comments: Node[] = [];
  while (walker.nextNode()) {
    comments.push(walker.currentNode);
  }
  for (const comment of comments) {
    comment.parentNode?.removeChild(comment);
  }
}

/** `matrix(a, b, c, d, e, f)` from a computed CSS transform, in SVG attribute form. */
function matrixOf(transform: string): string {
  const inner = transform.slice(
    transform.indexOf('(') + 1,
    transform.lastIndexOf(')'),
  );
  const values = inner.split(',').map((v) => Number(v.trim()) || 0);
  if (transform.startsWith('matrix3d') && values.length === 16) {
    // A 2D transform written as 3D: take the 2D part.
    return `matrix(${[values[0], values[1], values[4], values[5], values[12], values[13]].map(round).join(' ')})`;
  }
  return `matrix(${values.slice(0, 6).map(round).join(' ')})`;
}

function radiusOf(value: string, rect: DOMRect): number {
  if (value.endsWith('%')) {
    return (Math.min(rect.width, rect.height) * parseFloat(value)) / 100;
  }
  return Math.min(parseFloat(value) || 0, rect.width / 2, rect.height / 2);
}

function transformText(text: string, transform: string): string {
  if (transform === 'uppercase') {
    return text.toUpperCase();
  }
  if (transform === 'lowercase') {
    return text.toLowerCase();
  }
  return text;
}

/** The first non-transparent background from `element` up, or white. */
function backgroundOf(element: HTMLElement): string {
  for (
    let node: HTMLElement | null = element;
    node;
    node = node.parentElement
  ) {
    const color = visibleColor(getComputedStyle(node).backgroundColor);
    if (color) {
      return color;
    }
  }
  return 'rgb(255, 255, 255)';
}

function paint(value: string): string {
  if (value === 'none' || value.startsWith('url(')) {
    return value.replace(/url\("?(#[^")]+)"?\)/, 'url($1)');
  }
  return toRgb(value);
}

/** The colour as `rgb()`, or null when it is fully transparent. */
function visibleColor(value: string): string | null {
  if (!value || value === 'transparent') {
    return null;
  }
  const rgb = toRgb(value);
  return rgb.startsWith('rgba') && /,\s*0\)$/.test(rgb) ? null : rgb;
}

let probe: CanvasRenderingContext2D | null | undefined;
const colors = new Map<string, string>();

/**
 * Any CSS colour (oklch, color-mix, a named colour) as `rgb()` or `rgba()`, by painting
 * one pixel with it. Vector editors and older viewers read rgb only.
 */
function toRgb(value: string): string {
  const known = colors.get(value);
  if (known) {
    return known;
  }
  if (probe === undefined) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    probe = canvas.getContext('2d', { willReadFrequently: true });
  }
  if (!probe) {
    return value;
  }
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = 'rgba(0, 0, 0, 0)';
  probe.fillStyle = value;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  const result =
    a === 255
      ? `rgb(${r}, ${g}, ${b})`
      : a === 0
        ? 'rgba(0, 0, 0, 0)'
        : `rgba(${r}, ${g}, ${b}, ${round(a / 255)})`;
  colors.set(value, result);
  return result;
}

const metricsCache = new Map<string, { ascent: number; descent: number }>();

/** Ascent and descent of a font, to put text on the same baseline as on screen. */
function fontMetrics(
  style: string,
  weight: string,
  size: number,
  family: string,
): { ascent: number; descent: number } {
  const font = `${style} ${weight} ${size}px ${family}`;
  const known = metricsCache.get(font);
  if (known) {
    return known;
  }
  const context = document.createElement('canvas').getContext('2d');
  let result = { ascent: size * 0.8, descent: size * 0.2 };
  if (context) {
    context.font = font;
    const measured = context.measureText('Hg');
    if (measured.fontBoundingBoxAscent) {
      result = {
        ascent: measured.fontBoundingBoxAscent,
        descent: measured.fontBoundingBoxDescent,
      };
    }
  }
  metricsCache.set(font, result);
  return result;
}

function round(value: number): string {
  return `${Math.round(value * 100) / 100}`;
}
