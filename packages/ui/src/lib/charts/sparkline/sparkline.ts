import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  numberAttribute,
} from '@angular/core';
import { chartSyncKey } from '../core/chart-highlight';
import { ElChartSync } from '../core/chart-sync';
import {
  copyChartCsv,
  exportChartPng,
  exportChartSvg,
  type ElChartExportOptions,
} from '../core/chart-export';
import {
  areaPath,
  barPath,
  chartColor,
  linearScale,
  linePath,
} from '../core/scale';

export type ElSparklineType = 'line' | 'area' | 'bar';

/** Formats a number for the accessible name. */
export type ElSparklineFormat = (value: number) => string;

/** Room above and below the line so the stroke is not cut, in pixels. */
const INSET = 2;
/** Gap between bars, as a share of one slot. */
const BAR_GAP = 0.25;

/**
 * A small chart with no axes, for a trend beside a number, such as the
 * `elStatChart` slot of `el-stat`. Screen readers get one sentence with the
 * first, last, lowest and highest value. With `syncId` and `keys` it joins a
 * group of synced charts: pointing at it moves their crosshair, and their
 * crosshair shows as a dot (or a marked bar) on the sparkline.
 */
@Component({
  selector: 'el-sparkline',
  templateUrl: './sparkline.html',
  styleUrl: './sparkline.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-sparkline',
    role: 'img',
    '[attr.aria-label]': 'description()',
    '[style.height.px]': 'height()',
    '[style.color]': 'color() || defaultColor',
    '[class.el-sparkline--synced]': 'activeIndex() !== null',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerleave)': 'onPointerLeave()',
  },
})
export class ElSparkline {
  private readonly exportHost = inject<ElementRef<HTMLElement>>(ElementRef);
  /** The values in order. A null leaves a gap. */
  readonly data = input.required<readonly (number | null)[]>();
  /** What the values are, e.g. "Daily sign-ups, last 14 days". Starts the accessible name. */
  readonly label = input.required<string>();
  readonly type = input<ElSparklineType>('line');
  /** Height in pixels. The width follows the container. */
  readonly height = input(32, { transform: numberAttribute });
  /** Any CSS colour. Defaults to `--el-color-chart-1`. */
  readonly color = input('');
  /** Formats the numbers in the accessible name. Defaults to the app locale. */
  readonly valueFormat = input<ElSparklineFormat | null>(null);
  /**
   * Joins the charts with the same `syncId`. Needs `keys`: the sparkline
   * marks the value whose key is under their crosshair, and pointing at the
   * sparkline moves their crosshair to it.
   */
  readonly syncId = input('');
  /**
   * The x value of each entry of `data`, in the same order: the categories of
   * the charts it is synced with, or for charts with `xType="time"` each date
   * as a `Date` or its time in milliseconds.
   */
  readonly keys = input<readonly unknown[]>([]);

  private readonly sync = inject(ElChartSync);

  protected readonly defaultColor = chartColor(0);
  private readonly locale = inject(LOCALE_ID);

  /** Width of the drawing in SVG units; the SVG stretches to the container. */
  protected readonly width = 100;

  private readonly values = computed(() =>
    this.data().map((v) =>
      typeof v === 'number' && Number.isFinite(v) ? v : null,
    ),
  );

  private readonly finite = computed(() =>
    this.values().filter((v): v is number => v !== null),
  );

  private readonly y = computed(() => {
    const finite = this.finite();
    const bars = this.type() === 'bar';
    let lo = finite.length ? Math.min(...finite) : 0;
    let hi = finite.length ? Math.max(...finite) : 0;
    if (bars) {
      lo = Math.min(0, lo);
      hi = Math.max(0, hi);
    }
    if (lo === hi) {
      // A flat line sits in the middle.
      lo -= 1;
      hi += 1;
    }
    return linearScale([lo, hi], [this.height() - INSET, INSET]);
  });

  private readonly points = computed(() => {
    const values = this.values();
    const y = this.y();
    const last = Math.max(1, values.length - 1);
    return values.map((v, i) =>
      v === null
        ? null
        : {
            x: values.length === 1 ? this.width / 2 : (i / last) * this.width,
            y: y(v),
          },
    );
  });

  /** Each entry's key as sync text, matched against the group's crosshair. */
  private readonly syncKeys = computed(() =>
    this.keys().map((key, i) => chartSyncKey(key) ?? String(i)),
  );

