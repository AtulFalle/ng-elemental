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
import { ElChartLegend, type ElChartLegendItem } from '../core/chart-legend';
import { ElChartTable } from '../core/chart-table';
import { ElChartTooltip, type ElChartTooltipRow } from '../core/chart-tooltip';
import {
  areaPath,
  bandIndexAt,
  bandScale,
  barPath,
  chartColor,
  linearScale,
  linePath,
  nearestIndex,
  niceDomain,
  placeLabels,
  niceTicks,
  stackExtent,
  stackValues,
  tickCountFor,
  tickLabelStep,
  timeTicks,
  toTime,
  valueExtent,
  type ElChartBand,
  type ElChartCurve,
  type ElChartGaps,
  type ElChartLabelCandidate,
  type ElChartTimeUnit,
} from '../core/scale';

export type { ElChartCurve, ElChartGaps } from '../core/scale';

/**
 * One row of chart data: the category under `xKey` (or, with `xType="time"`,
 * a `Date`, a timestamp or a date string), numbers under each series key.
 */
export type ElChartDatum = Readonly<
  Record<string, string | number | Date | null | undefined>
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

export type ElChartType = 'bar' | 'line' | 'area';

/** Which points of a line or area get a dot: none, every point, the last one, or the one under the pointer. */
export type ElChartDots = 'none' | 'all' | 'last' | 'hover';

/** How an area is filled: flat (`solid`), fading to transparent towards the bottom (`gradient`), or not at all. */
export type ElChartFill = 'solid' | 'gradient' | 'none';

/** `true` stacks the values; `expand` stacks each row's shares, so every stack reaches 100 %. */
export type ElChartStacked = boolean | 'expand';

function stackedAttribute(value: unknown): ElChartStacked {
  return value === 'expand' ? 'expand' : booleanAttribute(value);
}

/** `category`: one evenly spaced slot per row. `time`: rows placed by their date. */
export type ElChartXType = 'category' | 'time';

/** Formats a date of the x axis for the tooltip, table and announcements. */
export type ElChartDateFormat = (value: Date) => string;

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
  /** For an area, the line along its top. */
  readonly line?: string;
}

interface Dot {
  readonly key: string;
  readonly id: string;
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
/** Room per time tick label, in pixels. */
const TIME_TICK_ROOM = 96;
/** Half the width of a time label: closer than this to an end, it lines up with the end. */
const EDGE_ROOM = 40;

/**
 * Bar, line or area chart over categories or time, drawn in SVG. Series can
 * be grouped or stacked. Axes, grid, legend and tooltip come with it. Arrow
 * keys move between points, and the data is also in a table for screen
 * readers.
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
    '[class.el-chart--area]': 'type() === "area"',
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
  /**
   * Stacks the series of each row: bars on top of each other, areas as layers.
   * `expand` stacks each row's shares instead, so every stack reaches 100 %
   * and the y axis reads in percent. Lines are never stacked.
   */
  readonly stacked = input<ElChartStacked, unknown>(false, { transform: stackedAttribute });
  /** How lines and the tops of areas go from point to point. `monotone` is smooth and never overshoots a point. */
  readonly curve = input<ElChartCurve>('linear');
  /** Dots on lines and areas: `hover` (only the point under the pointer or keyboard), `all`, `last` or `none`. */
  readonly dots = input<ElChartDots>('hover');
  /** Radius of the dots in pixels. They have an outline in the surface colour. */
  readonly dotSize = input(4, { transform: numberAttribute });
  /** Writes the value above points of lines and areas. Labels that would overlap another are left out. */
  readonly pointLabels = input(false, { transform: booleanAttribute });
  /** How areas are filled: `solid`, `gradient` (fades towards the bottom) or `none` (the line only). */
  readonly fill = input<ElChartFill>('solid');
  /** A missing value leaves a gap (`gap`), or the points either side are joined (`connect`). */
  readonly gaps = input<ElChartGaps>('gap');
  /** With `time`, rows are placed by the date under `xKey` and the axis shows round dates. Rows must be in time order. */
  readonly xType = input<ElChartXType>('category');
  /** Formats dates in the tooltip, table and announcements when `xType` is `time`. Defaults to the app locale. */
  readonly xFormat = input<ElChartDateFormat | null>(null);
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

  protected readonly isTime = computed(() => this.xType() === 'time');

  /** Timestamps of the rows with `xType="time"`, else empty. */
  private readonly times = computed(() =>
    this.isTime() ? this.data().map((row) => toTime(row[this.xKey()])) : [],
  );

