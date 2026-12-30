import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
} from '@angular/core';

/** Colour role of watermark text. */
export type ElWatermarkColor = 'neutral' | 'primary' | 'info' | 'error';

/** Size of one tile in CSS pixels, and where each copy of the mark is centred in it. */
export interface ElWatermarkTile {
  readonly width: number;
  readonly height: number;
  /** Width and height of the mark before it is rotated. */
  readonly markWidth: number;
  readonly markHeight: number;
  /** Centres of the copies drawn in one tile: the second row is shifted half a tile, so copies are staggered. */
  readonly centres: readonly (readonly [number, number])[];
}

/** Line height of watermark text, as a multiple of the font size. */
export const EL_WATERMARK_LINE_HEIGHT = 1.4;

/**
 * Lays out one tile: the mark rotated by `angle` degrees, plus `gap` pixels of space
 * across and down. A tile holds two rows, the second shifted by half a tile.
 */
export function watermarkTile(
  markWidth: number,
  markHeight: number,
  angle: number,
  gap: readonly [number, number],
): ElWatermarkTile {
  const radians = (angle * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  // Rounded to a millionth so cos(90°) and the like do not add a stray pixel.
  const round = (value: number) => Math.round(value * 1e6) / 1e6;
  const boxWidth = round(markWidth * cos + markHeight * sin);
  const boxHeight = round(markWidth * sin + markHeight * cos);
  const width = Math.max(1, Math.ceil(boxWidth + Math.max(0, gap[0])));
  const row = Math.max(1, Math.ceil(boxHeight + Math.max(0, gap[1])));
  return {
    width,
    height: row * 2,
    markWidth,
    markHeight,
    centres: [
      [width / 2, row / 2],
      [0, row * 1.5],
      [width, row * 1.5],
    ],
  };
}

/** `[x, y]` from one number for both, or a pair. Negative gaps count as 0. */
export function watermarkGap(
  gap: number | readonly number[],
): [number, number] {
  const pair = typeof gap === 'number' ? [gap, gap] : gap;
  const x = Number(pair[0]);
  const y = Number(pair[1] ?? pair[0]);
  return [
    Number.isFinite(x) ? Math.max(0, x) : 0,
    Number.isFinite(y) ? Math.max(0, y) : 0,
  ];
}

const MAX_PIXEL_RATIO = 3;

/**
 * Layout of the layer. It is written inline because the layer is created outside the
 * template, where component styles do not reach, and so a removed stylesheet cannot hide it.
 */
const LAYER_BASE = [
  'position: absolute',
  'inset: 0',
  'pointer-events: none',
  'user-select: none',
  'background-repeat: repeat',
  '-webkit-mask-repeat: repeat',
  'mask-repeat: repeat',
  '-webkit-print-color-adjust: exact',
  'print-color-adjust: exact',
].join('; ');

/**
 * Tiles text or an image over its content, for confidential screens and drafts.
 *
 * The mark is drawn once on a canvas, in the page's own `--el-font-sans`, and laid over the
 * content as a repeating mask filled with a colour role, so it follows dark mode without a
 * redraw. The layer ignores the pointer, is hidden from screen readers and prints with the
 * page. If the layer is removed or its style changed, for example in devtools, it is put back.
 */
@Component({
  selector: 'el-watermark',
  template: '<ng-content />',
  styleUrl: './watermark.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-watermark',
  },
})
export class ElWatermark {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Text to repeat. An array, or a string with line breaks, gives one line each. */
  readonly text = input<string | readonly string[]>('');
  /**
   * URL of an image to repeat instead of text, drawn in its own colours. Rotation needs a
   * same-origin image or one served with CORS headers; other images repeat unrotated.
   */
  readonly image = input('');
  /** Width of the image in CSS pixels. */
  readonly imageWidth = input(120);
  /** Height of the image in CSS pixels. Unset, it keeps the image's aspect ratio. */
  readonly imageHeight = input<number | undefined>(undefined);
  /** Rotation in degrees. Negative turns counter-clockwise, so text rises to the right. */
  readonly angle = input(-22);
  /** Space between marks in CSS pixels: one number, or `[across, down]`. */
  readonly gap = input<number | readonly number[]>([96, 72]);
  /** Opacity of the layer, from 0 to 1. */
  readonly opacity = input(0.12);
  /** Font size of the text in CSS pixels. */
  readonly fontSize = input(14);
  readonly fontWeight = input(500);
  /** Colour role of the text. Images keep their own colours. */
  readonly color = input<ElWatermarkColor>('neutral');
  /** Stacking order of the layer over the content. */
  readonly zIndex = input(10);