  /** Index of the value under the group's crosshair, or null. */
  protected readonly activeIndex = computed(() => {
    const id = this.syncId();
    if (!id || this.keys().length === 0) {
      return null;
    }
    const key = this.sync.group(id)().key;
    if (key === null) {
      return null;
    }
    const i = this.syncKeys().indexOf(key);
    return i < 0 || i >= this.values().length || this.values()[i] === null
      ? null
      : i;
  });

  /** Where the dot for the active value sits, as a share of the width and pixels down. */
  protected readonly activePoint = computed(() => {
    const i = this.activeIndex();
    const point = i === null ? null : this.points()[i];
    return point ? { left: point.x, top: point.y } : null;
  });

  protected readonly activeBar = computed(() => {
    const i = this.activeIndex();
    const v = i === null ? null : this.values()[i];
    if (i === null || v === null || this.type() !== 'bar') {
      return '';
    }
    const y = this.y();
    const slot = this.width / Math.max(1, this.values().length);
    const barWidth = slot * (1 - BAR_GAP);
    return barPath(i * slot + (slot - barWidth) / 2, barWidth, y(0), y(v), 0);
  });

  /** The key sent to the group last, so leaving only clears what this sparkline set. */
  private sentKey: string | null = null;

  protected onPointerMove(event: PointerEvent): void {
    const id = this.syncId();
    const count = this.values().length;
    if (!id || this.keys().length === 0 || count === 0) {
      return;
    }
    const box = this.exportHost.nativeElement.getBoundingClientRect();
    if (box.width <= 0) {
      return;
    }
    let share = (event.clientX - box.left) / box.width;
    if (getComputedStyle(this.exportHost.nativeElement).direction === 'rtl') {
      share = 1 - share;
    }
    const i =
      this.type() === 'bar'
        ? Math.floor(share * count)
        : Math.round(share * (count - 1));
    const key = this.syncKeys()[Math.min(count - 1, Math.max(0, i))] ?? null;
    if (key !== null && key !== this.sentKey) {
      this.sentKey = key;
      this.sync.highlight(id, key);
    }
  }

  protected onPointerLeave(): void {
    const id = this.syncId();
    if (id && this.sentKey !== null && this.sync.group(id)().key === this.sentKey) {
      this.sync.highlight(id, null);
    }
    this.sentKey = null;
  }

  protected readonly line = computed(() => linePath(this.points()));

  protected readonly area = computed(() => {
    const base = this.height();
    return areaPath(
      this.points(),
      this.points().map((p) => (p ? { x: p.x, y: base } : null)),
    );
  });

  protected readonly bars = computed(() => {
    const values = this.values();
    const y = this.y();
    const slot = this.width / Math.max(1, values.length);
    const barWidth = slot * (1 - BAR_GAP);
    const base = y(0);
    return values
      .map((v, i) =>
        v === null
          ? ''
          : barPath(i * slot + (slot - barWidth) / 2, barWidth, base, y(v), 0),
      )
      .join('');
  });

  /** "Daily sign-ups: from 61 to 112, low 58, high 120, 14 values." */
  protected readonly description = computed(() => {
    const finite = this.finite();
    if (finite.length === 0) {
      return `${this.label()}: no data`;
    }
    const format =
      this.valueFormat() ??
      ((v: number) => new Intl.NumberFormat(this.locale).format(v));
    const first = finite[0];
    const last = finite[finite.length - 1];
    const parts = [
      finite.length === 1
        ? format(first)
        : `from ${format(first)} to ${format(last)}`,
    ];
    if (finite.length > 2) {
      parts.push(
        `low ${format(Math.min(...finite))}`,
        `high ${format(Math.max(...finite))}`,
      );
    }
    parts.push(`${this.values().length} values`);
    return `${this.label()}: ${parts.join(', ')}`;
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

  /** One row per value, numbered from 1, formatted like the accessible name. */
  private csvRows(): string[][] {
    const format =
      this.valueFormat() ??
      ((v: number) => new Intl.NumberFormat(this.locale).format(v));
    return this.values().map((v, i) => [`${i + 1}`, v === null ? '' : format(v)]);
  }

  /** Copies the data to the clipboard as CSV. Resolves to false when the browser refuses. */
  copyData(): Promise<boolean> {
    return copyChartCsv(['Point', this.label()], this.csvRows());
  }
}
