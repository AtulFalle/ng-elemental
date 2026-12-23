import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { ElChartLegend, type ElChartLegendItem } from './chart-legend';
import { ElChartTable } from './chart-table';
import { ElChartTooltip, type ElChartTooltipRow } from './chart-tooltip';
import {
  bandIndexAt,
  bandScale,
  barPath,
  chartColor,
  linearScale,
  linePath,
  niceDomain,
  niceTicks,
  tickCountFor,
  tickLabelStep,
  valueExtent,
} from './scale';

/** One row of chart data: the category under `xKey`, numbers under each series key. */
export type ElChartDatum = Readonly<
  Record<string, string | number | null | undefined>
>;

/** A series is one field of the rows, drawn in one colour. */
export interface ElChartSeries {
  /** Field in each row that holds this series' value. */
  readonly key: string;
  /** Name in the legend, tooltip and table. */
  readonly label: string;
  /** Any CSS colour. Defaults to `--el-color-chart-N` by position. */
  readonly color?: string;
}

export type ElChartType = 'bar' | 'line';

/** Formats a number for the tooltip, table, announcements or axis. */
export type ElChartFormat = (value: number) => string;

interface ResolvedSeries {
  readonly key: string;
  readonly label: string;
  readonly color: string;
}

interface Mark {
  readonly key: string;
  readonly color: string;
  readonly d: string;
}

interface Dot {
  readonly key: string;
  readonly color: string;
  readonly x: number;
  readonly y: number;
}

let nextChartId = 0;

function optionalNumber(value: unknown): number | undefined {
  return value === null || value === undefined || value === ''
    ? undefined
    : numberAttribute(value);
}

/** Width used on the server and before the plot is measured. */
const DEFAULT_WIDTH = 600;
/** Widest bar, so a chart with few categories does not get slabs. */
const MAX_BAR = 24;
/** Room beside a category that a tooltip needs, in pixels. */
const TOOLTIP_ROOM = 176;
/** Surface gap between bars of one category. */
const BAR_GAP = 2;

/**
 * Bar or line chart over categories, drawn in SVG. Axes, grid, legend and
 * tooltip come with it. Arrow keys move between categories, and the data is
 * also in a table for screen readers.
 */
