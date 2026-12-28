import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
  numberAttribute,
} from '@angular/core';
import { chartColor } from '../core/scale';

/** One share of a donut chart. */
export interface ElDonutSlice {
  readonly label: string;
  readonly value: number;
  /** Any CSS colour. Defaults to `chartColor(index)`. */
  readonly color?: string;
}

/** Formats a value in the centre and the legend. */
export type ElDonutFormat = (value: number) => string;

/** Outer radius of the ring, in SVG units of a 100 × 100 box. */
const OUTER = 50;
/** Gap between slices, in hundredths of the ring. */
const GAP = 0.6;

interface DrawnSlice {
  readonly label: string;
  readonly value: number;
  readonly color: string;
  readonly share: number;
  /** `stroke-dasharray` of the slice on a ring with `pathLength="100"`. */
  readonly dash: string;
  /** `stroke-dashoffset`: where the slice starts. */
  readonly offset: number;
  readonly valueText: string;
  readonly percentText: string;
}

/**
 * Shares of a whole as a ring, with the total in the middle and every slice
 * written out in the legend: label, value and percentage. The ring is drawn
 * for sighted users; the legend is the text everyone reads.
 */
@Component({
  selector: 'el-donut-chart',
  templateUrl: './donut-chart.html',
  styleUrl: './donut-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-donut-chart',
    role: 'figure',
    '[attr.aria-label]': 'label()',
  },
})
export class ElDonutChart {
  /** The slices in order, clockwise from the top. Zero and negative values are left out. */
  readonly data = input.required<readonly ElDonutSlice[]>();
  /** What the chart shows, e.g. "Payments by method, March". The accessible name. */
  readonly label = input.required<string>();
  /** Word under the total, e.g. "payments". Empty hides it. */
  readonly totalLabel = input('Total');
  /** Diameter of the ring in pixels. It shrinks to fit a narrow container. */
  readonly size = input(160, { transform: numberAttribute });
  /** Width of the ring as a share of the radius, from 0.1 to 0.6. */
  readonly thickness = input(0.3, { transform: numberAttribute });
  /** Formats the total and the values. Defaults to the app locale. */
  readonly valueFormat = input<ElDonutFormat | null>(null);

  private readonly locale = inject(LOCALE_ID);

  protected readonly strokeWidth = computed(
    () => Math.min(0.6, Math.max(0.1, this.thickness() || 0.3)) * OUTER,
  );

  /** The stroke is centred on the circle, so the circle sits half a stroke in. */
  protected readonly radius = computed(() => OUTER - this.strokeWidth() / 2);

  private readonly format = computed<ElDonutFormat>(
    () =>
      this.valueFormat() ??
      ((v: number) => new Intl.NumberFormat(this.locale).format(v)),
  );

  private readonly percent = computed(
    () =>
      new Intl.NumberFormat(this.locale, {
        style: 'percent',
        maximumFractionDigits: 1,
      }),
  );

  private readonly positive = computed(() =>
    this.data()
      .map((slice, index) => ({
        label: slice.label,
        value: Number.isFinite(slice.value) ? slice.value : 0,
        color: slice.color || chartColor(index),
      }))
      .filter((slice) => slice.value > 0),
  );

  protected readonly total = computed(() =>
    this.positive().reduce((sum, slice) => sum + slice.value, 0),
  );

  protected readonly totalText = computed(() => this.format()(this.total()));

  protected readonly slices = computed<DrawnSlice[]>(() => {
    const total = this.total();
    const items = this.positive();
    const gap = items.length > 1 ? GAP : 0;
    const format = this.format();
    const percent = this.percent();
    let start = 0;
    return items.map((item) => {
      const share = item.value / total;
      const length = share * 100;
      const drawn = Math.max(0, length - gap);
      const slice: DrawnSlice = {
        label: item.label,
        value: item.value,
        color: item.color,
        share,
        dash: `${drawn} ${100 - drawn}`,
        offset: -start,
        valueText: format(item.value),
        percentText: percent.format(share),
      };
      start += length;
      return slice;
    });
  });
}
