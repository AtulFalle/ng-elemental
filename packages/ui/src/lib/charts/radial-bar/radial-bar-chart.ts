import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import {
  copyChartCsv,
  exportChartPng,
  exportChartSvg,
  type ElChartExportOptions,
} from '../core/chart-export';
import { chartColor } from '../core/scale';
import { elInViewport } from '../../motion/in-viewport';
import { ElMotion } from '../../motion/reduced-motion';

/** One bar of a radial bar chart. */
export interface ElRadialBar {
  readonly label: string;
  readonly value: number;
  /** Any CSS colour. Defaults to `chartColor(index)`. */
  readonly color?: string;
}

/** Formats a value for the legend and the centre. Gets the value and the max. */
export type ElRadialBarFormat = (value: number, max: number) => string;

/** Outer radius of the outermost bar, in SVG units of a 100 × 100 box. */
const OUTER = 50;
/** Radius kept free in the middle for the centre value. */
const HOLE = 20;
/** Widest a bar gets, in SVG units, so one or two bars do not turn chunky. */
const MAX_STROKE = 9;
/** Gap between two bars as a share of a bar's width. */
const GAP = 0.4;

let nextRadialId = 0;

interface DrawnBar {
  readonly label: string;
  readonly value: number;
  readonly color: string;
  readonly share: number;
  readonly r: number;
  /** `stroke-dasharray` on a circle with `pathLength="100"`; `null` hides the bar. */
  readonly dash: string | null;
  readonly offset: number;
  readonly valueText: string;
  readonly percentText: string;
}

/**
 * A few values against one maximum, as concentric bars that run clockwise from
 * the top: goals, quotas, completion. The first bar is the outermost, and its
 * value is written in the middle unless `centre` says otherwise. The legend
 * writes out every value; the arrow keys step through the bars.
 */
@Component({
  selector: 'el-radial-bar-chart',
  templateUrl: './radial-bar-chart.html',
  styleUrl: './radial-bar-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-radial-bar-chart',
    role: 'figure',
    '[attr.aria-label]': 'label()',
    '[class.el-radial-bar-chart--pending]': 'enter() === "pending"',
    '[class.el-radial-bar-chart--entering]': 'enter() === "entering"',
    '[class.el-radial-bar-chart--moves]': 'moves()',
    '(animationend)': 'onAnimationEnd($event)',
  },
})
export class ElRadialBarChart {
  private readonly exportHost = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(ElMotion);
  /** True once a fifth of the chart has been on screen. */
  private readonly seen = elInViewport(this.exportHost, { once: true, threshold: 0.2 });
  /** Set when the sweep has run or was skipped, so it never runs again. */
  private readonly entered = signal(false);
  /** The bars, from the outside in. Up to eight read well. Negative values count as 0. */
  readonly data = input.required<readonly ElRadialBar[]>();
  /** What the chart shows, e.g. "Quarter targets". The accessible name. */
  readonly label = input.required<string>();
  /** The value of a full ring. Values above it fill the ring. */
  readonly max = input(100, { transform: numberAttribute });
  /** Diameter in pixels. It shrinks to fit a narrow container. */
  readonly size = input(160, { transform: numberAttribute });
  /** Text in the middle. `null` (the default) shows the first bar's value; empty hides it. */
  readonly centre = input<string | null>(null);
  /** Smaller text under the centre, e.g. "of goal". */
  readonly centreLabel = input('');
  /** Shows the legend list. Hidden, it is still there for screen readers. */
  readonly legend = input(true, { transform: booleanAttribute });
  /** Formats values in the legend and the centre. Defaults to the share of `max` as a percentage. */
  readonly valueFormat = input<ElRadialBarFormat | null>(null);
  /** Index of the highlighted bar: the one under the pointer or keyboard focus. */
  readonly activeIndex = model<number | null>(null);
  /**
   * The first time a fifth of the chart is on screen, every bar sweeps in
   * clockwise from the top, once; after that, new values move the bars to
   * their new length. Off under reduced motion and on the server.
   */
  readonly animate = input(true, { transform: booleanAttribute });

  /**
   * The sweep: `pending` hides the bars until the chart is seen, `entering`
   * runs it, `done` draws them at once.
   */
  protected readonly enter = computed<'pending' | 'entering' | 'done'>(() => {
    if (this.entered() || !this.animate() || this.motion.reduced()) {
      return 'done';
    }
    return this.seen() ? 'entering' : 'pending';
  });