@Component({
  selector: 'el-chart',
  imports: [ElChartLegend, ElChartTable, ElChartTooltip],
  templateUrl: './chart.html',
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-chart',
    '[class.el-chart--line]': 'type() === "line"',
    '[style.--el-chart-height.px]': 'height()',
  },
})
export class ElChart {
  /** What the chart shows, e.g. "Invoices paid per month". Names the plot and the table. */
  readonly label = input.required<string>();
  /** One row per category, in the order they are drawn. */
  readonly data = input.required<readonly ElChartDatum[]>();
  /** The fields to draw. Colours follow this order. */
  readonly series = input.required<readonly ElChartSeries[]>();
  /** Field in each row that holds the category name. */
  readonly xKey = input.required<string>();
  /** Header of the category column in the table, e.g. "Month". Defaults to `xKey`. */
  readonly xLabel = input('');
  readonly type = input<ElChartType>('bar');
  /** Height of the plot area in pixels. */
  readonly height = input(240, { transform: numberAttribute });
  /** Lowest value on the y axis. Defaults to 0, or lower when data is negative. */
  readonly yMin = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });
  /** Highest value on the y axis. Defaults to a round number above the data. */
  readonly yMax = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });
  /** Formats values in the tooltip, table and announcements. Defaults to the app locale. */
  readonly valueFormat = input<ElChartFormat | null>(null);
  /** Formats y-axis labels. Defaults to the locale, compact from 10,000 (10K). */
  readonly tickFormat = input<ElChartFormat | null>(null);
  /** Shows the legend when there are two or more series. */
  readonly legend = input(true, { transform: booleanAttribute });
  /** Horizontal grid lines at each y tick. */
  readonly grid = input(true, { transform: booleanAttribute });
  /** Shows the data table under the chart. It is always there for screen readers. */
  readonly showTable = input(false, { transform: booleanAttribute });
  /** Shown in place of the plot when `data` is empty. */
  readonly emptyText = input('No data to show');

  private readonly locale = inject(LOCALE_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly plotRef = viewChild<ElementRef<HTMLElement>>('plot');
  private readonly xAxisRef = viewChild<ElementRef<HTMLElement>>('xAxis');

  protected readonly hintId = `el-chart-hint-${nextChartId++}`;

  /** Measured plot width in pixels. */
  protected readonly width = signal(DEFAULT_WIDTH);
  /** Show every n-th x label, so they do not overlap on narrow screens. */
  protected readonly xLabelStep = signal(1);
  /** Index of the category under the pointer or the keyboard. */
  protected readonly active = signal<number | null>(null);
  protected readonly announcement = signal('');
  private focused = false;

  protected readonly resolvedSeries = computed<ResolvedSeries[]>(() =>
    this.series().map((s, i) => ({
      key: s.key,
      label: s.label,
      color: s.color || chartColor(i),
    })),
  );

  protected readonly legendItems = computed<ElChartLegendItem[]>(() =>
    this.resolvedSeries().map(({ label, color }) => ({ label, color })),
  );

  protected readonly categories = computed(() =>
    this.data().map((row) => String(row[this.xKey()] ?? '')),
  );

  protected readonly empty = computed(() => this.data().length === 0);

  private readonly numberFormat = computed(
    () => new Intl.NumberFormat(this.locale),
  );

  private readonly formatValue = computed<ElChartFormat>(
    () => this.valueFormat() ?? ((v) => this.numberFormat().format(v)),
  );

  private readonly domain = computed<[number, number]>(() => {
    const keys = this.series().map((s) => s.key);
    const [lo, hi] = valueExtent(this.data(), keys) ?? [0, 0];
    const min = this.yMin() ?? Math.min(0, lo);
    const max = this.yMax() ?? Math.max(0, hi);
    const count = tickCountFor(this.height());
    const [niceLo, niceHi] = niceDomain(min, max, count);
    return [this.yMin() ?? niceLo, this.yMax() ?? niceHi];
  });

  private readonly y = computed(() =>
    linearScale(this.domain(), [this.height(), 0]),
  );

  protected readonly yTicks = computed(() => {
    const [lo, hi] = this.domain();
    const format = this.tickFormatter();
    const y = this.y();
    const height = this.height();
    return niceTicks(lo, hi, tickCountFor(height))
      .filter((value) => value >= lo && value <= hi)
      .map((value) => ({
        value,
        label: format(value),
        y: y(value),
        percent: (y(value) / height) * 100,
      }));
  });

  private readonly tickFormatter = computed<ElChartFormat>(() => {
    const custom = this.tickFormat();
    if (custom) {
      return custom;
    }
    const [lo, hi] = this.domain();
    const compact = Math.max(Math.abs(lo), Math.abs(hi)) >= 10_000;
    const format = compact
      ? new Intl.NumberFormat(this.locale, { notation: 'compact' })
      : this.numberFormat();
    return (v) => format.format(v);
  });

  protected readonly bands = computed(() =>
    bandScale(this.data().length, [0, this.width()], 0.2, 0.1),
  );

  protected readonly xLabels = computed(() => {
    const width = this.width();
    const step = this.xLabelStep();
    return this.bands().map((band, i) => ({
      label: this.categories()[i],
      percent: (band.centre / width) * 100,
      hidden: i % step !== 0,
    }));
  });

  /** Base line: zero when it is on the axis, else the bottom. */
  protected readonly baseline = computed(() => {
    const [lo, hi] = this.domain();
    return this.y()(Math.min(Math.max(0, lo), hi));
  });

  private value(row: ElChartDatum, key: string): number | null {
    const v = row[key];
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  }

  protected readonly marks = computed<Mark[]>(() => {
    const series = this.resolvedSeries();
    const rows = this.data();
    const bands = this.bands();
    const y = this.y();
    if (this.type() === 'line') {
      return series.map((s) => ({
        key: s.key,
        color: s.color,
        d: linePath(
          rows.map((row, i) => {
            const v = this.value(row, s.key);
            return v === null ? null : { x: bands[i].centre, y: y(v) };
          }),
        ),
      }));
    }
    const base = this.baseline();
    const n = Math.max(1, series.length);
    return series.map((s, si) => ({
      key: s.key,
      color: s.color,
      d: rows
        .map((row, i) => {
          const v = this.value(row, s.key);
          if (v === null) {
            return '';
          }
          const band = bands[i];
          const barWidth = Math.max(
            1,
            Math.min(MAX_BAR, (band.width - BAR_GAP * (n - 1)) / n),
          );
          const groupWidth = barWidth * n + BAR_GAP * (n - 1);
          const x = band.centre - groupWidth / 2 + si * (barWidth + BAR_GAP);
          return barPath(x, barWidth, base, y(v));
        })
        .join(''),
    }));
  });

  protected readonly activeBand = computed(() => {
    const i = this.active();
    return i === null ? null : (this.bands()[i] ?? null);
  });

  protected readonly activeDots = computed<Dot[]>(() => {
    const i = this.active();
    const band = this.activeBand();
    if (i === null || !band || this.type() !== 'line') {
      return [];
    }
    const row = this.data()[i];
    const y = this.y();
    return this.resolvedSeries().flatMap((s) => {
      const v = this.value(row, s.key);
      return v === null
        ? []
        : [{ key: s.key, color: s.color, x: band.centre, y: y(v) }];
    });
  });

  protected readonly tooltipRows = computed<ElChartTooltipRow[]>(() => {
    const i = this.active();
    if (i === null || !this.data()[i]) {
      return [];
    }
    return this.rowValues(i).map((value, si) => ({
      label: this.resolvedSeries()[si].label,
      color: this.resolvedSeries()[si].color,
      value,
    }));
  });

  /**
   * Tooltip beside the active category, on the side with more room. When that
   * side is narrower than a tooltip, as on a phone, it goes to the far edge
   * and may cover the band, so the text never wraps inside a word.
   */
  protected readonly tooltipPlacement = computed(() => {
    const band = this.activeBand();
    if (!band) {
      return null;
    }
    const width = this.width();
    const after = band.centre <= width / 2;
    const room = after ? width - band.start - band.width : band.start;
    if (room < TOOLTIP_ROOM) {
      return after
        ? { start: null, end: 0, room: null }
        : { start: 0, end: null, room: null };
    }
    return after
      ? { start: ((band.start + band.width) / width) * 100, end: null, room }
      : { start: null, end: 100 - (band.start / width) * 100, room };
  });

  protected readonly tableColumns = computed(() => [
    this.xLabel() || this.xKey(),
    ...this.series().map((s) => s.label),
  ]);

  protected readonly tableRows = computed(() =>
    this.data().map((_, i) => [this.categories()[i], ...this.rowValues(i)]),
  );

  private rowValues(i: number): string[] {
    const row = this.data()[i];
    const format = this.formatValue();
    return this.series().map((s) => {
      const v = this.value(row, s.key);
      return v === null ? 'No value' : format(v);
    });
  }

  constructor() {
    afterNextRender(() => {
      const plot = this.plotRef()?.nativeElement;
      if (!plot || typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(plot);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
    // Re-check label room when the categories change.
    afterRenderEffect(() => {
      this.categories();
      this.measureLabels();
    });
  }

  private measure(): void {
    const plot = this.plotRef()?.nativeElement;
    if (!plot) {
      return;
    }
    const width = plot.clientWidth;
    if (width > 0 && width !== this.width()) {
      this.width.set(width);
    }
    this.measureLabels();
  }

  private measureLabels(): void {
    const axis = this.xAxisRef()?.nativeElement;
    if (!axis) {
      return;
    }
    let widest = 0;
    for (const label of Array.from(axis.children) as HTMLElement[]) {
      widest = Math.max(widest, label.offsetWidth);
    }
    const step = tickLabelStep(this.data().length, axis.clientWidth, widest);
    if (step !== this.xLabelStep()) {
      this.xLabelStep.set(step);
    }
  }

  private isRtl(element: HTMLElement): boolean {
    return getComputedStyle(element).direction === 'rtl';
  }

  protected onPointer(event: PointerEvent): void {
    const plot = event.currentTarget as HTMLElement;
    const rect = plot.getBoundingClientRect();
    let position = event.clientX - rect.left;
    if (this.isRtl(plot)) {
      position = rect.width - position;
    }
    const index = bandIndexAt(position, this.data().length, [0, rect.width]);
    this.active.set(index < 0 ? null : index);
  }

  protected onPointerLeave(): void {
    if (!this.focused) {
      this.active.set(null);
    }
  }

  protected onFocus(): void {
    this.focused = true;
    if (this.active() === null && !this.empty()) {
      this.active.set(0);
    }
  }

  protected onBlur(): void {
    this.focused = false;
    this.active.set(null);
    this.announcement.set('');
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.data().length;
    if (!count) {
      return;
    }
    const current = this.active() ?? 0;
    const forward = this.isRtl(event.currentTarget as HTMLElement) ? -1 : 1;
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = current + forward;
        break;
      case 'ArrowLeft':
        next = current - forward;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = count - 1;
        break;
      case 'Escape':
        if (this.active() === null) {
          return;
        }
        event.preventDefault();
        this.active.set(null);
        this.announcement.set('');
        return;
      default:
        return;
    }
    event.preventDefault();
    next = Math.min(count - 1, Math.max(0, next));
    this.active.set(next);
    this.announce(next);
  }

  private announce(i: number): void {
    const values = this.rowValues(i)
      .map((value, si) => `${this.series()[si].label} ${value}`)
      .join(', ');
    this.announcement.set(
      `${this.categories()[i]}: ${values}. ${i + 1} of ${this.data().length}`,
    );
  }
}
