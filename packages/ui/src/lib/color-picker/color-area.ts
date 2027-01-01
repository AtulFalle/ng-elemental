import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  model,
  signal,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import { elIconPointer } from '../icon/icons';
import {
  formatColor,
  hsvToRgb,
  parseColor,
  rgbToHex,
  rgbToHsv,
  sameColor,
  type ElColorFormat,
  type ElHsv,
} from './color';

let nextColorAreaId = 0;

const START: ElHsv = { h: 0, s: 0, v: 0, a: 1 };

// The colour wheel's hue steps, for the hue slider's background.
const HUE_GRADIENT = `linear-gradient(to right, ${[0, 60, 120, 180, 240, 300, 360]
  .map((h) => `hsl(${h} 100% 50%)`)
  .join(', ')})`;

interface EyeDropperResult {
  readonly sRGBHex: string;
}
interface EyeDropperApi {
  open(): Promise<EyeDropperResult>;
}
type EyeDropperConstructor = new () => EyeDropperApi;

/**
 * The colour controls on the page: a saturation and brightness area, a hue slider, an
 * optional alpha slider, hex and RGB fields, swatches and an eyedropper where the browser
 * has one. `el-color-picker` shows the same controls in a popover.
 */
@Component({
  selector: 'el-color-area',
  imports: [ElIcon],
  templateUrl: './color-area.html',
  styleUrl: './color-area.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-color-area',
    '[class.el-color-area--disabled]': 'disabled()',
  },
})
export class ElColorArea {
  /** The colour in `format`, or `null`. Two-way with `[(value)]`. */
  readonly value = model<string | null>(null);
  /** How `value` is written: `#2563eb`, `rgb(37 99 235)` or `oklch(…)`. */
  readonly format = input<ElColorFormat>('hex');
  /** Shows the alpha slider; without it alpha stays 1. */
  readonly alpha = input(false, { transform: booleanAttribute });
  /** Colours offered as buttons under the fields, in any format `parseColor` reads. */
  readonly swatches = input<readonly string[]>([]);
  /** Shows the eyedropper button where the browser supports it. */
  readonly eyeDropper = input(true, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Name of the colour, used in the controls' labels, such as "Brand colour". */
  readonly label = input('Colour');

  protected readonly pointerIcon = elIconPointer;
  protected readonly id = `el-color-area-${nextColorAreaId++}`;
  protected readonly canPickFromScreen = signal(false);

  /** The colour being edited. Keeps the hue of greys, which the value cannot carry. */
  protected readonly hsv = linkedSignal<string | null, ElHsv>({
    source: () => this.value(),
    computation: (value, previous) => {
      const rgb = parseColor(value);
      if (!rgb) {
        return previous?.value ?? START;
      }
      if (previous && sameColor(rgb, hsvToRgb(previous.value))) {
        return previous.value;
      }
      return rgbToHsv(rgb, previous?.value.h ?? 0);
    },
  });

  protected readonly rgb = computed(() => hsvToRgb(this.hsv()));
  protected readonly hex = computed(() => rgbToHex({ ...this.rgb(), a: 1 }));
  protected readonly solid = computed(() => {
    const { r, g, b } = this.rgb();
    return `rgb(${r} ${g} ${b})`;
  });
  protected readonly hueColor = computed(() => `hsl(${this.hsv().h} 100% 50%)`);
  protected readonly areaBackground = computed(
    () =>
      `linear-gradient(to top, rgb(0 0 0), transparent), linear-gradient(to right, rgb(255 255 255), transparent), ${this.hueColor()}`,
  );
  protected readonly hueGradient = HUE_GRADIENT;
  protected readonly alphaGradient = computed(() => {
    const { r, g, b } = this.rgb();
    return `linear-gradient(to right, rgb(${r} ${g} ${b} / 0), rgb(${r} ${g} ${b}))`;
  });

  protected readonly saturation = computed(() => Math.round(this.hsv().s * 100));
  protected readonly brightness = computed(() => Math.round(this.hsv().v * 100));
  protected readonly hue = computed(() => Math.round(this.hsv().h));
  protected readonly opacity = computed(() => Math.round(this.hsv().a * 100));
  protected readonly areaText = computed(
    () => `Saturation ${this.saturation()}%, brightness ${this.brightness()}%`,
  );

  /** Text in the hex field while it is being typed. */
  protected readonly hexText = linkedSignal(() => this.hex());
  protected readonly hexInvalid = signal(false);

  protected readonly swatchList = computed(() =>
    this.swatches()
      .map((text) => ({ text, rgb: parseColor(text) }))
      .filter((s) => s.rgb !== null),
  );

  constructor() {
    afterNextRender(() => {
      this.canPickFromScreen.set(typeof window !== 'undefined' && 'EyeDropper' in window);
    });
  }

  protected isCurrent(swatch: { rgb: ReturnType<typeof parseColor> }): boolean {
    return sameColor(swatch.rgb, { ...this.rgb(), a: swatch.rgb?.a ?? 1 });
  }

  // ── Area ─────────────────────────────────────────────────────────────

  protected onAreaPointer(event: PointerEvent): void {
    if (this.disabled() || (event.type === 'pointermove' && !this.dragging(event))) {
      return;
    }
    const el = event.currentTarget as HTMLElement;
    if (event.type === 'pointerdown') {
      el.setPointerCapture?.(event.pointerId);
      el.focus();
      event.preventDefault();
    }
    const box = el.getBoundingClientRect();
    const s = clamp01((event.clientX - box.left) / box.width);
    const v = 1 - clamp01((event.clientY - box.top) / box.height);
    this.set({ ...this.hsv(), s, v });
  }

  protected onAreaKeydown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }
    const step = event.shiftKey ? 0.1 : 0.01;
    const hsv = this.hsv();
    let { s, v } = hsv;
    switch (event.key) {
      case 'ArrowRight':
        s += step;
        break;
      case 'ArrowLeft':
        s -= step;
        break;
      case 'ArrowUp':
        v += step;
        break;
      case 'ArrowDown':
        v -= step;
        break;
      case 'PageUp':
        v += 0.1;
        break;
      case 'PageDown':
        v -= 0.1;
        break;
      case 'Home':
        s = 0;
        break;
      case 'End':
        s = 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.set({ ...hsv, s: roundStep(s), v: roundStep(v) });
  }

