import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  model,
  numberAttribute,
  output,
  signal,
  type TemplateRef,
  untracked,
  viewChild,
} from '@angular/core';
import {
  copyChartCsv,
  exportChartPng,
  exportChartSvg,
  type ElChartExportOptions,
} from '../core/chart-export';
import { ElMotion } from '../../motion/reduced-motion';
import { NgTemplateOutlet } from '@angular/common';
import {
  ElChartLegend,
  type ElChartLegendItemContext,
  type ElChartLegendPosition,
} from '../core/chart-legend';
import { ElChartTable } from '../core/chart-table';
import {
  ElChartTooltip,
  type ElChartTooltipContext,
  type ElChartTooltipIndicator,
  type ElChartTooltipRow,
} from '../core/chart-tooltip';
import {
  areaPath,
  bandIndexAt,
  bandScale,
  barPath,
  barPathH,
  chartColor,
  linearScale,
  linePath,
  logDomain,
  logScale,
  logTicks,
  nearestIndex,
  niceDomain,
  niceTicks,
  rangeIndexes,
  stackValues,
  tickCountFor,
  tickLabelStep,
  timeTicks,
  toTime,
  type ElChartBand,
  type ElChartRange,
  type ElChartCurve,
  type ElChartStackSpan,
  type ElChartGaps,
  type ElChartTimeUnit,
} from '../core/scale';

export type { ElChartCurve, ElChartGaps, ElChartRange } from '../core/scale';
export type { ElChartTooltipContext, ElChartTooltipIndicator } from '../core/chart-tooltip';
import {
  type ElChartDatum,
  type ElChartSeries,
  type ElChartType,
  type ElChartAxis,
  type ElChartYScale,
  type ElChartDots,
  type ElChartFill,
  type ElChartStacked,
  type ElChartOrientation,
  type ElChartValueLabels,
  type ElChartXType,
  type ElChartDateFormat,
  type ElChartFormat,
  type ElChartPointEvent,
  type ElChartDrillEvent,
  type ElChartLegendEvent,
  type ElChartSelectable,
  type ElChartSelectionEvent,
  type ElChartReferenceAxis,
  type ElChartReferenceValueEvent,
  type ElChartAnnotation,
  type ElChartAnnotationEvent,
  type ElChartAxisLabelEvent,
  type ElChartLabelEvent,
  type ElChartReference,
  type ResolvedSeries,
  type Mark,
} from './chart-types';
import {
  BAR_GAP,
  DEFAULT_WIDTH,
  EDGE_ROOM,
  MAX_BAR,
  TIME_TICK_ROOM,
  VALUE_TICK_ROOM,
  optionalNumber,
  stackedAttribute,
} from './chart-layout';
import { ChartKeys } from './chart-keys';
import { ChartLabelButtons } from './chart-label-buttons';
import { ChartNotes } from './chart-notes';
import { ChartPoints } from './chart-points';
import { ChartReferenceHandles } from './chart-reference-handles';
import { ChartReferenceLabels } from './chart-reference-labels';
import { ChartReferences } from './chart-references';
import { ChartSelection } from './chart-selection';
import { ChartSeriesLegend } from './chart-series-legend';
import { ChartSyncLink } from './chart-sync-link';
import { ChartValueLabels } from './chart-value-labels';
import { ChartZoom } from './chart-zoom';
import { tweenDomain, tweenRows } from './chart-tween';
import { tooltipPlacement } from './chart-tooltip-place';
import { ChartUpdate } from './chart-update';

export type {
  ElChartDatum,
  ElChartSeries,
  ElChartType,
  ElChartAxis,
  ElChartYScale,
  ElChartDots,
  ElChartFill,
  ElChartStacked,
  ElChartOrientation,
  ElChartValueLabels,
  ElChartXType,
  ElChartDateFormat,
  ElChartFormat,
  ElChartPointEvent,
  ElChartDrillEvent,
  ElChartLegendEvent,
  ElChartSelectable,
  ElChartSelectionEvent,
  ElChartReferenceColor,
  ElChartReferenceAxis,
  ElChartReferenceLine,
  ElChartReferenceValueEvent,
  ElChartReferenceBand,
  ElChartReferenceMarker,
  ElChartAnnotation,
  ElChartAnnotationEvent,
  ElChartAxisLabelEvent,
  ElChartLabelEvent,
  ElChartReference,
} from './chart-types';
/** Where the legend goes. Defined with the legend in charts/core; exported here as before. */
export type { ElChartLegendPosition } from '../core/chart-legend';

let nextChartId = 0;


/**
 * Bar, line or area chart over categories or time, drawn in SVG. Series can
 * be grouped or stacked. Axes, grid, legend and tooltip come with it. Arrow
 * keys move between points, and the data is also in a table for screen
 * readers.
 */
