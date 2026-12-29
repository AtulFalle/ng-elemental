import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  numberAttribute,
} from '@angular/core';
import {
  copyChartCsv,
  exportChartPng,
  exportChartSvg,
  type ElChartExportOptions,
} from '../core/chart-export';
import { chartColor } from '../core/scale';

/** Formats the value, the minimum and the maximum. */
export type ElGaugeFormat = (value: number) => string;

/** Outer radius of the arc in SVG units; the box is 100 wide, 50 high. */
const OUTER = 50;

/**
 * One value against a range, such as storage used or a score, drawn as a half
 * ring that fills from the start. The value is written in the middle, and
 * screen readers get a `meter` with the formatted value.
 */
@Component({
  selector: 'el-gauge',
  templateUrl: './gauge.html',
  styleUrl: './gauge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-gauge',
    role: 'meter',
    '[attr.aria-label]': 'label()',
    '[attr.aria-valuemin]': 'low()',
    '[attr.aria-valuemax]': 'high()',
    '[attr.aria-valuenow]': 'clamped()',
    '[attr.aria-valuetext]': 'valueText()',
    '[style.inline-size.px]': 'size()',
    '[style.color]': 'color() || defaultColor',
  },
})
export class ElGauge {
  private readonly exportHost = inject<ElementRef<HTMLElement>>(ElementRef);
  /** The value. Null shows "No data". Values outside the range fill the arc to its end. */
  readonly value = input.required<number | null>();
  /** What the value is, e.g. "Storage used". The accessible name, also shown under the value. */
  readonly label = input.required<string>();
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  /** Hide the label under the value when a heading next to the gauge already says it. */
  readonly hideLabel = input(false, { transform: booleanAttribute });
  /** Width in pixels. It shrinks to fit a narrow container. */
  readonly size = input(200, { transform: numberAttribute });
  /** Width of the arc as a share of the radius, from 0.1 to 0.5. */
  readonly thickness = input(0.2, { transform: numberAttribute });
  /** Any CSS colour for the filled part. Defaults to `--el-color-chart-1`. */
  readonly color = input('');
  /** Formats the value and the ends of the range. Defaults to the app locale. */
  readonly valueFormat = input<ElGaugeFormat | null>(null);

  protected readonly defaultColor = chartColor(0);
  private readonly locale = inject(LOCALE_ID);

  protected readonly low = computed(() => {
    const min = this.min();
    return Number.isFinite(min) ? min : 0;
  });

  protected readonly high = computed(() => {
    const max = this.max();
    const low = this.low();
    return Number.isFinite(max) && max > low ? max : low + 1;
  });

  private readonly finite = computed(() => {
    const v = this.value();
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  });

  protected readonly clamped = computed(() => {
    const v = this.finite();
    return v === null ? null : Math.min(this.high(), Math.max(this.low(), v));
  });

  protected readonly strokeWidth = computed(
    () => Math.min(0.5, Math.max(0.1, this.thickness() || 0.2)) * OUTER,
  );

  /** A half circle from the left end to the right end, centred on the stroke. */
  protected readonly arc = computed(() => {
    const r = OUTER - this.strokeWidth() / 2;
    return `M${50 - r},50A${r},${r} 0 0 1 ${50 + r},50`;
  });

  /** Filled share in hundredths of the arc, for `stroke-dasharray`. */
  protected readonly dash = computed(() => {
    const v = this.clamped();
    const share =
      v === null ? 0 : ((v - this.low()) / (this.high() - this.low())) * 100;
    return `${share} 100`;
  });

  private readonly format = computed<ElGaugeFormat>(
    () =>
      this.valueFormat() ??
      ((v: number) => new Intl.NumberFormat(this.locale).format(v)),
  );

  protected readonly display = computed(() => {
    const v = this.finite();
    return v === null ? 'No data' : this.format()(v);
  });

  protected readonly minText = computed(() => this.format()(this.low()));
  protected readonly maxText = computed(() => this.format()(this.high()));

  /** "72% of 100%"; read by screen readers instead of the bare number. */
  protected readonly valueText = computed(() => {
    const v = this.finite();
    return v === null ? 'No data' : `${this.format()(v)} of ${this.maxText()}`;
  });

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
    return copyChartCsv([this.label(), 'Minimum', 'Maximum'], [[this.display(), this.minText(), this.maxText()]]);
  }
}