  private readonly timeDomain = computed<[number, number] | null>(() => {
    const finite = this.times().filter((t) => Number.isFinite(t));
    return finite.length
      ? [Math.min(...finite), Math.max(...finite)]
      : null;
  });

  private readonly dateFormat = computed<ElChartDateFormat>(() => {
    const custom = this.xFormat();
    if (custom) {
      return custom;
    }
    const withTime = this.times().some(
      (t) => Number.isFinite(t) && new Date(t).toTimeString().slice(0, 8) !== '00:00:00',
    );
    const format = new Intl.DateTimeFormat(
      this.locale,
      withTime
        ? { dateStyle: 'medium', timeStyle: 'short' }
        : { dateStyle: 'medium' },
    );
    return (d) => format.format(d);
  });

  protected readonly categories = computed(() => {
    if (this.isTime()) {
      const format = this.dateFormat();
      return this.times().map((t) =>
        Number.isFinite(t) ? format(new Date(t)) : '',
      );
    }
    return this.data().map((row) => String(row[this.xKey()] ?? ''));
  });

  protected readonly empty = computed(() => this.data().length === 0);

  private readonly numberFormat = computed(
    () => new Intl.NumberFormat(this.locale),
  );

  private readonly formatValue = computed<ElChartFormat>(
    () => this.valueFormat() ?? ((v) => this.numberFormat().format(v)),
  );

  /** True for 100 % stacks, where the axis and labels read in percent. */
  protected readonly expanded = computed(
    () => this.stacked() === 'expand' && this.type() !== 'line',
  );

  /** Start and end of each value in its stack, when stacking applies. */
  private readonly stacks = computed(() =>
    this.stacked() && this.type() !== 'line'
      ? stackValues(
          this.data(),
          this.series().map((s) => s.key),
          this.expanded(),
        )
      : null,
  );

  private readonly percentFormat = computed(
    () =>
      new Intl.NumberFormat(this.locale, {
        style: 'percent',
        maximumFractionDigits: 0,
      }),
  );

  private readonly domain = computed<[number, number]>(() => {
    const keys = this.series().map((s) => s.key);
    const stacks = this.stacks();
    const [lo, hi] =
      (stacks ? stackExtent(stacks) : valueExtent(this.data(), keys)) ?? [0, 0];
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
    if (this.expanded()) {
      const percent = this.percentFormat();
      return (v) => percent.format(v);
    }
    const [lo, hi] = this.domain();
    const compact = Math.max(Math.abs(lo), Math.abs(hi)) >= 10_000;
    const format = compact
      ? new Intl.NumberFormat(this.locale, { notation: 'compact' })
      : this.numberFormat();
    return (v) => format.format(v);
  });

  /** Where each row sits on the x axis. On a time axis, a band is as wide as the closest two rows allow. */
  protected readonly bands = computed<ElChartBand[]>(() => {
    const width = this.width();
    if (!this.isTime()) {
      return bandScale(this.data().length, [0, width], 0.2, 0.1);
    }
    const times = this.times();
    const domain = this.timeDomain();
    if (!domain) {
      return times.map(() => ({ start: 0, width: 0, centre: 0 }));
    }
    const [t0, t1] = domain;
    const span = t1 - t0;
    let gap = span || 1;
    let last = NaN;
    for (const t of times) {
      if (Number.isFinite(t)) {
        if (Number.isFinite(last) && t > last) {
          gap = Math.min(gap, t - last);
        }
        last = t;
      }
    }
    const share = span ? gap / span : 1;
    const pad =
      this.type() === 'bar' ? Math.min(MAX_BAR, (width * share) / 2) : 0;
    const x = span
      ? linearScale([t0, t1], [pad, width - pad])
      : () => width / 2;
    const slot = Math.max(1, (width - pad * 2) * share * 0.8);
    let previous = pad;
    return times.map((t) => {
      const centre = Number.isFinite(t) ? x(t) : previous;
      previous = centre;
      return { start: centre - slot / 2, width: slot, centre };
    });
  });

  /** Centre of each row in plot pixels, for finding the point under the pointer. */
  private readonly centres = computed(() =>
    this.bands().map((band) => band.centre),
  );