@Component({
  selector: 'el-chart',
  imports: [ElChartLegend, ElChartTable, ElChartTooltip, NgTemplateOutlet],
  templateUrl: './chart.html',
  styleUrls: [
    './chart.scss',
    './chart-motion.scss',
    './chart-legend-layout.scss',
    './chart-selection.scss',
    './chart-handles.scss',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-chart',
    '[class.el-chart--line]': 'type() === "line"',
    '[class.el-chart--area]': 'type() === "area"',
    '[class.el-chart--horizontal]': 'horizontal()',
    '[class.el-chart--zoom]': 'zoom() && !horizontal()',
    '[class.el-chart--selecting]': 'selection.set() !== null',
    '[class.el-chart--drillable]': 'drillable()',
    '[class.el-chart--pending]': 'update.enter() === "pending"',
    '[class.el-chart--entering]': 'update.enter() === "entering"',
    '(animationend)': 'update.onAnimationEnd($event)',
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
   * Bars only. `horizontal` lists the categories down the side, top to bottom
   * in row order, and draws the values along the bottom. Long category names
   * wrap onto a second line. Set `height` to fit the rows.
   */
  readonly orientation = input<ElChartOrientation>('vertical');
  /** Radius of the rounded end of bars in pixels. In a stack only the outer end is rounded. `0` gives square bars. */
  readonly barRadius = input(4, { transform: numberAttribute });
  /**
   * Bars only. `inside` writes each value inside its bar or stack segment
   * when it fits. `outside` writes it past the end of the bar, or a stack's
   * total past the end of the stack. Labels that do not fit are left out.
   */
  readonly valueLabels = input<ElChartValueLabels>('none');
  /** Formats value labels. Defaults to `valueFormat`. With `stacked="expand"` it gets the share, from 0 to 1. */
  readonly valueLabelFormat = input<ElChartFormat | null>(null);
  /** Bars only. Emphasises the bars of the row at this index and dims the rest. */
  readonly activeIndex = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });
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
  /**
   * With `time`, rows are placed by the date under `xKey` and the axis shows
   * round dates. Rows must be in time order. A date-only string
   * (`YYYY-MM-DD`) means local midnight on that day; strings with a time
   * keep their usual meaning.
   */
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
  /** Upper value of the right y axis, for series with `axis: 'right'`. Defaults to a round number above them. */
  readonly y2Max = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });
  /** Lowest value of the right y axis. Defaults to 0, or lower when its data is negative. */
  readonly y2Min = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });
  /** Formats the right axis labels and the values of its series in the tooltip, table and announcements. */
  readonly y2Format = input<ElChartFormat | null>(null);
  /** About how many steps the y axes get. Defaults to one per 56 px of height. */
  readonly yTicks = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });
  /**
   * `log` spaces the left axis by powers of ten, for values that span several
   * orders of magnitude. Values at or below zero are left out, and series on a
   * log axis do not stack.
   */
  readonly yScale = input<ElChartYScale>('linear');
  /** Title under the x axis, e.g. "Month". */
  readonly xTitle = input('');
  /** Title beside the left y axis, e.g. "Revenue". */
  readonly yTitle = input('');
  /** Title beside the right y axis, e.g. "Margin". */
  readonly y2Title = input('');
  /** Keys of the series that are switched off. The legend's buttons change it, and the y axes rescale to what is left. */
  readonly hiddenSeries = model<readonly string[]>([]);
  /**
   * Makes legend items buttons that switch their series on and off. Alt+click,
   * a double-click or Alt+Enter shows that series alone, and a Show all button
   * brings the rest back.
   */
  readonly legendToggle = input(true, { transform: booleanAttribute });
  /**
   * `top`, `right` or `bottom` of the plot, or `none`. A legend on the right
   * sits at the inline end (the left, right to left) and moves under the plot
   * when the chart is narrower than 480 px.
   */
  readonly legendPosition = input<ElChartLegendPosition>('top');
  /**
   * Shows each series' value after its name: the value under the crosshair
   * while the pointer or the keyboard is on a point, else the last value on
   * screen. The legend does not announce it; the focused point does.
   */
  readonly legendValues = input(false, { transform: booleanAttribute });
  /**
   * With `legendValues`, the name of a last row with the sum of the shown
   * series on the left axis, e.g. "Total". Empty leaves it out.
   */
  readonly legendTotal = input('');
  /** Most series listed in the legend; the rest go behind "+ N more", a popover with their buttons. */
  readonly legendMax = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });
  /**
   * Custom content for each legend item, in place of the marker, name and
   * value. The context has the item (`label`, `color`, `hidden`, `value`) as
   * `$implicit` and its `index` in `series`. The toggle button stays around it.
   */
  readonly legendTemplate = input<TemplateRef<ElChartLegendItemContext> | null>(null);
  /** A point was clicked or tapped, or chosen with Enter or Space. */
  readonly pointClick = output<ElChartPointEvent>();
  /** A legend item was pressed. */
  readonly legendClick = output<ElChartLegendEvent>();
  /**
   * Lets people open a category: a click or Enter emits `drillDown` with the
   * row, and the app swaps in that category's rows. With `selectable` on,
   * Ctrl, ⌘ or Shift with a click still selects. Put the chart in
   * `el-chart-drill` for the breadcrumb back up and the focus moves.
   */
  readonly drillable = input(false, { transform: booleanAttribute });
  /** A category was opened by a click or Enter on a drillable chart. */
  readonly drillDown = output<ElChartDrillEvent>();
  /**
   * Links this chart to the others with the same id: moving the crosshair
   * (pointer or arrow keys) or zooming one moves the others. Only the chart
   * with keyboard focus announces its values. Charts match rows by their `xKey` value.
   */
  readonly syncId = input('');
  /**
   * Notes pinned to points or dates, drawn as numbered pins. A pin is a
   * button that opens the note; the notes are also listed in the data table
   * and the chart's description. Vertical charts only.
   */
  readonly annotations = input<readonly ElChartAnnotation[]>([]);
  /** Shows Edit and Delete on an open note, for apps that store notes. The chart only emits; the app changes `annotations`. */
  readonly annotationsEditable = input(false, { transform: booleanAttribute });
  /** Edit was pressed on an open note. */
  readonly annotationEdit = output<ElChartAnnotationEvent>();
  /** Delete was pressed on an open note. */
  readonly annotationDelete = output<ElChartAnnotationEvent>();
  /**
   * Makes the category labels on the x axis buttons, for filtering or
   * sorting by a category. They are one tab stop after the plot; the arrow
   * keys move between them. Vertical charts over categories only.
   */
  readonly axisLabelButtons = input(false, { transform: booleanAttribute });
  /** A category label was pressed (with `axisLabelButtons`). */
  readonly axisLabelClick = output<ElChartAxisLabelEvent>();
  /**
   * Makes the value labels of bars (`valueLabels`) and the point labels of
   * lines and areas (`pointLabels`) buttons that emit `labelClick`. Each set
   * is one tab stop after the plot; the arrow keys move between its labels.
   * Every label has a hit area of at least 24 × 24 px.
   */
  readonly labelButtons = input(false, { transform: booleanAttribute });
  /** A data label was pressed (with `labelButtons`). */
  readonly labelClick = output<ElChartLabelEvent>();
  /**
   * Lets people select points. `single`: a click or Space selects the point,
   * and again clears it. `multiple`: Ctrl or ⌘ with a click, or Space, adds or
   * removes a point, and Shift selects the range from the last one in the same
   * series. Selected marks get an outline and the rest dim. Enter still emits
   * `pointClick`.
   */
  readonly selectable = input<ElChartSelectable>('none');
  /** Keys of the selected points: the series key and the row's index in `data`, `"paid:3"`. Works with `[(selected)]`. */
  readonly selected = model<readonly string[]>([]);
  /** The selection changed by a click or a key: the keys and the points, for a toolbar or a table to act on. */
  readonly selectionChange = output<ElChartSelectionEvent>();
  /**
   * Lines, bands and event markers drawn with the data: a target, an
   * acceptable range, a release date. Bands sit behind the series, lines and
   * markers in front. Values on `y` and `y2` widen the axis so they stay in
   * view; ones outside a set `yMin` or `yMax` are left off the plot but stay
   * in the table and the description.
   */
  readonly references = input<readonly ElChartReference[]>([]);
  /** A draggable reference line was dragged or moved with the keys. Update `references` with `reference` to keep it. */
  readonly referenceValueChange = output<ElChartReferenceValueEvent>();
  /**
   * The part of the x axis on screen: dates or timestamps on a time axis, row
   * indexes on a category axis, both ends included. Null shows every row. Set
   * it from a select ("Last 7 days"), bind it with `[(range)]`, or share it
   * with an `el-chart-brush`. Zooming and panning change it.
   */
  readonly range = model<ElChartRange | null>(null);
  /**
   * Lets people zoom and pan the x axis: buttons above the plot, the + and -
   * keys, Ctrl or ⌘ with the wheel, a pinch, a drag to pan, and a double-click
   * to reset. When zoomed, the arrow keys pan past the edge.
   */
  readonly zoom = input(false, { transform: booleanAttribute });
  /** The mark before each series in the tooltip: `square`, `dot`, `line` or `dashed`. */
  readonly tooltipIndicator = input<ElChartTooltipIndicator>('square');
  /** Leaves the category heading out of the tooltip. */
  readonly tooltipHideLabel = input(false, { transform: booleanAttribute });
  /** Leaves the colour marks out of the tooltip. */
  readonly tooltipHideIndicator = input(false, { transform: booleanAttribute });
  /**
   * Custom content for the tooltip card. The context has the rows as
   * `$implicit` (label, colour and formatted value), `heading` and `index`, the
   * row's index in `data`. The live announcement stays the same.
   */
  readonly tooltipTemplate = input<TemplateRef<ElChartTooltipContext> | null>(null);
  /**
   * Bars grow, lines draw and areas fill in the first time the chart scrolls
   * into view, once. Set false to draw at once. Off under reduced motion.
   */
  readonly animate = input(true, { transform: booleanAttribute });
  /** Shows the legend when there are two or more series. Same as `legendPosition="none"` when false. */
  readonly legend = input(true, { transform: booleanAttribute });
  /** Horizontal grid lines at each y tick. */
  readonly grid = input(true, { transform: booleanAttribute });
  /** Shows the data table under the chart. It is always there for screen readers. */
  readonly showTable = input(false, { transform: booleanAttribute });
  /** Shown in place of the plot when `data` is empty. */
  readonly emptyText = input('No data to show');

  private readonly locale = inject(LOCALE_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly plotRef = viewChild<ElementRef<HTMLElement>>('plot');
  private readonly xAxisRef = viewChild<ElementRef<HTMLElement>>('xAxis');

  protected readonly hintId = `el-chart-hint-${nextChartId++}`;

  /** The enter animation, and the update that moves the marks to new data. */
  protected readonly update = new ChartUpdate({
    host: this.host,
    animate: this.animate,
    xKey: this.xKey,
    log: () => this.log(),
    inView: (data) => this.inView(data),
    stacksOf: (rows) => this.stacksOf(rows),
    domainOf: (rows, stacks) => this.domainOf(rows, stacks),
    domain2Of: (rows, stacks) => this.domain2Of(rows, stacks),
  });
  private readonly motion = inject(ElMotion);

  /** Measured plot width in pixels. */
  protected readonly width = signal(DEFAULT_WIDTH);
  /** Show every n-th x label, so they do not overlap on narrow screens. */
  protected readonly xLabelStep = signal(1);
  /** Index of the category under the pointer or the keyboard. */
  protected readonly active = signal<number | null>(null);
  protected readonly announcement = signal('');
  private focused = false;

  /** Whether the chart is laid out right to left, so the axes have changed sides. */
  private readonly rtl = signal(false);

  private readonly log = computed(() => this.yScale() === 'log');

  /** Every series, switched off or not, for the legend. */
  private readonly allSeries = computed<ResolvedSeries[]>(() => {
    const stacking = !!this.stacked();
    const log = this.log();
    return this.series().map((s, i) => {
      const type = s.type ?? this.type();
      const axis: ElChartAxis = s.axis === 'right' ? 'right' : 'left';
      return {
        key: s.key,
        label: s.label,
        color: s.color || chartColor(i),
        type,
        axis,
        stacked: stacking && type !== 'line' && !(log && axis === 'left'),
      };
    });
  });

  /** The series that are drawn: every one not in `hiddenSeries`. */
  protected readonly resolvedSeries = computed<ResolvedSeries[]>(() => {
    const hidden = this.hiddenSeries();
    return this.allSeries().filter((s) => !hidden.includes(s.key));
  });

  /** Key of the series under the pointer or on a hovered or focused legend item. */
  protected readonly hoveredSeries = signal<string | null>(null);
  /** Index (among drawn series) of the series chosen with the keyboard, or null for all of them. */
  protected readonly activeSeries = signal<number | null>(null);

  /** Key of the series to emphasise, if any. */
  protected readonly emphasised = computed(() => {
    // A series chosen with the keyboard wins over one under a resting pointer.
    const keyboard = this.activeSeries();
    const chosen = keyboard === null ? null : (this.resolvedSeries()[keyboard]?.key ?? null);
    const hovered = this.hoveredSeries();
    // A legend item switched off while under the pointer emphasises nothing.
    const drawn = hovered !== null && this.resolvedSeries().some((s) => s.key === hovered);
    return chosen ?? (drawn ? hovered : null);
  });

  /** True when some series use the right y axis. */
  protected readonly dual = computed(() =>
    this.resolvedSeries().some((s) => s.axis === 'right'),
  );

  /** True when some series are bars. */
  protected readonly hasBars = computed(() =>
    this.resolvedSeries().some((s) => s.type === 'bar'),
  );

  /** A series' name, with the side of its axis when there are two axes: "Margin (right axis)". */
  protected seriesName(si: number): string {
    return this.nameOf(this.resolvedSeries()[si]);
  }

  private nameOf(s: ResolvedSeries | undefined): string {
    if (!s) {
      return '';
    }
    if (!this.dual()) {
      return s.label;
    }
    const side = (s.axis === 'left') !== this.rtl() ? 'left' : 'right';
    return `${s.label} (${side} axis)`;
  }

  /** True when the legend is drawn: it is on, there are two or more series and there is data. */
  protected readonly showLegend = computed(
    () =>
      this.legend() &&
      this.legendPosition() !== 'none' &&
      this.series().length > 1 &&
      !this.empty(),
  );

  /** Legend items, values and total, and the series it hides and highlights. */
  protected readonly seriesLegend = new ChartSeriesLegend({
    legendValues: this.legendValues,
    legendTotal: this.legendTotal,
    hiddenSeries: this.hiddenSeries,
    allSeries: () => this.allSeries(),
    series: () => this.resolvedSeries(),
    targetRows: () => this.targetRows(),
    active: () => this.active(),
    activeSeries: this.activeSeries,
    hoveredSeries: this.hoveredSeries,
    rowValues: (i) => this.rowValues(i, true),
    nameOf: (s) => this.nameOf(s),
    value: (row, key) => this.value(row, key),
    formatValue: () => this.formatValue(),
    emit: (event) => this.legendClick.emit(event),
  });

  protected readonly isTime = computed(() => this.xType() === 'time');

  /** Timestamps of every row with `xType="time"`, else null. */
  private readonly allTimes = computed(() =>
    this.isTime() ? this.data().map((row) => toTime(row[this.xKey()])) : null,
  );

  /** First and last row on screen, from `range`. */
  protected readonly view = computed(() =>
    rangeIndexes(this.range(), this.data().length, this.allTimes()),
  );

  /** True when `range` leaves some rows off screen. */
  readonly zoomed = computed(() => {
    const [a, b] = this.view();
    return a > 0 || b < this.data().length - 1;
  });

  /** The rows of `data` that are on screen. */
  private inView(data: readonly ElChartDatum[]): readonly ElChartDatum[] {
    if (!this.zoomed()) {
      return data;
    }
    const [a, b] = this.view();
    return data.slice(a, b + 1);
  }

  /** The rows on screen with their new values: the table, tooltip and labels read these. */
  private readonly targetRows = computed(() => this.inView(this.data()));

  /** The rows on screen as drawn: during an update, between the old and the new values. */
  private readonly rows = computed(() => {
    const tween = this.update.tween();
    return tween
      ? this.inView(tweenRows(tween.from, tween.to, this.update.progress(), this.xKey()))
      : this.targetRows();
  });

  /** Bars running along the x axis, with the categories down the side. Every series must be a bar on the left axis. */
  protected readonly horizontal = computed(
    () =>
      this.orientation() === 'horizontal' &&
      this.resolvedSeries().length > 0 &&
      this.resolvedSeries().every((s) => s.type === 'bar' && s.axis === 'left'),
  );

  /** Length of the value axis in pixels: the height, or the width for horizontal bars. */
  private readonly valueLength = computed(() =>
    this.horizontal() ? this.width() : this.height(),
  );

  /** Number of steps on the value axis that fit its length, or `yTicks`. */
  private readonly tickCount = computed(() => {
    const wanted = this.yTicks();
    if (wanted !== undefined && wanted >= 1) {
      return Math.round(wanted);
    }
    return this.horizontal()
      ? Math.max(2, Math.floor(this.width() / VALUE_TICK_ROOM))
      : tickCountFor(this.height());
  });

  /** Timestamps of the rows with `xType="time"`, else empty. */
  private readonly times = computed(() =>
    this.isTime() ? this.rows().map((row) => toTime(row[this.xKey()])) : [],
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
    return this.rows().map((row) => String(row[this.xKey()] ?? ''));
  });

  protected readonly empty = computed(() => this.rows().length === 0);

  private readonly numberFormat = computed(
    () => new Intl.NumberFormat(this.locale),
  );

  private readonly formatValue = computed<ElChartFormat>(
    () => this.valueFormat() ?? ((v) => this.numberFormat().format(v)),
  );

  /** Formats a value of series `si`: `y2Format` for the right axis, else `valueFormat`. */
  private formatFor(si: number): ElChartFormat {
    if (this.resolvedSeries()[si]?.axis === 'right') {
      return this.y2Format() ?? ((v) => this.numberFormat().format(v));
    }
    return this.formatValue();
  }

  /** True when series `si` is in a 100 % stack, where values read as shares. */
  private isExpanded(si: number): boolean {
    return this.stacked() === 'expand' && !!this.resolvedSeries()[si]?.stacked;
  }

  /** True for an axis whose stacks reach 100 %, so it reads in percent. */
  private expandedAxis(axis: ElChartAxis): boolean {
    return (
      this.stacked() === 'expand' &&
      this.resolvedSeries().some((s) => s.stacked && s.axis === axis)
    );
  }

  /**
   * Start and end of each value in its stack, or null for series that do not
   * stack. Bars and areas stack separately, and so does each axis.
   */
  private readonly stacks = computed(() => this.stacksOf(this.rows()));

  /** Stack spans of the rows with their new values. */
  private readonly targetStacks = computed(() =>
    this.update.tween() ? this.stacksOf(this.targetRows()) : this.stacks(),
  );

  private stacksOf(rows: readonly ElChartDatum[]): (ElChartStackSpan | null)[][] | null {
    const series = this.resolvedSeries();
    if (!series.some((s) => s.stacked)) {
      return null;
    }
    const matrix: (ElChartStackSpan | null)[][] = rows.map(() =>
      series.map(() => null),
    );
    const groups = new Map<string, number[]>();
    series.forEach((s, si) => {
      if (s.stacked) {
        const group = `${s.axis}-${s.type === 'bar' ? 'bar' : 'area'}`;
        groups.set(group, [...(groups.get(group) ?? []), si]);
      }
    });
    for (const members of groups.values()) {
      const spans = stackValues(
        rows,
        members.map((si) => series[si].key),
        this.stacked() === 'expand',
      );
      spans.forEach((row, i) =>
        row.forEach((span, j) => (matrix[i][members[j]] = span)),
      );
    }
    return matrix;
  }

  private readonly percentFormat = computed(
    () =>
      new Intl.NumberFormat(this.locale, {
        style: 'percent',
        maximumFractionDigits: 0,
      }),
  );

  /** Lowest and highest value drawn against `axis`: stack ends, or the values. */
  private extentOf(
    axis: ElChartAxis,
    rows: readonly ElChartDatum[],
    stacks: (ElChartStackSpan | null)[][] | null,
    positiveOnly = false,
  ): [number, number] | null {
    let min = Infinity;
    let max = -Infinity;
    this.resolvedSeries().forEach((s, si) => {
      if (s.axis !== axis) {
        return;
      }
      rows.forEach((row, i) => {
        const span = s.stacked ? stacks?.[i][si] : null;
        const values = span ? span : [this.value(row, s.key)];
        for (const v of values) {
          if (v !== null && Number.isFinite(v) && (!positiveOnly || v > 0)) {
            min = Math.min(min, v);
            max = Math.max(max, v);
          }
        }
      });
    });
    for (const v of this.reference.valuesOn(axis === 'left' ? 'y' : 'y2')) {
      if (!positiveOnly || v > 0) {
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
    return min === Infinity ? null : [min, max];
  }

  /** Range of the left y axis for these rows. */
  private domainOf(
    rows: readonly ElChartDatum[],
    stacks: (ElChartStackSpan | null)[][] | null,
  ): [number, number] {
    const yMin = this.yMin();
    const yMax = this.yMax();
    if (this.log()) {
      const extent = this.extentOf('left', rows, stacks, true);
      const low = yMin !== undefined && yMin > 0 ? yMin : (extent?.[0] ?? 1);
      const high = yMax !== undefined && yMax > low ? yMax : (extent?.[1] ?? low * 10);
      const [logLo, logHi] = logDomain(low, high);
      return [
        yMin !== undefined && yMin > 0 ? yMin : logLo,
        yMax !== undefined && yMax > low ? yMax : logHi,
      ];
    }
    const [lo, hi] = this.extentOf('left', rows, stacks) ?? [0, 0];
    const min = yMin ?? Math.min(0, lo);
    const max = yMax ?? Math.max(0, hi);
    const [niceLo, niceHi] = niceDomain(min, max, this.tickCount());
    return [yMin ?? niceLo, yMax ?? niceHi];
  }

  /** Range of the right y axis for these rows. */
  private domain2Of(
    rows: readonly ElChartDatum[],
    stacks: (ElChartStackSpan | null)[][] | null,
  ): [number, number] {
    const [lo, hi] = this.extentOf('right', rows, stacks) ?? [0, 0];
    const min = this.y2Min() ?? Math.min(0, lo);
    const max = this.y2Max() ?? Math.max(0, hi);
    const [niceLo, niceHi] = niceDomain(min, max, this.tickCount());
    return [this.y2Min() ?? niceLo, this.y2Max() ?? niceHi];
  }

  /** Ranges of both y axes once an update ends: ticks and their format come from these. */
  private readonly targetDomain = computed(() =>
    this.domainOf(this.targetRows(), this.targetStacks()),
  );
  private readonly targetDomain2 = computed(() =>
    this.domain2Of(this.targetRows(), this.targetStacks()),
  );

  /**
   * Ranges of the y axes as drawn. During an update they move from the old
   * range to the new one with the values, so nothing jumps.
   */
  private readonly domain = computed(() => {
    const tween = this.update.tween();
    return tween
      ? tweenDomain(tween.domain, this.targetDomain(), this.update.progress(), this.log())
      : this.targetDomain();
  });
  private readonly domain2 = computed(() => {
    const tween = this.update.tween();
    return tween
      ? tweenDomain(tween.domain2, this.targetDomain2(), this.update.progress(), false)
      : this.targetDomain2();
  });

  /**
   * The value scale of the left axis: data value to y position, or to x
   * position for horizontal bars. Outside value labels get room at the ends.
   */
  private readonly y = computed(() => {
    const [low, high] = this.barLabels.room();
    const scale = this.log() ? logScale : linearScale;
    return this.horizontal()
      ? scale(this.domain(), [low, this.width() - high])
      : scale(this.domain(), [this.height() - low, high]);
  });

  /** The value scale of the right axis. */
  private readonly y2 = computed(() => {
    const [low, high] = this.barLabels.room();
    return linearScale(this.domain2(), [this.height() - low, high]);
  });

  /** The scale series `si` is drawn against. */
  private scaleOf(si: number): (value: number) => number {
    return this.resolvedSeries()[si]?.axis === 'right' ? this.y2() : this.y();
  }

  protected readonly leftTicks = computed(() => {
    // During an update the new ticks slide into place with the scale.
    const [lo, hi] = this.domain();
    const [tlo, thi] = this.targetDomain();
    const format = this.tickFormatter();
    const y = this.y();
    const length = this.valueLength();
    const values = this.log()
      ? logTicks(tlo, thi, this.tickCount())
      : niceTicks(tlo, thi, this.tickCount());
    return values
      .filter((value) => value >= lo && value <= hi)
      .map((value) => ({
        value,
        label: format(value),
        y: y(value),
        percent: (y(value) / length) * 100,
      }));
  });

  /** Ticks of the right y axis. It has no grid lines of its own. */
  protected readonly rightTicks = computed(() => {
    if (!this.dual() || this.horizontal()) {
      return [];
    }
    const [lo, hi] = this.domain2();
    const [tlo, thi] = this.targetDomain2();
    const format = this.tickFormatter2();
    const y = this.y2();
    const height = this.height();
    return niceTicks(tlo, thi, this.tickCount())
      .filter((value) => value >= lo && value <= hi)
      .map((value) => ({
        value,
        label: format(value),
        percent: (y(value) / height) * 100,
      }));
  });

  /** True when the value axis runs through zero, so the zero line is drawn stronger. */
  protected readonly crossesZero = computed(() => {
    const [lo, hi] = this.domain();
    return lo < 0 && hi > 0;
  });

  private axisFormat(lo: number, hi: number): ElChartFormat {
    const compact = Math.max(Math.abs(lo), Math.abs(hi)) >= 10_000;
    const format = compact
      ? new Intl.NumberFormat(this.locale, { notation: 'compact' })
      : this.numberFormat();
    return (v) => format.format(v);
  }

  private readonly tickFormatter = computed<ElChartFormat>(() => {
    const custom = this.tickFormat();
    if (custom) {
      return custom;
    }
    if (this.expandedAxis('left')) {
      const percent = this.percentFormat();
      return (v) => percent.format(v);
    }
    const [lo, hi] = this.targetDomain();
    return this.axisFormat(lo, hi);
  });

  private readonly tickFormatter2 = computed<ElChartFormat>(() => {
    const custom = this.y2Format();
    if (custom) {
      return custom;
    }
    if (this.expandedAxis('right')) {
      const percent = this.percentFormat();
      return (v) => percent.format(v);
    }
    const [lo, hi] = this.targetDomain2();
    return this.axisFormat(lo, hi);
  });

  /** Where each row sits on the x axis. On a time axis, a band is as wide as the closest two rows allow. */
  protected readonly bands = computed<ElChartBand[]>(() => {
    const width = this.width();
    if (this.horizontal()) {
      return bandScale(this.rows().length, [0, this.height()], 0.2, 0.1);
    }
    if (!this.isTime()) {
      return bandScale(this.rows().length, [0, width], 0.2, 0.1);
    }
    const times = this.times();
    const layout = this.timeLayout();
    if (!layout) {
      return times.map(() => ({ start: 0, width: 0, centre: 0 }));
    }
    const { x, slot, pad } = layout;
    let previous = pad;
    return times.map((t) => {
      const centre = Number.isFinite(t) ? x(t) : previous;
      previous = centre;
      return { start: centre - slot / 2, width: slot, centre };
    });
  });

  /** On a time axis: where a timestamp sits in plot pixels, and how wide a row's band is. */
  private readonly timeLayout = computed(() => {
    const domain = this.timeDomain();
    if (!this.isTime() || !domain) {
      return null;
    }
    const width = this.width();
    const [t0, t1] = domain;
    const span = t1 - t0;
    let gap = span || 1;
    let last = NaN;
    for (const t of this.times()) {
      if (Number.isFinite(t)) {
        if (Number.isFinite(last) && t > last) {
          gap = Math.min(gap, t - last);
        }
        last = t;
      }
    }
    const share = span ? gap / span : 1;
    const pad = this.hasBars() ? Math.min(MAX_BAR, (width * share) / 2) : 0;
    const x = span
      ? linearScale([t0, t1], [pad, width - pad])
      : () => width / 2;
    const slot = Math.max(1, (width - pad * 2) * share * 0.8);
    return { x, slot, pad, t0, t1 };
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

  /** Category names down the side of horizontal bars, at the centre of each row. */
  protected readonly categoryLabels = computed(() => {
    const height = this.height();
    return this.bands().map((band, i) => ({
      label: this.categories()[i],
      percent: (band.centre / height) * 100,
    }));
  });

  protected readonly xLabels = computed(() => {
    const width = this.width();
    const step = this.xLabelStep();
    const domain = this.timeDomain();
    if (this.horizontal()) {
      // The values run along the bottom.
      return this.leftTicks().map((tick, i) => ({
        label: tick.label,
        percent: tick.percent,
        hidden: i % step !== 0,
        edge:
          tick.y < EDGE_ROOM / 2
            ? 'start'
            : tick.y > width - EDGE_ROOM / 2
              ? 'end'
              : null,
      }));
    }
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

  /** Base line of the left axis: zero when it is on the axis, else the bottom. */
  protected readonly baseline = computed(() => {
    const [lo, hi] = this.domain();
    return this.y()(Math.min(Math.max(0, lo), hi));
  });

  /** Base line of the right axis, for its bars and areas. */
  private readonly baseline2 = computed(() => {
    const [lo, hi] = this.domain2();
    return this.y2()(Math.min(Math.max(0, lo), hi));
  });

  private baseOf(si: number): number {
    return this.resolvedSeries()[si]?.axis === 'right' ? this.baseline2() : this.baseline();
  }

  private value(row: ElChartDatum, key: string): number | null {
    const v = row[key];
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  }

  protected readonly marks = computed<Mark[]>(() => {
    const series = this.resolvedSeries();
    const rows = this.rows();
    const bands = this.bands();
    const stacks = this.stacks();
    const curve = this.curve();
    const gaps = this.gaps();
    const radius = Math.max(0, this.barRadius());
    const focus = this.activeIndex();
    const chosen = this.selection.set();
    const offset = this.view()[0];
    // One path per series. With `activeIndex` the other rows, and with a
    // selection the bars not selected, go in a second, dimmed path.
    const split = (key: string, bars: { i: number; d: string }[]) => {
      const keep = (i: number) =>
        chosen ? chosen.has(`${key}:${i + offset}`) : focus === undefined || i === focus;
      return {
        d: bars
          .filter((bar) => keep(bar.i))
          .map((bar) => bar.d)
          .join(''),
        dim: bars
          .filter((bar) => !keep(bar.i))
          .map((bar) => bar.d)
          .join(''),
        selected: !!chosen,
      };
    };
    const shape = this.horizontal()
      ? (start: number, size: number, from: number, to: number, r: number) =>
          barPathH(start, size, from, to, r)
      : (start: number, size: number, from: number, to: number, r: number) =>
          barPath(start, size, from, to, r);
    // Only the outer end of each stack of bars is rounded: the last series
    // going up and the last going down, per axis.
    const outer = rows.map((_, i) => {
      const ends = new Map<ElChartAxis, { up: number; down: number }>();
      series.forEach((s, si) => {
        const span = s.type === 'bar' && s.stacked ? stacks?.[i][si] : null;
        if (!span) {
          return;
        }
        const end = ends.get(s.axis) ?? { up: -1, down: -1 };
        if (span[1] > span[0]) {
          end.up = si;
        } else if (span[1] < span[0]) {
          end.down = si;
        }
        ends.set(s.axis, end);
      });
      return ends;
    });
    return series.map((s, si) => {
      const y = this.scaleOf(si);
      const base = this.baseOf(si);
      const mark = { key: s.key, color: s.color, type: s.type, stacked: s.stacked, si, base };
      if (s.type === 'bar') {
        return {
          ...mark,
          ...split(
            s.key,
            rows.flatMap((row, i) => {
              const { start, size } = this.barSlot(bands[i], si);
              let from = base;
              let to: number;
              let rounded = true;
              if (s.stacked) {
                const span = stacks?.[i][si];
                if (!span) {
                  return [];
                }
                const end = outer[i].get(s.axis);
                rounded = end?.up === si || end?.down === si;
                from = y(span[0]);
                to = y(span[1]);
              } else {
                const v = this.value(row, s.key);
                if (v === null || (this.log() && s.axis === 'left' && v <= 0)) {
                  return [];
                }
                to = y(v);
              }
              const d = shape(start, size, from, to, rounded ? radius : 0);
              return d ? [{ i, d }] : [];
            }),
          ),
        };
      }
      const top = rows.map((row, i) => {
        if (s.stacked) {
          const span = stacks?.[i][si];
          return span ? { x: bands[i].centre, y: y(span[1]) } : null;
        }
        const v = this.value(row, s.key);
        return v === null || (this.log() && s.axis === 'left' && v <= 0)
          ? null
          : { x: bands[i].centre, y: y(v) };
      });
      const line = linePath(top, curve, gaps);
      if (s.type === 'line') {
        return { ...mark, d: line };
      }
      const bottom = rows.map((_, i) => {
        const span = s.stacked ? stacks?.[i][si] : null;
        if (s.stacked && !span) {
          return null;
        }
        return { x: bands[i].centre, y: span ? y(span[0]) : base };
      });
      return { ...mark, d: areaPath(top, bottom, curve, gaps), line };
    });
  });

  /** Marks in drawing order: bars, then areas, then lines on top. */
  protected readonly orderedMarks = computed(() => {
    const rank: Record<ElChartType, number> = { bar: 0, area: 1, line: 2 };
    return [...this.marks()].sort((a, b) => rank[a.type] - rank[b.type] || a.si - b.si);
  });

  /** True when some series are areas filled with a gradient. */
  protected readonly gradients = computed(
    () => this.fill() === 'gradient' && this.resolvedSeries().some((s) => s.type === 'area'),
  );

  /**
   * Slot of each bar series across a band, and how many slots there are: one
   * per bar series side by side, one per stack of bars. -1 for lines and areas.
   */
  private readonly barSlots = computed(() => {
    const keys: string[] = [];
    const slotOf = this.resolvedSeries().map((s, si) => {
      if (s.type !== 'bar') {
        return -1;
      }
      const key = s.stacked ? `stack-${s.axis}` : `bar-${si}`;
      if (!keys.includes(key)) {
        keys.push(key);
      }
      return keys.indexOf(key);
    });
    return { slotOf, count: Math.max(1, keys.length) };
  });

  /** Where series `si` sits across a band of bars: its start and thickness. */
  private barSlot(band: ElChartBand, si: number): { start: number; size: number } {
    const { slotOf, count: n } = this.barSlots();
    const slot = Math.max(0, slotOf[si] ?? 0);
    const size = Math.max(
      1,
      Math.min(MAX_BAR, (band.width - BAR_GAP * (n - 1)) / n),
    );
    const groupWidth = size * n + BAR_GAP * (n - 1);
    return { start: band.centre - groupWidth / 2 + slot * (size + BAR_GAP), size };
  }

  /** Value labels of the bars. */
  protected readonly barLabels = new ChartValueLabels({
    valueLabels: this.valueLabels,
    valueLabelFormat: this.valueLabelFormat,
    activeIndex: this.activeIndex,
    series: () => this.resolvedSeries(),
    hasBars: () => this.hasBars(),
    empty: () => this.empty(),
    horizontal: () => this.horizontal(),
    width: () => this.width(),
    height: () => this.height(),
    rows: () => this.rows(),
    targetRows: () => this.targetRows(),
    stacks: () => this.stacks(),
    bands: () => this.bands(),
    value: (row, key) => this.value(row, key),
    formatFor: (si) => this.formatFor(si),
    isExpanded: (si) => this.isExpanded(si),
    expandedAxis: (axis) => this.expandedAxis(axis),
    shareText: (i, si) => this.shareText(i, si),
    scaleOf: (si) => this.scaleOf(si),
    baseOf: (si) => this.baseOf(si),
    barSlot: (band, si) => this.barSlot(band, si),
  });

  /** Distance between neighbouring rows on the category axis, in pixels. */
  private categoryStep(): number {
    const bands = this.bands();
    const length = this.horizontal() ? this.height() : this.width();
    return bands.length > 1 ? bands[1].centre - bands[0].centre : length;
  }

  /**
   * Where a value of the category axis sits along it, in pixels, or null when
   * it is not on the axis. `start` and `end` give the edges of a category's
   * slot, so a band covers whole categories.
   */
  private categoryPosition(
    value: unknown,
    edge: 'centre' | 'start' | 'end' = 'centre',
  ): number | null {
    const layout = this.timeLayout();
    if (layout) {
      const t = toTime(value);
      return Number.isFinite(t) && t >= layout.t0 && t <= layout.t1 ? layout.x(t) : null;
    }
    if (this.isTime()) {
      return null;
    }
    const key = this.xKey();
    const text = String(value ?? '');
    const i = this.rows().findIndex((row) => String(row[key] ?? '') === text);
    const band = this.bands()[i];
    if (!band) {
      return null;
    }
    const length = this.horizontal() ? this.height() : this.width();
    const half = this.categoryStep() / 2;
    if (edge === 'start') {
      return Math.max(0, band.centre - half);
    }
    if (edge === 'end') {
      return Math.min(length, band.centre + half);
    }
    return band.centre;
  }

  /** Reference lines, bands and markers: where they sit, dragged values, table rows. */
  protected readonly reference = new ChartReferences({
    references: this.references,
    empty: () => this.empty(),
    horizontal: () => this.horizontal(),
    log: () => this.log(),
    dual: () => this.dual(),
    y: () => this.y(),
    y2: () => this.y2(),
    domain: () => this.domain(),
    domain2: () => this.domain2(),
    categoryPosition: (value, edge) => this.categoryPosition(value, edge),
    valueText: (value, axis) => this.referenceValueText(value, axis),
  });

  /** Handles of the draggable reference lines. */
  protected readonly handles = new ChartReferenceHandles({
    references: this.reference,
    width: () => this.width(),
    height: () => this.height(),
    log: () => this.log(),
    rtl: () => this.rtl(),
    plot: () => this.plotRef()?.nativeElement,
    valueText: (value, axis) => this.referenceValueText(value, axis),
    emit: (event) => this.referenceValueChange.emit(event),
  });

  /** Labels of the references, placed clear of each other and of the data. */
  protected readonly referenceLabels = new ChartReferenceLabels({
    references: this.reference,
    handles: this.handles,
    width: () => this.width(),
    height: () => this.height(),
    empty: () => this.empty(),
    horizontal: () => this.horizontal(),
    bands: () => this.bands(),
    rowCount: () => this.rows().length,
    series: () => this.resolvedSeries(),
    stacks: () => this.stacks(),
    scaleOf: (si) => this.scaleOf(si),
    baseOf: (si) => this.baseOf(si),
    topValue: (i, si) => this.topValue(i, si),
    barSlot: (band, si) => this.barSlot(band, si),
  });

  /** A reference value in words: a formatted number, a category or a date. */
  private referenceValueText(value: unknown, axis: ElChartReferenceAxis): string {
    if (axis === 'x') {
      if (this.isTime()) {
        const t = toTime(value);
        return Number.isFinite(t) ? this.dateFormat()(new Date(t)) : String(value ?? '');
      }
      return String(value ?? '');
    }
    if (typeof value !== 'number') {
      return String(value ?? '');
    }
    if (axis === 'y2') {
      const format = this.y2Format();
      return format ? format(value) : this.numberFormat().format(value);
    }
    return this.expandedAxis('left')
      ? this.percentFormat().format(value)
      : this.formatValue()(value);
  }

  protected readonly activeBand = computed(() => {
    const i = this.active();
    return i === null ? null : (this.bands()[i] ?? null);
  });

  /** Top of each series at row `i`: the value, or the end of its stack. */
  private topValue(i: number, si: number): number | null {
    const s = this.resolvedSeries()[si];
    if (!s) {
      return null;
    }
    if (s.stacked) {
      return this.stacks()?.[i]?.[si]?.[1] ?? null;
    }
    const row = this.rows()[i];
    const v = row ? this.value(row, s.key) : null;
    // A log axis has no place for zero or less.
    return v !== null && this.log() && s.axis === 'left' && v <= 0 ? null : v;
  }

  /** Dots of the lines and areas, and point labels. */
  protected readonly points = new ChartPoints({
    dots: this.dots,
    pointLabels: this.pointLabels,
    empty: () => this.empty(),
    width: () => this.width(),
    active: () => this.active(),
    activeBand: () => this.activeBand(),
    bands: () => this.bands(),
    rowCount: () => this.rows().length,
    targetRows: () => this.targetRows(),
    series: () => this.resolvedSeries(),
    value: (row, key) => this.value(row, key),
    topValue: (i, si) => this.topValue(i, si),
    scaleOf: (si) => this.scaleOf(si),
    isExpanded: (si) => this.isExpanded(si),
    shareText: (i, si) => this.shareText(i, si),
    formatFor: (si) => this.formatFor(si),
  });

  /** Share of row `i` that series `si` has, as a percentage, from its stack span. */
  private shareText(i: number, si: number): string {
    const span = this.targetStacks()?.[i]?.[si];
    return span ? this.percentFormat().format(Math.abs(span[1] - span[0])) : '';
  }

  /** Id of the gradient a series' area uses with `fill="gradient"`. */
  protected gradientId(si: number): string {
    return `${this.hintId}-fill-${si}`;
  }

  protected readonly tooltipRows = computed<ElChartTooltipRow[]>(() => {
    const i = this.active();
    if (i === null || !this.targetRows()[i]) {
      return [];
    }
    return this.rowValues(i, true).map((value, si) => ({
      label: this.seriesName(si),
      color: this.resolvedSeries()[si].color,
      value,
    }));
  });

  /** Where the tooltip goes, beside the active category. */
  protected readonly tooltipPlacement = computed(() => {
    const band = this.activeBand();
    return band ? tooltipPlacement(band, this.width(), this.height(), this.horizontal()) : null;
  });

  protected readonly tableColumns = computed(() => [
    this.xLabel() || this.xKey(),
    ...this.resolvedSeries().map((_, si) => this.seriesName(si)),
  ]);

  protected readonly tableRows = computed(() =>
    this.targetRows().map((_, i) => [this.categories()[i], ...this.rowValues(i)]),
  );

  /** Each series' value at row `i`, formatted. With `withShare` and 100 % stacks, the share follows in brackets. */
  private rowValues(i: number, withShare = false): string[] {
    const row = this.targetRows()[i];
    return this.resolvedSeries().map((s, si) => {
      const v = this.value(row, s.key);
      if (v === null) {
        return 'No value';
      }
      const format = this.formatFor(si);
      return withShare && this.isExpanded(si)
        ? `${format(v)} (${this.shareText(i, si)})`
        : format(v);
    });
  }

  constructor() {
    effect(() => {
      const data = this.data();
      untracked(() => this.update.onData(data));
    });
    // Reduced motion, animate=false or leaving the screen mid-update: show the end state.
    effect(() => {
      if (this.motion.reduced() || !this.animate() || !this.update.onScreen()) {
        untracked(() => this.update.end());
      }
    });
    afterNextRender(() => {
      this.rtl.set(this.isRtl(this.host.nativeElement));
      // A tap outside the chart hides the tooltip a tap opened.
      const doc = this.host.nativeElement.ownerDocument;
      const outside = (event: PointerEvent) => {
        if (!this.focused && !this.host.nativeElement.contains(event.target as Node)) {
          this.active.set(null);
          this.hoveredSeries.set(null);
        }
      };
      doc.addEventListener('pointerdown', outside);
      this.destroyRef.onDestroy(() => doc.removeEventListener('pointerdown', outside));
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
    // Place reference labels again with their real widths, which depend on the font.
    afterRenderEffect(() => {
      const labels = this.referenceLabels.labels();
      this.referenceLabels.measure(this.plotRef()?.nativeElement, labels);
    });
  }

  private measure(): void {
    const plot = this.plotRef()?.nativeElement;
    if (!plot) {
      return;
    }
    this.checkDirection();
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

  /** Zoom and pan. */
  protected readonly zoomer = new ChartZoom({
    zoom: this.zoom,
    horizontal: () => this.horizontal(),
    dataLength: () => this.data().length,
    view: () => this.view(),
    zoomed: () => this.zoomed(),
    range: this.range,
    allTimes: () => this.allTimes(),
    active: this.active,
    categories: () => this.categories(),
    isRtl: (element) => this.isRtl(element),
    announce: (text) => this.announcement.set(text),
  });

  /** Shows every row again. */
  resetZoom(): void {
    this.zoomer.reset();
  }

  protected onPointerDown(event: PointerEvent): void {
    this.zoomer.onPointerDown(event);
    this.onPointer(event);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.zoomer.onPointerMove(event)) {
      this.onPointer(event);
    }
  }

  protected onPointer(event: PointerEvent): void {
    const plot = event.currentTarget as HTMLElement;
    const rect = plot.getBoundingClientRect();
    if (this.horizontal()) {
      const index = bandIndexAt(event.clientY - rect.top, this.rows().length, [0, rect.height]);
      this.active.set(index < 0 ? null : index);
      return;
    }
    let position = event.clientX - rect.left;
    if (this.isRtl(plot)) {
      position = rect.width - position;
    }
    const index = this.isTime()
      ? nearestIndex(this.centres(), (position / rect.width) * this.width())
      : bandIndexAt(position, this.rows().length, [0, rect.width]);
    this.active.set(index < 0 ? null : index);
  }

  protected onPointerLeave(event: PointerEvent): void {
    this.hoveredSeries.set(null);
    // After a tap the tooltip stays until a tap elsewhere.
    if (!this.focused && event.pointerType !== 'touch') {
      this.active.set(null);
    }
  }

  /** Reads the layout direction again, so the axis names follow a change of `dir`. */
  private checkDirection(): void {
    const rtl = this.isRtl(this.host.nativeElement);
    if (rtl !== this.rtl()) {
      this.rtl.set(rtl);
    }
  }

  protected onFocus(): void {
    this.checkDirection();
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

  /** First drawn series with a value in row `i`, or 0. */
  private firstSeriesAt(i: number): number {
    const row = this.rows()[i];
    const found = this.resolvedSeries().findIndex(
      (s) => row && this.value(row, s.key) !== null,
    );
    return Math.max(0, found);
  }

  /** Emits `pointClick` for point `i` of series `si`, and `drillDown` too when `drill` is set on a drillable chart. */
  private emitPoint(i: number, si: number, drill = false): void {
    const row = this.targetRows()[i];
    const s = this.resolvedSeries()[si];
    if (!row || !s) {
      return;
    }
    const point: ElChartPointEvent = {
      key: s.key,
      index: i + this.view()[0],
      x: row[this.xKey()] as ElChartPointEvent['x'],
      value: this.value(row, s.key),
    };
    this.pointClick.emit(point);
    if (drill && this.drillable()) {
      this.drillDown.emit(point);
    }
  }

  /** Crosshair and zoomed range shared with the charts of `syncId`. */
  private readonly syncLink = new ChartSyncLink({
    syncId: this.syncId,
    rows: () => this.rows(),
    xKey: this.xKey,
    isTime: () => this.isTime(),
    active: this.active,
    range: this.range,
  });

  /** Index on screen of the row whose x value is `at`, or -1. */
  private rowIndexAt(at: unknown): number {
    const key = this.xKey();
    if (this.isTime()) {
      const t = toTime(at);
      return this.rows().findIndex((row) => toTime(row[key]) === t);
    }
    const text = String(at ?? '');
    return this.rows().findIndex((row) => String(row[key] ?? '') === text);
  }

  /** Notes pinned to points. */
  protected readonly notes = new ChartNotes({
    annotations: this.annotations,
    horizontal: () => this.horizontal(),
    width: () => this.width(),
    height: () => this.height(),
    series: () => this.resolvedSeries(),
    bands: () => this.bands(),
    categoryPosition: (value) => this.categoryPosition(value),
    rowIndexAt: (at) => this.rowIndexAt(at),
    topValue: (i, si) => this.topValue(i, si),
    scaleOf: (si) => this.scaleOf(si),
    barSlot: (band, si) => this.barSlot(band, si),
    valueText: (value, axis) => this.referenceValueText(value, axis),
    host: () => this.host.nativeElement,
    plot: () => this.plotRef()?.nativeElement,
    emit: (action, event) => (action === 'edit' ? this.annotationEdit : this.annotationDelete).emit(event),
  });

  /** Ids the plot is described by: the key hint, then the references and notes when there are any. */
  protected readonly describedBy = computed(() =>
    [
      this.hintId,
      this.reference.description() ? `${this.hintId}-references` : '',
      this.notes.description() ? `${this.hintId}-notes` : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** Axis, value and point labels as buttons. */
  protected readonly buttons = new ChartLabelButtons({
    axisLabelButtons: this.axisLabelButtons,
    horizontal: () => this.horizontal(),
    isTime: () => this.isTime(),
    xLabel: this.xLabel,
    xKey: this.xKey,
    axisLabels: () => (this.horizontal() ? this.categoryLabels() : this.xLabels()),
    rows: () => this.rows(),
    targetRows: () => this.targetRows(),
    offset: () => this.view()[0],
    series: () => this.resolvedSeries(),
    categories: () => this.categories(),
    value: (row, key) => this.value(row, key),
    isRtl: (element) => this.isRtl(element),
    emitAxis: (event) => this.axisLabelClick.emit(event),
    emitLabel: (event) => this.labelClick.emit(event),
  });

  /**
   * Moves keyboard focus to the plot, on row `index` of `data` (the first
   * row by default), and announces that row unless `announce` is false.
   * `el-chart-drill` calls it after a drill and on the way back.
   */
  focusRow(index = 0, announce = true): void {
    const plot = this.plotRef()?.nativeElement;
    if (!plot) {
      return;
    }
    plot.focus();
    const count = this.rows().length;
    if (!count) {
      return;
    }
    const i = Math.min(count - 1, Math.max(0, index - this.view()[0]));
    this.active.set(i);
    if (announce) {
      this.announce(i);
    } else {
      this.announcement.set('');
    }
  }

  /** Selected points. */
  protected readonly selection = new ChartSelection({
    selectable: this.selectable,
    selected: this.selected,
    data: this.data,
    targetRows: () => this.targetRows(),
    rowCount: () => this.rows().length,
    offset: () => this.view()[0],
    xKey: this.xKey,
    series: () => this.resolvedSeries(),
    bands: () => this.bands(),
    categories: () => this.categories(),
    seriesName: (si) => this.seriesName(si),
    value: (row, key) => this.value(row, key),
    scaleOf: (si) => this.scaleOf(si),
    topValue: (i, si) => this.topValue(i, si),
    emit: (event) => this.selectionChange.emit(event),
    announce: (text) => this.announcement.set(text),
  });

  /** The plot's keys. */
  protected readonly keys = new ChartKeys({
    rowCount: () => this.rows().length,
    seriesCount: () => this.resolvedSeries().length,
    horizontal: () => this.horizontal(),
    zoom: this.zoom,
    selectable: this.selectable,
    active: this.active,
    activeSeries: this.activeSeries,
    zoomer: this.zoomer,
    selection: this.selection,
    isRtl: (element) => this.isRtl(element),
    firstSeriesAt: (i) => this.firstSeriesAt(i),
    emitPoint: (i, si, drill) => this.emitPoint(i, si, drill),
    announce: (i) => this.announce(i),
    say: (text) => this.announcement.set(text),
  });

  /** A click or tap: the point of the series under the pointer, or the closest one in that row. */
  protected onClick(event: MouseEvent): void {
    if (this.zoomer.takeDragged()) {
      return;
    }
    const i = this.active();
    if (i === null) {
      return;
    }
    const target = (event.target as Element | null)?.closest?.('[data-series]');
    const key = target?.getAttribute('data-series');
    let si = key ? this.resolvedSeries().findIndex((s) => s.key === key) : -1;
    if (si < 0) {
      const plot = event.currentTarget as HTMLElement;
      const rect = plot.getBoundingClientRect();
      const y = ((event.clientY - rect.top) / rect.height) * this.height();
      let best = Infinity;
      this.resolvedSeries().forEach((_, index) => {
        const v = this.topValue(i, index);
        if (v === null) {
          return;
        }
        const distance = Math.abs(this.scaleOf(index)(v) - y);
        if (distance < best) {
          best = distance;
          si = index;
        }
      });
    }
    const chosen = si < 0 ? this.firstSeriesAt(i) : si;
    const modified = event.shiftKey || event.ctrlKey || event.metaKey;
    // On a drillable chart a plain click opens the category; a click with a modifier still selects.
    const drill = this.drillable() && !modified;
    if (this.selectable() !== 'none' && !drill) {
      this.selection.select(
        i,
        chosen,
        event.shiftKey ? 'range' : event.ctrlKey || event.metaKey ? 'toggle' : 'replace',
      );
    }
    this.emitPoint(i, chosen, drill);
  }

  protected onSeriesHover(key: string | null): void {
    this.hoveredSeries.set(key);
  }

  private announce(i: number): void {
    const at = this.activeSeries();
    const values = this.rowValues(i, true)
      .map((value, si) => `${this.seriesName(si)} ${value}`)
      .filter((_, si) => at === null || si === at)
      .join(', ');
    this.announcement.set(
      `${this.categories()[i]}: ${values}. ${i + this.view()[0] + 1} of ${this.data().length}`,
    );
  }

  private readonly tableOpen = signal<boolean | null>(null);
  /** True while the data table is shown on screen: `showTable`, or the last `toggleTable()`. */
  readonly tableVisible = computed(() => this.tableOpen() ?? this.showTable());

  /** Shows the data table on screen, hides it, or switches it when called with no argument. */
  toggleTable(visible?: boolean): void {
    this.tableOpen.set(visible ?? !this.tableVisible());
  }

  /**
   * Saves the chart as `<label>.svg` with the current theme's colours and fonts written
   * in and text kept as text. Returns the markup; pass `{ download: false }` to only get it.
   */
  exportSvg(options?: ElChartExportOptions): string {
    return exportChartSvg(this.host.nativeElement, this.label(), options);
  }

  /** Saves the chart as `<label>.png` at 2× (`scale` to change). Resolves to the image. */
  exportPng(options?: ElChartExportOptions): Promise<Blob | null> {
    return exportChartPng(this.host.nativeElement, this.label(), options);
  }

  /** Copies the data to the clipboard as CSV. Resolves to false when the browser refuses. */
  copyData(): Promise<boolean> {
    return copyChartCsv(this.tableColumns(), this.tableRows());
  }
}
