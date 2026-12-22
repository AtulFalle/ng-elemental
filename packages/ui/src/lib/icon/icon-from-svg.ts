import type { ElIconData, ElIconShape } from './icon-data';

export interface ElIconFromSvgOptions {
  /** Flip the icon in right-to-left text. */
  readonly mirror?: boolean;
}

interface Paint {
  readonly fill: string;
  readonly stroke: string;
  readonly strokeWidth: string;
  readonly fillRule: string;
}

/** Elements whose content is never drawn, or must never run. */
const SKIPPED = new Set([
  'clippath',
  'defs',
  'desc',
  'filter',
  'foreignobject',
  'lineargradient',
  'marker',
  'mask',
  'metadata',
  'pattern',
  'radialgradient',
  'script',
  'style',
  'symbol',
  'text',
  'title',
]);

const TAG = /<(\/?)([a-z][\w:.-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/gi;
const ATTRIBUTE = /([a-z][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const PATH_DATA = /^[\s\d.,+\-eEaAcChHlLmMqQsStTvVzZ]+$/;

/**
 * Turns the text of an SVG file into icon data. Only the geometry is read: scripts,
 * event handlers, styles, links and everything else in the file are dropped. The
 * icon gets one colour, that of the text around it.
 *
 * Works without a DOM, so also on the server and in a build script.
 */
export function elIconFromSvg(
  name: string,
  svg: string,
  options: ElIconFromSvgOptions = {},
): ElIconData {
  const source = svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '');
  if (/\stransform\s*=/i.test(source)) {
    console.warn(
      `el-icon: the SVG of "${name}" uses transform, which is not supported. ` +
        'Export it with flattened transforms.',
    );
  }
  const shapes: ElIconShape[] = [];
  const open: Paint[] = [];
  let viewBox: ElIconData['viewBox'];
  let strokeWidth: number | undefined;
  let skipped = '';
  let depth = 0;

  for (const [, closing, tag, rest, selfClosing] of source.matchAll(TAG)) {
    const element = tag.toLowerCase();

    if (skipped) {
      if (element === skipped && !selfClosing) {
        depth += closing ? -1 : 1;
        if (depth === 0) {
          skipped = '';
        }
      }
      continue;
    }
    if (closing) {
      if (element === 'svg' || element === 'g') {
        open.pop();
      }
      continue;
    }
    if (SKIPPED.has(element)) {
      if (!selfClosing) {
        skipped = element;
        depth = 1;
      }
      continue;
    }

    const attributes = readAttributes(rest);
    const paint = readPaint(attributes, open[open.length - 1]);

    if (element === 'svg' || element === 'g') {
      if (element === 'svg' && !viewBox) {
        viewBox = readViewBox(attributes);
      }
      if (!selfClosing) {
        open.push(paint);
      }
      continue;
    }

    const geometry = readShape(element, attributes);
    const fill = paint.fill !== 'none';
    const stroke = paint.stroke !== 'none';
    if (!geometry || (!fill && !stroke)) {
      continue;
    }
    if (stroke) {
      strokeWidth ??= number(paint.strokeWidth, 1);
    }
    shapes.push({
      ...geometry,
      ...(fill ? { fill } : {}),
      ...(stroke ? {} : { stroke }),
      ...(fill && paint.fillRule === 'evenodd' ? { evenOdd: true } : {}),
    });
  }

  return {
    name,
    shapes,
    ...(viewBox ? { viewBox } : {}),
    ...(strokeWidth === undefined ? {} : { strokeWidth }),
    ...(options.mirror ? { mirror: true } : {}),
  };
}

/** Several SVG files at once, with the names of the icons as keys. */
export function elIconsFromSvg(
  files: Readonly<Record<string, string>>,
): ElIconData[] {
  return Object.entries(files).map(([name, svg]) => elIconFromSvg(name, svg));
}

type Attributes = ReadonlyMap<string, string>;

function readAttributes(text: string): Attributes {
  const attributes = new Map<string, string>();
  for (const [, name, double, single] of text.matchAll(ATTRIBUTE)) {
    attributes.set(name.toLowerCase(), (double ?? single ?? '').trim());
  }
  // `style="fill: none"` counts more than `fill="none"`, as in a browser.
  for (const rule of (attributes.get('style') ?? '').split(';')) {
    const [property, value] = rule.split(':');
    if (value) {
      attributes.set(property.trim().toLowerCase(), value.trim());
    }
  }
  return attributes;
}

function readPaint(attributes: Attributes, parent?: Paint): Paint {
  const read = (name: string, inherited: string): string => {
    const value = attributes.get(name);
    return value && value !== 'inherit' ? value : inherited;
  };
  const hidden =
    attributes.get('display') === 'none' ||
    attributes.get('visibility') === 'hidden';
  return {
    fill: hidden ? 'none' : visible(read('fill', parent?.fill ?? 'black')),
    stroke: hidden ? 'none' : visible(read('stroke', parent?.stroke ?? 'none')),
    strokeWidth: read('stroke-width', parent?.strokeWidth ?? '1'),
    fillRule: read('fill-rule', parent?.fillRule ?? 'nonzero'),
  };
}

function visible(colour: string): string {
  return colour === 'transparent' ? 'none' : colour;
}

function readViewBox(attributes: Attributes): ElIconData['viewBox'] {
  const box = (attributes.get('viewbox') ?? '')
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number);
  if (
    box.length === 4 &&
    box.every(Number.isFinite) &&
    box[2] > 0 &&
    box[3] > 0
  ) {
    return [box[0], box[1], box[2], box[3]];
  }
  const width = number(attributes.get('width'), 24);
  const height = number(attributes.get('height'), 24);
  return width > 0 && height > 0 ? [0, 0, width, height] : undefined;
}

function readShape(
  element: string,
  attributes: Attributes,
): ElIconShape | null {
  const get = (name: string): number => number(attributes.get(name), 0);

  switch (element) {
    case 'path': {
      const path = attributes.get('d') ?? '';
      return PATH_DATA.test(path) ? { path } : null;
    }
    case 'circle':
      return { circle: [get('cx'), get('cy'), get('r')] };
    case 'ellipse': {
      const [cx, cy, rx, ry] = [get('cx'), get('cy'), get('rx'), get('ry')];
      const arc = `A${rx} ${ry} 0 1 0`;
      return {
        path: `M${cx - rx} ${cy}${arc} ${cx + rx} ${cy}${arc} ${cx - rx} ${cy}Z`,
      };
    }
    case 'rect':
      return {
        rect: [
          get('x'),
          get('y'),
          get('width'),
          get('height'),
          number(attributes.get('rx') ?? attributes.get('ry'), 0),
        ],
      };
    case 'line':
      return { path: `M${get('x1')} ${get('y1')} ${get('x2')} ${get('y2')}` };
    case 'polyline':
    case 'polygon': {
      const points = attributes.get('points') ?? '';
      return PATH_DATA.test(points)
        ? { path: `M${points}${element === 'polygon' ? 'Z' : ''}` }
        : null;
    }
    default:
      return null;
  }
}

function number(value: string | undefined, fallback: number): number {
  const parsed = Number.parseFloat(value ?? '');
  return Number.isFinite(parsed) ? parsed : fallback;
}