  // ── Sliders ──────────────────────────────────────────────────────────

  protected onSliderPointer(event: PointerEvent, channel: 'h' | 'a'): void {
    if (this.disabled() || (event.type === 'pointermove' && !this.dragging(event))) {
      return;
    }
    const el = event.currentTarget as HTMLElement;
    if (event.type === 'pointerdown') {
      el.setPointerCapture?.(event.pointerId);
      el.focus();
      event.preventDefault();
    }
    const box = el.getBoundingClientRect();
    const t = clamp01((event.clientX - box.left) / box.width);
    this.set(channel === 'h' ? { ...this.hsv(), h: t * 360 } : { ...this.hsv(), a: t });
  }

  protected onSliderKeydown(event: KeyboardEvent, channel: 'h' | 'a'): void {
    if (this.disabled()) {
      return;
    }
    const max = channel === 'h' ? 360 : 1;
    const unit = channel === 'h' ? 1 : 0.01;
    const step = (event.shiftKey ? 10 : 1) * unit;
    const hsv = this.hsv();
    let value = channel === 'h' ? hsv.h : hsv.a;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        value += step;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        value -= step;
        break;
      case 'PageUp':
        value += 10 * unit;
        break;
      case 'PageDown':
        value -= 10 * unit;
        break;
      case 'Home':
        value = 0;
        break;
      case 'End':
        value = max;
        break;
      default:
        return;
    }
    event.preventDefault();
    value = Math.min(max, Math.max(0, Math.round(value / unit) * unit));
    this.set(channel === 'h' ? { ...hsv, h: value } : { ...hsv, a: value });
  }

  // ── Fields ───────────────────────────────────────────────────────────

  protected onHexInput(event: Event): void {
    this.hexText.set((event.target as HTMLInputElement).value);
    this.hexInvalid.set(false);
  }

  /** Reads the hex field; text that is not a hex colour stays, marked invalid. */
  protected commitHex(): void {
    const text = this.hexText().trim();
    const rgb = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(text) ? parseColor(text) : null;
    if (!rgb) {
      this.hexInvalid.set(text !== this.hex());
      return;
    }
    this.hexInvalid.set(false);
    this.set(rgbToHsv({ ...rgb, a: this.hsv().a }, this.hsv().h));
    this.hexText.set(this.hex());
  }

  protected onChannel(event: Event, channel: 'r' | 'g' | 'b'): void {
    const input = event.target as HTMLInputElement;
    const n = Number(input.value);
    if (input.value.trim() === '' || !Number.isFinite(n)) {
      return;
    }
    const value = Math.min(255, Math.max(0, Math.round(n)));
    this.set(rgbToHsv({ ...this.rgb(), [channel]: value }, this.hsv().h));
  }

  protected onChannelBlur(event: Event, channel: 'r' | 'g' | 'b'): void {
    (event.target as HTMLInputElement).value = String(this.rgb()[channel]);
  }

  // ── Swatches and eyedropper ──────────────────────────────────────────

  protected pickSwatch(text: string): void {
    const rgb = parseColor(text);
    if (rgb) {
      this.set(rgbToHsv(this.alpha() ? rgb : { ...rgb, a: 1 }, this.hsv().h));
    }
  }

  protected async pickFromScreen(): Promise<void> {
    const Dropper = (window as unknown as { EyeDropper?: EyeDropperConstructor }).EyeDropper;
    if (!Dropper) {
      return;
    }
    try {
      const result = await new Dropper().open();
      const rgb = parseColor(result.sRGBHex);
      if (rgb) {
        this.set(rgbToHsv({ ...rgb, a: this.hsv().a }, this.hsv().h));
      }
    } catch {
      // Escape cancels the eyedropper; nothing changes.
    }
  }

  private set(next: ElHsv): void {
    const hsv = this.alpha() ? next : { ...next, a: 1 };
    this.hsv.set(hsv);
    this.value.set(formatColor(hsvToRgb(hsv), this.format()));
  }

  private dragging(event: PointerEvent): boolean {
    const el = event.currentTarget as HTMLElement;
    return !!el.hasPointerCapture?.(event.pointerId);
  }
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function roundStep(value: number): number {
  return clamp01(Math.round(value * 100) / 100);
}
