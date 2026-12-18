import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { ElMotion, elInViewport, elRafLoop } from '../motion/motion';

export type ElCountUpFormat = 'number' | 'compact' | 'currency' | 'percent';
export type ElCountUpEasing = 'standard' | 'decelerate' | 'linear';
export type ElCountUpTrigger = 'mount' | 'in-view' | 'manual';

/**
 * A CSS `cubic-bezier()` as a function of progress, so the count follows the
 * same curves as the `--el-ease-*` tokens. Solves x(t) = p with Newton steps,
 * falling back to bisection where the slope is flat.
 */
function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): (p: number) => number {
  const at = (t: number, a: number, b: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  const slope = (t: number, a: number, b: number) =>
    3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  return (p) => {
    if (p <= 0 || p >= 1) {
      return p <= 0 ? 0 : 1;
    }
    let t = p;
    for (let i = 0; i < 6; i++) {
      const d = slope(t, x1, x2);
      if (Math.abs(d) < 1e-6) {
        break;
      }
      t -= (at(t, x1, x2) - p) / d;
    }
    if (t < 0 || t > 1 || Math.abs(at(t, x1, x2) - p) > 1e-4) {
      let lo = 0;
      let hi = 1;
      t = p;
      for (let i = 0; i < 30; i++) {
        if (at(t, x1, x2) < p) {
          lo = t;
        } else {
          hi = t;
        }
        t = (lo + hi) / 2;
      }
    }
    return at(t, y1, y2);
  };
}

// Same control points as --el-ease-standard and --el-ease-decelerate.
const EASINGS: Record<ElCountUpEasing, (p: number) => number> = {
  standard: cubicBezier(0.2, 0, 0, 1),
  decelerate: cubicBezier(0, 0, 0, 1),
  linear: (p) => p,
};

/** Digits after the decimal point, ignoring float noise (0.1 + 0.2). */
function decimals(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const text = String(Number(value.toPrecision(12)));
  const dot = text.indexOf('.');
  return dot < 0 || text.includes('e')
    ? 0
    : Math.min(text.length - dot - 1, 20);
}

/**
 * A number that counts from `from` to `to` when it is shown, formatted with
 * `Intl.NumberFormat` (locale, currency, percent, compact).
 *
 * Frames are written straight to the text node, so change detection does not
 * run per frame. The width is reserved from the formatted start and end values
 * and digits are tabular, so the surrounding layout does not move. Screen
 * readers read the final value once; reduced motion and the server show it
 * immediately.
 */
@Component({
  selector: 'el-count-up',
  templateUrl: './count-up.html',
  styleUrl: './count-up.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-count-up',
    '[class.el-count-up--playing]': 'state() === "playing"',
  },
})
export class ElCountUp {
  /** The value to end on. */
  readonly to = input.required<number>();
  /** The value to start from. */
  readonly from = input(0);
  /** Length of one count, in ms. */
  readonly duration = input(1000);
  /** `standard` and `decelerate` follow the matching `--el-ease-*` tokens. */
  readonly easing = input<ElCountUpEasing>('decelerate');
  /** BCP 47 locale for formatting. Defaults to the app's `LOCALE_ID`. */
  readonly locale = input<string>();
  /** Preset for `Intl.NumberFormat`. `currency` uses USD unless `formatOptions.currency` says otherwise. */
  readonly format = input<ElCountUpFormat>('number');
  /** Merged over the preset, e.g. `{ currency: 'INR' }` or `{ maximumFractionDigits: 1 }`. */
  readonly formatOptions = input<Intl.NumberFormatOptions>();
  /**
   * `mount` counts after the first render, `in-view` when the number scrolls
   * into view, `manual` only when `play()` is called.
   */
  readonly trigger = input<ElCountUpTrigger>('in-view');
  /** With `in-view`: count only the first time. Off, it counts again each time it enters. */
  readonly once = input(true, { transform: booleanAttribute });

  /** The count reached `to`. Emitted right away under reduced motion. */
  readonly finished = output<void>();

  private readonly motion = inject(ElMotion);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly appLocale = inject(LOCALE_ID);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly ticker =
    viewChild.required<ElementRef<HTMLElement>>('ticker');

  /**
   * `idle`: showing `to` (server, reduced motion, finished). `pending`:
   * showing `from`, waiting for the trigger. `playing`: frames running.
   */
  protected readonly state = signal<'idle' | 'pending' | 'playing'>('idle');
  /**
   * Text held while pending or playing, so a change to `to` mid-count does
   * not flash the end value before the next frame. Null shows `to`.
   */
  private readonly held = signal<string | null>(null);

