import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
  numberAttribute,
} from '@angular/core';

/**
 * Colour of a part: a theme role, or one of the eight chart colours. The
 * chart colours are the default, in order, so neighbouring parts differ.
 */
export type ElMeterGroupColor =
  | 'primary'
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'chart-1'
  | 'chart-2'
  | 'chart-3'
  | 'chart-4'
  | 'chart-5'
  | 'chart-6'
  | 'chart-7'
  | 'chart-8';

/** One labelled part of the bar. */
export interface ElMeterGroupItem {
  readonly label: string;
  readonly value: number;
  /** Defaults to `chart-1`, `chart-2` and so on by position. */
  readonly color?: ElMeterGroupColor;
}

export type ElMeterGroupOrientation = 'horizontal' | 'vertical';

/** Where the legend goes: under the bar, beside it at the inline end, or nowhere. */
export type ElMeterGroupLegend = 'below' | 'beside' | 'none';

export type ElMeterGroupSize = 'sm' | 'md' | 'lg';

/** Formats the values in the legend and the reading, such as `(v) => v + ' GB'`. */
export type ElMeterGroupFormat = (value: number) => string;

/** A part as drawn: its share of the bar and the colour it resolved to. */
export interface ElMeterGroupPart {
  readonly label: string;
  readonly value: number;
  /** Share of the bar, from 0 to 100. */
  readonly percent: number;
  /** A CSS colour, `var(--el-color-…)`. */
  readonly color: string;
}

/**
 * Lays the parts out on the bar. Negative and missing values count as 0. The
 * bar is `max` long, or the sum of the values when that is larger or `max`
 * is not set, so the parts never run past the end.
 */
export function meterGroupParts(
  items: readonly ElMeterGroupItem[],
  max: number | null,
): { parts: ElMeterGroupPart[]; total: number; max: number } {
  const values = items.map((item) =>
    Number.isFinite(item.value) ? Math.max(0, item.value) : 0,
  );
  const total = values.reduce((sum, v) => sum + v, 0);
  const limit = max !== null && Number.isFinite(max) && max > 0 ? max : total;
  const length = Math.max(limit, total);
  const parts = items.map((item, i) => ({
    label: item.label,
    value: values[i],
    percent: length > 0 ? (values[i] / length) * 100 : 0,
    color: `var(--el-color-${item.color ?? `chart-${(i % 8) + 1}`})`,
  }));
  return { parts, total, max: limit };
}

/**
 * One bar split into labelled parts, such as storage used by type. The bar
 * is a single `meter`: screen readers hear every part in one reading
 * ("Photos 12 GB of 100 GB, …"). The legend names each part beside its
 * swatch, so colour is never the only cue.
 */
@Component({
  selector: 'el-meter-group',
  templateUrl: './meter-group.html',
  styleUrl: './meter-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-meter-group',
    '[class.el-meter-group--vertical]': "orientation() === 'vertical'",
    '[class.el-meter-group--beside]': "legend() === 'beside'",
    '[class.el-meter-group--sm]': "size() === 'sm'",
    '[class.el-meter-group--lg]': "size() === 'lg'",
  },
})
export class ElMeterGroup {
  private readonly locale = inject(LOCALE_ID);

  /** The parts, in order from the start of the bar (the bottom when vertical). */
  readonly items = input.required<readonly ElMeterGroupItem[]>();
  /** What the bar measures, such as "Storage". The meter's accessible name. */
  readonly label = input.required<string>();
  /** The value of a full bar. Null uses the sum of the values. */
  readonly max = input<number | null, unknown>(null, {
    transform: (v: unknown) =>
      v === null || v === undefined || v === '' ? null : numberAttribute(v),
  });
  readonly orientation = input<ElMeterGroupOrientation>('horizontal');
  /** `below` the bar (default), `beside` it at the inline end, or `none`. */
  readonly legend = input<ElMeterGroupLegend>('below');
  /** Thickness of the bar. */
  readonly size = input<ElMeterGroupSize>('md');
  /** Length of a vertical bar in pixels. */
  readonly height = input(160, { transform: numberAttribute });
  /** Formats the values. Defaults to the app locale's numbers. */
  readonly valueFormat = input<ElMeterGroupFormat | null>(null);
  /**
   * Adds the rest of `max` to the legend and the reading under this name,
   * such as "Free". Empty leaves it out.
   */
  readonly remainingLabel = input('');

  protected readonly format = computed<ElMeterGroupFormat>(() => {
    const custom = this.valueFormat();
    if (custom) {
      return custom;
    }
    const number = new Intl.NumberFormat(this.locale);
    return (value: number) => number.format(value);
  });

  protected readonly layout = computed(() =>
    meterGroupParts(this.items(), this.max()),
  );

  /** The rest of `max` after the parts, or null when there is no room left or no name for it. */
  protected readonly remaining = computed(() => {
    const name = this.remainingLabel();
    const { total, max } = this.layout();
    return name && max > total ? { label: name, value: max - total } : null;
  });

  /** The meter's reading: each part against the full bar, then the rest. */
  protected readonly valueText = computed(() => {
    const format = this.format();
    const { parts, max } = this.layout();
    const of = format(max);
    const text = parts.map(
      (part) => `${part.label} ${format(part.value)} of ${of}`,
    );
    const rest = this.remaining();
    if (rest) {
      text.push(`${rest.label} ${format(rest.value)}`);
    }
    return parts.length ? text.join(', ') : `No values of ${of}`;
  });
}