  /** The lines of text, without empty ones. */
  readonly lines = computed(() => {
    const text = this.text();
    const lines = typeof text === 'string' ? text.split(/\r?\n/) : [...text];
    return lines.map((line) => line.trim()).filter(Boolean);
  });

  private layer: HTMLElement | null = null;
  private layerStyle = '';
  private observer: MutationObserver | null = null;
  private drawId = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.layer = this.host.ownerDocument.createElement('div');
      this.observer = new MutationObserver(() => this.restore());
      this.observer.observe(this.host, { childList: true });
      this.draw();
      // Redraw once web fonts have loaded, so text uses the page font, not a fallback.
      this.host.ownerDocument.fonts?.ready.then(() => this.draw());
    });

    effect(() => {
      // Track every input the drawing reads.
      this.lines();
      this.image();
      this.imageWidth();
      this.imageHeight();
      this.angle();
      this.gap();
      this.opacity();
      this.fontSize();
      this.fontWeight();
      this.color();
      this.zIndex();
      if (this.layer) {
        this.draw();
      }
    });

    destroyRef.onDestroy(() => {
      this.drawId++;
      this.observer?.disconnect();
      this.layerObserver?.disconnect();
      this.layer?.remove();
    });
  }

  private draw(): void {
    const id = ++this.drawId;
    const lines = this.lines();
    const image = this.image();
    if (!image && lines.length === 0) {
      this.apply('');
      return;
    }
    if (image) {
      this.drawImage(id, image);
    } else {
      this.drawText(lines);
    }
  }

  private drawText(lines: readonly string[]): void {
    const doc = this.host.ownerDocument;
    const canvas = doc.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }
    const styles = getComputedStyle(this.host);
    const family =
      styles.getPropertyValue('--el-font-sans').trim() || styles.fontFamily;
    const size = Math.max(1, Number(this.fontSize()) || 14);
    const font = `${this.fontWeight()} ${size}px ${family}`;
    context.font = font;
    const lineHeight = size * EL_WATERMARK_LINE_HEIGHT;
    const width = Math.ceil(
      Math.max(...lines.map((line) => context.measureText(line).width)),
    );
    const height = Math.ceil(lines.length * lineHeight);
    const tile = watermarkTile(
      width,
      height,
      this.angle(),
      watermarkGap(this.gap()),
    );

    const ratio = this.pixelRatio();
    canvas.width = Math.ceil(tile.width * ratio);
    canvas.height = Math.ceil(tile.height * ratio);
    context.scale(ratio, ratio);
    context.font = font;
    context.fillStyle = '#000';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    for (const [x, y] of tile.centres) {
      context.save();
      context.translate(x, y);
      context.rotate((this.angle() * Math.PI) / 180);
      lines.forEach((line, index) => {
        context.fillText(
          line,
          0,
          (index - (lines.length - 1) / 2) * lineHeight,
        );
      });
      context.restore();
    }

    const url = `url("${canvas.toDataURL('image/png')}")`;
    const sizeValue = `${tile.width}px ${tile.height}px`;
    this.apply(
      [
        `-webkit-mask-image: ${url}`,
        `mask-image: ${url}`,
        `-webkit-mask-size: ${sizeValue}`,
        `mask-size: ${sizeValue}`,
        `background-color: var(--el-color-${this.colorRole()})`,
      ].join('; '),
    );
  }

  private drawImage(id: number, src: string): void {
    const doc = this.host.ownerDocument;
    const img = doc.createElement('img');
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      if (id !== this.drawId) {
        return;
      }
      const width = Math.max(1, Number(this.imageWidth()) || 120);
      const height =
        this.imageHeight() ??
        (img.naturalWidth
          ? (width * img.naturalHeight) / img.naturalWidth
          : width);
      const tile = watermarkTile(
        width,
        height,
        this.angle(),
        watermarkGap(this.gap()),
      );
      const canvas = doc.createElement('canvas');
      const context = canvas.getContext('2d');
      const ratio = this.pixelRatio();
      let url = '';
      if (context) {
        canvas.width = Math.ceil(tile.width * ratio);
        canvas.height = Math.ceil(tile.height * ratio);
        context.scale(ratio, ratio);
        for (const [x, y] of tile.centres) {
          context.save();
          context.translate(x, y);
          context.rotate((this.angle() * Math.PI) / 180);
          context.drawImage(img, -width / 2, -height / 2, width, height);
          context.restore();
        }
        try {
          url = canvas.toDataURL('image/png');
        } catch {
          // A cross-origin image without CORS taints the canvas: repeat it unrotated instead.
          url = '';
        }
      }
      const background = url
        ? `background-image: url("${url}"); background-size: ${tile.width}px ${tile.height}px`
        : `background-image: url("${encodeURI(src)}"); background-size: ${width}px ${height}px`;
      this.apply(background);
    };
    img.onerror = () => {
      if (id === this.drawId) {
        this.apply('');
      }
    };
    img.src = src;
  }

  private colorRole(): string {
    const color = this.color();
    return color === 'neutral' ? 'on-surface' : color;
  }

  private pixelRatio(): number {
    const ratio = this.host.ownerDocument.defaultView?.devicePixelRatio ?? 1;
    return Math.min(MAX_PIXEL_RATIO, Math.max(1, ratio));
  }

  /** Writes the layer's style, or takes the layer away when there is nothing to draw. */
  private apply(paint: string): void {
    const layer = this.layer;
    if (!layer) {
      return;
    }
    if (!paint) {
      this.layerStyle = '';
      layer.remove();
      return;
    }
    const opacity = Math.min(1, Math.max(0, Number(this.opacity())));
    this.layerStyle = [
      LAYER_BASE,
      paint,
      `opacity: ${Number.isFinite(opacity) ? opacity : 0.12}`,
      `z-index: ${Math.round(Number(this.zIndex()) || 0)}`,
    ].join('; ');
    this.restore();
  }

  /** Puts the layer back as it should be: attached, with its class, attributes and style. */
  private restore(): void {
    const layer = this.layer;
    if (!layer || !this.layerStyle) {
      return;
    }
    this.layerObserver?.disconnect();
    if (layer.className !== 'el-watermark__layer') {
      layer.className = 'el-watermark__layer';
    }
    if (layer.getAttribute('aria-hidden') !== 'true') {
      layer.setAttribute('aria-hidden', 'true');
    }
    for (const name of layer.getAttributeNames()) {
      if (name !== 'class' && name !== 'aria-hidden' && name !== 'style') {
        layer.removeAttribute(name);
      }
    }
    if (layer.getAttribute('style') !== this.layerStyle) {
      layer.setAttribute('style', this.layerStyle);
    }
    if (layer.textContent) {
      layer.textContent = '';
    }
    if (layer.parentNode !== this.host) {
      this.host.appendChild(layer);
    }
    this.watchLayer(layer);
  }

  private layerObserver: MutationObserver | null = null;

  private watchLayer(layer: HTMLElement): void {
    if (!this.layerObserver) {
      this.layerObserver = new MutationObserver(() => this.restore());
    }
    this.layerObserver.observe(layer, {
      attributes: true,
      childList: true,
      characterData: true,
      subtree: true,
    });
  }
}