  protected readonly formatter = computed(() => {
    const format = this.format();
    const options: Intl.NumberFormatOptions = { ...this.formatOptions() };
    const preset: Intl.NumberFormatOptions =
      format === 'compact'
        ? { notation: 'compact' }
        : format === 'currency'
          ? { style: 'currency', currency: 'USD' }
          : format === 'percent'
            ? { style: 'percent' }
            : {};
    // Show as many decimals as the values have, on every frame, so 0 → 4.5
    // does not jump between "2" and "2.37".
    if (
      (format === 'number' || format === 'percent') &&
      options.minimumFractionDigits === undefined &&
      options.maximumFractionDigits === undefined &&
      options.maximumSignificantDigits === undefined
    ) {
      const scale = format === 'percent' ? 100 : 1;
      const digits = Math.max(
        decimals(this.from() * scale),
        decimals(this.to() * scale),
      );
      preset.minimumFractionDigits = digits;
      preset.maximumFractionDigits = digits;
    }
    return new Intl.NumberFormat(this.locale() ?? this.appLocale, {
      ...preset,
      ...options,
    });
  });

  /** What screen readers read, and what the count ends on. */
  protected readonly finalText = computed(() =>
    this.formatter().format(this.to()),
  );
  protected readonly startText = computed(() =>
    this.formatter().format(this.from()),
  );
  protected readonly text = computed(() => this.held() ?? this.finalText());

  private readonly visible = elInViewport(this.host, { threshold: 0.4 });
  private readonly loop = elRafLoop((dt) => this.tick(dt), {
    host: this.host,
    autoStart: false,
  });

  private current = 0;
  private start = 0;
  private target = 0;
  private elapsed = 0;
  private played = false;

  constructor() {
    if (!this.browser) {
      return;
    }

    // Show `from` before the first paint when a count is coming; under
    // reduced motion jump to the end, even mid-count.
    effect(() => {
      const reduced = this.motion.reduced();
      untracked(() => {
        if (reduced) {
          this.complete(this.state() === 'playing');
        } else if (this.state() === 'idle' && !this.played) {
          this.current = this.from();
          this.held.set(this.startText());
          this.state.set('pending');
        }
      });
    });

    // A new `to` counts on from the number on screen.
    let first = true;
    effect(() => {
      const to = this.to();
      this.from();
      this.formatter();
      untracked(() => {
        if (first) {
          first = false;
          return;
        }
        const state = this.state();
        if (state === 'pending') {
          this.current = this.from();
          this.held.set(this.startText());
        } else if (state === 'playing') {
          if (to !== this.target) {
            this.retarget(to);
          }
        } else if (
          this.played &&
          !this.motion.reduced() &&
          to !== this.current
        ) {
          this.held.set(this.formatter().format(this.current));
          this.state.set('playing');
          this.retarget(to);
          this.loop.start();
        } else {
          this.current = to;
        }
      });
    });

    afterNextRender(() => {
      if (this.trigger() === 'mount') {
        this.play();
      }
    });

    effect(() => {
      if (this.trigger() !== 'in-view') {
        return;
      }
      const visible = this.visible();
      untracked(() => {
        if (visible && this.state() === 'pending') {
          this.play();
        } else if (!visible && !this.once() && this.played) {
          this.reset();
        }
      });
    });
  }

  /** Count from `from` to `to`. Under reduced motion, show `to` and emit `finished`. */
  play(): void {
    if (!this.browser) {
      return;
    }
    this.played = true;
    if (this.motion.reduced()) {
      this.complete(true);
      return;
    }
    this.current = this.from();
    this.held.set(this.startText());
    this.write(this.startText());
    this.state.set('playing');
    this.retarget(this.to());
    this.loop.start();
  }

  /** Stop and show `from` again, ready for the trigger or `play()`. */
  reset(): void {
    if (!this.browser || this.motion.reduced()) {
      return;
    }
    this.loop.stop();
    this.played = false;
    this.current = this.from();
    this.held.set(this.startText());
    this.write(this.startText());
    this.state.set('pending');
  }

  private retarget(to: number): void {
    this.start = this.current;
    this.target = to;
    this.elapsed = 0;
  }

  private tick(dt: number): void {
    this.elapsed += dt;
    const duration = Math.max(this.duration(), 0);
    const progress = duration === 0 ? 1 : Math.min(this.elapsed / duration, 1);
    if (progress >= 1) {
      this.complete(true);
      return;
    }
    this.current =
      this.start +
      (this.target - this.start) * EASINGS[this.easing()](progress);
    this.write(this.formatter().format(this.current));
  }

  /** Show `to` and stop. */
  private complete(emit: boolean): void {
    this.loop.stop();
    this.current = this.to();
    this.write(this.finalText());
    this.held.set(null);
    this.state.set('idle');
    if (emit) {
      this.finished.emit();
    }
  }

  /** Writes a frame without change detection; skips unchanged text. */
  private write(text: string): void {
    const node = this.ticker().nativeElement;
    if (node.textContent !== text) {
      node.textContent = text;
    }
  }
}