  /**
   * After the sweep, a bar moves from its old length to the new one (a CSS
   * transition, so a change mid-way starts from where the bar is).
   */
  protected readonly moves = computed(
    () => this.entered() && this.animate() && !this.motion.reduced(),
  );

  /** The host animation that marks the end of the sweep. */
  protected onAnimationEnd(event: AnimationEvent): void {
    // Encapsulated styles prefix keyframe names, so match the end of the name.
    if (
      event.target === this.exportHost.nativeElement &&
      event.animationName.endsWith('el-radial-bar-chart-entered')
    ) {
      this.entered.set(true);
    }
  }

  private readonly locale = inject(LOCALE_ID);

  protected readonly hintId = `el-radial-bar-chart-hint-${nextRadialId++}`;
  protected readonly announcement = signal('');

  private readonly percent = computed(
    () =>
      new Intl.NumberFormat(this.locale, {
        style: 'percent',
        maximumFractionDigits: 1,
      }),
  );

  private readonly number = computed(() => new Intl.NumberFormat(this.locale));

  private readonly safeMax = computed(() => {
    const max = this.max();
    return Number.isFinite(max) && max > 0 ? max : 100;
  });

  /** Width of every bar, in SVG units. */
  protected readonly strokeWidth = computed(() => {
    const count = Math.max(1, this.data().length);
    return Math.min(MAX_STROKE, (OUTER - HOLE) / (count * (1 + GAP) - GAP));
  });

  protected readonly bars = computed<DrawnBar[]>(() => {
    const max = this.safeMax();
    const stroke = this.strokeWidth();
    const format = this.valueFormat();
    const percent = this.percent();
    return this.data().map((bar, index) => {
      const value = Number.isFinite(bar.value) ? Math.max(0, bar.value) : 0;
      const share = Math.min(1, value / max);
      const r = OUTER - stroke / 2 - index * stroke * (1 + GAP);
      // Round ends reach half a stroke past each end of the dash.
      const cap = (stroke / 2 / (2 * Math.PI * r)) * 100;
      const drawn = Math.max(0, share * 100 - 2 * cap);
      return {
        label: bar.label,
        value,
        color: bar.color || chartColor(index),
        share: value / max,
        r,
        dash: value > 0 ? `${drawn} ${100 - drawn}` : null,
        offset: -Math.min(cap, (share * 100) / 2),
        valueText: format ? format(value, max) : percent.format(value / max),
        percentText: percent.format(value / max),
      };
    });
  });

  protected readonly centreText = computed(() => {
    const centre = this.centre();
    return centre ?? this.bars()[0]?.valueText ?? '';
  });

  protected onEnter(index: number): void {
    this.activeIndex.set(index);
  }

  protected onLeave(): void {
    this.activeIndex.set(null);
  }

  protected onFocus(): void {
    if (this.activeIndex() === null && this.bars().length) {
      this.move(0);
    }
  }

  protected onBlur(): void {
    this.activeIndex.set(null);
    this.announcement.set('');
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.bars().length;
    if (!count) {
      return;
    }
    const current = this.activeIndex() ?? 0;
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (current + 1) % count;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (current - 1 + count) % count;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = count - 1;
        break;
      case 'Escape':
        if (this.activeIndex() === null) {
          return;
        }
        event.preventDefault();
        this.activeIndex.set(null);
        this.announcement.set('');
        return;
      default:
        return;
    }
    event.preventDefault();
    this.move(next);
  }

  private move(index: number): void {
    this.activeIndex.set(index);
    const bar = this.bars()[index];
    const number = this.number();
    this.announcement.set(
      `${bar.label}, ${number.format(bar.value)} of ${number.format(this.safeMax())}, ${bar.percentText}. ${index + 1} of ${this.bars().length}.`,
    );
  }

  /**
   * Saves the chart as `<label>.svg` with the current theme's colours and fonts written
   * in and text kept as text. Returns the markup; pass `{ download: false }` to only get it.
   */
  exportSvg(options?: ElChartExportOptions): string {
    return exportChartSvg(this.exportHost.nativeElement, this.label(), options);
  }

  /** Saves the chart as `<label>.png` at 2× (`scale` to change). Resolves to the image. */
  exportPng(options?: ElChartExportOptions): Promise<Blob | null> {
    return exportChartPng(this.exportHost.nativeElement, this.label(), options);
  }

  /** Copies the data to the clipboard as CSV. Resolves to false when the browser refuses. */
  copyData(): Promise<boolean> {
    return copyChartCsv(['Bar', 'Value'], this.bars().map((b) => [b.label, b.valueText]));
  }
}