  private readonly timeLabelFormat = computed(() => {
    const domain = this.timeDomain();
    const crossesYear =
      !!domain &&
      new Date(domain[0]).getFullYear() !== new Date(domain[1]).getFullYear();
    const options: Record<ElChartTimeUnit, Intl.DateTimeFormatOptions> = {
      second: { timeStyle: 'medium' },
      minute: { timeStyle: 'short' },
      hour: { timeStyle: 'short' },
      day: { day: 'numeric', month: 'short' },
      month: crossesYear
        ? { month: 'short', year: 'numeric' }
        : { month: 'short' },
      year: { year: 'numeric' },
    };
    return (t: number, unit: ElChartTimeUnit) =>
      new Intl.DateTimeFormat(this.locale, options[unit]).format(new Date(t));
  });

  /** The x labels' text only, so hiding some of them does not trigger a new measurement. */
  private readonly labelTexts = computed(() =>
    this.xLabels()
      .map((tick) => tick.label)
      .join('\n'),
  );

  protected readonly xLabels = computed(() => {
    const width = this.width();
    const step = this.xLabelStep();
    const domain = this.timeDomain();
    if (this.isTime()) {
      if (!domain) {
        return [];
      }
      const bands = this.bands();
      const first = bands.find((_, i) => Number.isFinite(this.times()[i]));
      const lastBand = [...bands]
        .reverse()
        .find((_, i) => Number.isFinite(this.times()[bands.length - 1 - i]));
      const x0 = first?.centre ?? 0;
      const x1 = lastBand?.centre ?? width;
      const [t0, t1] = domain;
      const x = t1 > t0 ? linearScale([t0, t1], [x0, x1]) : () => x0;
      const { ticks, unit } = timeTicks(
        t0,
        t1,
        Math.max(2, Math.floor(width / TIME_TICK_ROOM)),
      );
      const format = this.timeLabelFormat();
      return ticks.map((t, i) => {
        const px = x(t);
        return {
          label: format(t, unit),
          percent: (px / width) * 100,
          hidden: i % step !== 0,
          // A tick near an end lines up with it instead of spilling past it.
          edge:
            px < EDGE_ROOM ? 'start' : px > width - EDGE_ROOM ? 'end' : null,
        };
      });
    }
    return this.bands().map((band, i) => ({
      label: this.categories()[i],
      percent: (band.centre / width) * 100,
      hidden: i % step !== 0,
      edge: null,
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
    const stacks = this.stacks();
    const base = this.baseline();
    const type = this.type();
    const curve = this.curve();
    const gaps = this.gaps();
    if (type === 'line' || type === 'area') {
      return series.map((s, si) => {
        const top = rows.map((row, i) => {
          if (stacks) {
            const span = stacks[i][si];
            return span ? { x: bands[i].centre, y: y(span[1]) } : null;
          }
          const v = this.value(row, s.key);
          return v === null ? null : { x: bands[i].centre, y: y(v) };
        });
        const line = linePath(top, curve, gaps);
        if (type === 'line') {
          return { key: s.key, color: s.color, d: line };
        }
        const bottom = rows.map((_, i) => {
          const span = stacks?.[i][si];
          if (stacks && !span) {
            return null;
          }
          return { x: bands[i].centre, y: span ? y(span[0]) : base };
        });
        return { key: s.key, color: s.color, d: areaPath(top, bottom, curve, gaps), line };
      });
    }
    if (stacks) {
      // Only the outer end of each stack is rounded.
      const outer = stacks.map((row) => {
        let up = -1;
        let down = -1;
        row.forEach((span, si) => {
          if (span && span[1] > span[0]) {
            up = si;
          } else if (span && span[1] < span[0]) {
            down = si;
          }
        });
        return { up, down };
      });
      return series.map((s, si) => ({
        key: s.key,
        color: s.color,
        d: rows
          .map((_, i) => {
            const span = stacks[i][si];
            if (!span) {
              return '';
            }
            const band = bands[i];
            const barWidth = Math.max(1, Math.min(MAX_BAR, band.width));
            const rounded = outer[i].up === si || outer[i].down === si;
            return barPath(
              band.centre - barWidth / 2,
              barWidth,
              y(span[0]),
              y(span[1]),
              rounded ? 4 : 0,
            );
          })
          .join(''),
      }));
    }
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

  /** Top of each series at row `i`: the value, or the end of its stack. */
  private topValue(i: number, si: number): number | null {
    const stacks = this.stacks();
    if (stacks) {
      return stacks[i]?.[si]?.[1] ?? null;
    }
    const row = this.data()[i];
    const s = this.series()[si];
    return row && s ? this.value(row, s.key) : null;
  }

  protected readonly activeDots = computed<Dot[]>(() => {
    const i = this.active();
    const band = this.activeBand();
    if (i === null || !band || this.type() === 'bar' || this.dots() === 'none') {
      return [];
    }
    const y = this.y();
    return this.resolvedSeries().flatMap((s, si) => {
      const v = this.topValue(i, si);
      return v === null
        ? []
        : [{ key: s.key, id: `${s.key}-active`, color: s.color, x: band.centre, y: y(v) }];
    });
  });

  /** Dots that stay on screen with `dots="all"` or `"last"`. */
  protected readonly staticDots = computed<Dot[]>(() => {
    const mode = this.dots();
    if (this.type() === 'bar' || (mode !== 'all' && mode !== 'last')) {
      return [];
    }
    const bands = this.bands();
    const y = this.y();
    const count = this.data().length;
    return this.resolvedSeries().flatMap((s, si) => {
      const dots: Dot[] = [];
      for (let i = count - 1; i >= 0; i--) {
        const v = this.topValue(i, si);
        if (v === null) {
          continue;
        }
        dots.push({ key: s.key, id: `${s.key}-${i}`, color: s.color, x: bands[i].centre, y: y(v) });
        if (mode === 'last') {
          break;
        }
      }
      return dots;
    });
  });

  /** Values written at the points with `pointLabels`, without overlaps. */
  protected readonly pointLabelBoxes = computed(() => {
    if (!this.pointLabels() || this.type() === 'bar' || this.empty()) {
      return [];
    }
    const bands = this.bands();
    const y = this.y();
    const width = this.width();
    const count = this.data().length;
    const candidates: ElChartLabelCandidate[] = [];
    this.series().forEach((_, si) => {
      const values = Array.from({ length: count }, (_, i) => this.topValue(i, si));
      const present = values.flatMap((v, i) => (v === null ? [] : [i]));
      const first = present[0];
      const last = present[present.length - 1];
      for (const i of present) {
        const v = values[i] as number;
        const before = values[i - 1];
        const after = values[i + 1];
        const extreme =
          before !== null && before !== undefined && after !== null && after !== undefined &&
          ((v > before && v > after) || (v < before && v < after));
        candidates.push({
          x: bands[i].centre,
          y: y(v),
          text: this.pointText(i, si),
          priority: i === last ? 3 : i === first ? 2 : extreme ? 1 : 0,
        });
      }
    });
    return placeLabels(candidates, width).map((label) => ({
      ...label,
      percent: (label.x / width) * 100,
    }));
  });

  /** A point's label: the value, or its share with `stacked="expand"`. */
  private pointText(i: number, si: number): string {
    const row = this.data()[i];
    const v = this.value(row, this.series()[si].key);
    if (v === null) {
      return '';
    }
    return this.expanded() ? this.shareText(i, si) : this.formatValue()(v);
  }

  /** Share of row `i` that series `si` has, as a percentage, from its stack span. */
  private shareText(i: number, si: number): string {
    const span = this.stacks()?.[i]?.[si];
    return span ? this.percentFormat().format(Math.abs(span[1] - span[0])) : '';
  }

  /** Id of the gradient a series' area uses with `fill="gradient"`. */
  protected gradientId(si: number): string {
    return `${this.hintId}-fill-${si}`;
  }

  protected readonly tooltipRows = computed<ElChartTooltipRow[]>(() => {
    const i = this.active();
    if (i === null || !this.data()[i]) {
      return [];
    }
    return this.rowValues(i, true).map((value, si) => ({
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

  /** Each series' value at row `i`, formatted. With `withShare` and 100 % stacks, the share follows in brackets. */
  private rowValues(i: number, withShare = false): string[] {
    const row = this.data()[i];
    const format = this.formatValue();
    const share = withShare && this.expanded();
    return this.series().map((s, si) => {
      const v = this.value(row, s.key);
      if (v === null) {
        return 'No value';
      }
      return share ? `${format(v)} (${this.shareText(i, si)})` : format(v);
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
    // Re-check label room once new labels are on screen: the categories
    // changed, or a new width gave the time axis other ticks.
    afterRenderEffect(() => {
      this.labelTexts();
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
    const step = tickLabelStep(axis.children.length, axis.clientWidth, widest);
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
    const index = this.isTime()
      ? nearestIndex(this.centres(), (position / rect.width) * this.width())
      : bandIndexAt(position, this.data().length, [0, rect.width]);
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
    const values = this.rowValues(i, true)
      .map((value, si) => `${this.series()[si].label} ${value}`)
      .join(', ');
    this.announcement.set(
      `${this.categories()[i]}: ${values}. ${i + 1} of ${this.data().length}`,
    );
  }
}
