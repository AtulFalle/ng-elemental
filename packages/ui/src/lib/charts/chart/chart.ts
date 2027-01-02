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
  bandIndexAt,
  nearestIndex,
  tickLabelStep,
  toTime,
  type ElChartRange,
  type ElChartCurve,
  type ElChartGaps,
} from '../core/scale';

export type { ElChartCurve, ElChartGaps, ElChartRange } from '../core/scale';
export type { ElChartTooltipContext, ElChartTooltipIndicator } from '../core/chart-tooltip';
import {
  type ElChartDatum,
  type ElChartSeries,
  type ElChartType,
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
} from './chart-types';
import {
  DEFAULT_WIDTH,
  chartValue,
  optionalNumber,
  stackedAttribute,
} from './chart-layout';
import { ChartAxes } from './chart-axes';
import { ChartKeys } from './chart-keys';
import { ChartLabelButtons } from './chart-label-buttons';
import { ChartMarks } from './chart-marks';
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
import { tooltipPlacement } from './chart-tooltip-place';
import { ChartUpdate } from './chart-update';
import { chartRows, type ChartRows } from './chart-rows';
import { chartSeries, type ChartSeriesSet } from './chart-series';
import { chartValues, type ChartValues } from './chart-values';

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
  protected readonly update: ChartUpdate = new ChartUpdate({
    host: this.host,
    animate: this.animate,
    xKey: this.xKey,
    log: () => this.seriesSet.log(),
    inView: (data) => this.rowSet.inView(data),
    stacksOf: (rows) => this.valueAxes.stacksOf(rows),
    domainOf: (rows, stacks) => this.valueAxes.domainOf(rows, stacks),
    domain2Of: (rows, stacks) => this.valueAxes.domain2Of(rows, stacks),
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

  /** The series: drawn or not, emphasised, named and formatted. */
  private readonly seriesSet: ChartSeriesSet = chartSeries(this, this.rtl, this.locale);
  /** The category axis: rows on screen, times, categories and bands. */
  private readonly rowSet: ChartRows = chartRows(this, this.seriesSet, this.update, this.width, this.locale);
  /** The value axes: stacks, domains, scales and base lines. */
  private readonly valueAxes: ChartValues = chartValues(this, this.seriesSet, this.rowSet, this.update, this.width, {
    labelRoom: () => this.barLabels.room(),
    referenceValues: (axis) => this.reference.valuesOn(axis),
  });

  protected readonly emphasised = this.seriesSet.emphasised;
  protected readonly dual = this.seriesSet.dual;
  protected readonly hasBars = this.seriesSet.hasBars;
  protected readonly view = this.rowSet.view;
  /** True when `range` leaves some rows off screen. */
  readonly zoomed = this.rowSet.zoomed;
  protected readonly categories = this.rowSet.categories;
  protected readonly empty = this.rowSet.empty;
  protected readonly horizontal = this.rowSet.horizontal;
  protected readonly bands = this.rowSet.bands;
  protected readonly baseline = this.valueAxes.baseline;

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
    allSeries: this.seriesSet.all,
    series: this.seriesSet.drawn,
    targetRows: this.rowSet.target,
    active: this.active,
    activeSeries: this.seriesSet.active,
    hoveredSeries: this.seriesSet.hovered,
    rowValues: (i) => this.rowValues(i, true),
    nameOf: this.seriesSet.nameOf,
    value: chartValue,
    formatValue: this.seriesSet.formatValue,
    emit: (event) => this.legendClick.emit(event),
  });

  /** Ticks and labels of the axes. */
  protected readonly axes = new ChartAxes({
    locale: this.locale,
    horizontal: this.horizontal,
    isTime: this.rowSet.isTime,
    dual: this.dual,
    log: this.seriesSet.log,
    width: this.width,
    height: this.height,
    domain: this.valueAxes.domain,
    domain2: this.valueAxes.domain2,
    targetDomain: this.valueAxes.targetDomain,
    targetDomain2: this.valueAxes.targetDomain2,
    y: this.valueAxes.y,
    y2: this.valueAxes.y2,
    tickCount: this.valueAxes.tickCount,
    tickFormat: this.tickFormat,
    y2Format: this.y2Format,
    expandedAxis: this.seriesSet.expandedAxis,
    numberFormat: this.seriesSet.numberFormat,
    percentFormat: this.seriesSet.percentFormat,
    xLabelStep: this.xLabelStep,
    timeDomain: this.rowSet.timeDomain,
    times: this.rowSet.times,
    bands: this.bands,
    categories: this.categories,
  });

  /** True when some series are areas filled with a gradient. */
  protected readonly gradients = computed(
    () => this.fill() === 'gradient' && this.seriesSet.drawn().some((s) => s.type === 'area'),
  );

  /** The paths of the series, and where bars sit across a band. */
  protected readonly drawn = new ChartMarks({
    series: this.seriesSet.drawn,
    rows: this.rowSet.drawn,
    bands: this.bands,
    stacks: this.valueAxes.stacks,
    curve: this.curve,
    gaps: this.gaps,
    barRadius: this.barRadius,
    activeIndex: this.activeIndex,
    selected: () => this.selection.set(),
    offset: () => this.view()[0],
    horizontal: this.horizontal,
    log: this.seriesSet.log,
    scaleOf: this.valueAxes.scaleOf,
    baseOf: this.valueAxes.baseOf,
  });

  /** Value labels of the bars. */
  protected readonly barLabels: ChartValueLabels = new ChartValueLabels({
    valueLabels: this.valueLabels,
    valueLabelFormat: this.valueLabelFormat,
    activeIndex: this.activeIndex,
    series: this.seriesSet.drawn,
    hasBars: this.hasBars,
    empty: this.empty,
    horizontal: this.horizontal,
    width: this.width,
    height: this.height,
    rows: this.rowSet.drawn,
    targetRows: this.rowSet.target,
    stacks: this.valueAxes.stacks,
    bands: this.bands,
    value: chartValue,
    formatFor: this.seriesSet.formatFor,
    isExpanded: this.seriesSet.isExpanded,
    expandedAxis: this.seriesSet.expandedAxis,
    shareText: this.valueAxes.shareText,
    scaleOf: this.valueAxes.scaleOf,
    baseOf: this.valueAxes.baseOf,
    barSlot: (band, si) => this.drawn.barSlot(band, si),
  });

  /** Reference lines, bands and markers: where they sit, dragged values, table rows. */
  protected readonly reference = new ChartReferences({
    references: this.references,
    empty: this.empty,
    horizontal: this.horizontal,
    log: this.seriesSet.log,
    dual: this.dual,
    y: this.valueAxes.y,
    y2: this.valueAxes.y2,
    domain: this.valueAxes.domain,
    domain2: this.valueAxes.domain2,
    categoryPosition: this.rowSet.position,
    valueText: (value, axis) => this.referenceValueText(value, axis),
  });

  /** Handles of the draggable reference lines. */
  protected readonly handles = new ChartReferenceHandles({
    references: this.reference,
    width: this.width,
    height: this.height,
    log: this.seriesSet.log,
    rtl: this.rtl,
    plot: () => this.plotRef()?.nativeElement,
    valueText: (value, axis) => this.referenceValueText(value, axis),
    emit: (event) => this.referenceValueChange.emit(event),
  });

  /** Labels of the references, placed clear of each other and of the data. */
  protected readonly referenceLabels = new ChartReferenceLabels({
    references: this.reference,
    handles: this.handles,
    width: this.width,
    height: this.height,
    empty: this.empty,
    horizontal: this.horizontal,
    bands: this.bands,
    rowCount: () => this.rowSet.drawn().length,
    series: this.seriesSet.drawn,
    stacks: this.valueAxes.stacks,
    scaleOf: this.valueAxes.scaleOf,
    baseOf: this.valueAxes.baseOf,
    topValue: this.valueAxes.topValue,
    barSlot: (band, si) => this.drawn.barSlot(band, si),
  });

  /** A reference value in words: a formatted number, a category or a date. */
  private referenceValueText(value: unknown, axis: ElChartReferenceAxis): string {
    if (axis === 'x') {
      if (this.rowSet.isTime()) {
        const t = toTime(value);
        return Number.isFinite(t) ? this.rowSet.dateFormat()(new Date(t)) : String(value ?? '');
      }
      return String(value ?? '');
    }
    if (typeof value !== 'number') {
      return String(value ?? '');
    }
    if (axis === 'y2') {
      const format = this.y2Format();
      return format ? format(value) : this.seriesSet.numberFormat().format(value);
    }
    return this.seriesSet.expandedAxis('left')
      ? this.seriesSet.percentFormat().format(value)
      : this.seriesSet.formatValue()(value);
  }

  protected readonly activeBand = computed(() => {
    const i = this.active();
    return i === null ? null : (this.bands()[i] ?? null);
  });

  /** Dots of the lines and areas, and point labels. */
  protected readonly points = new ChartPoints({
    dots: this.dots,
    pointLabels: this.pointLabels,
    empty: this.empty,
    width: this.width,
    active: this.active,
    activeBand: this.activeBand,
    bands: this.bands,
    rowCount: () => this.rowSet.drawn().length,
    targetRows: this.rowSet.target,
    series: this.seriesSet.drawn,
    value: chartValue,
    topValue: this.valueAxes.topValue,
    scaleOf: this.valueAxes.scaleOf,
    isExpanded: this.seriesSet.isExpanded,
    shareText: this.valueAxes.shareText,
    formatFor: this.seriesSet.formatFor,
  });

  /** Id of the gradient a series' area uses with `fill="gradient"`. */
  protected gradientId(si: number): string {
    return `${this.hintId}-fill-${si}`;
  }

  protected readonly tooltipRows = computed<ElChartTooltipRow[]>(() => {
    const i = this.active();
    if (i === null || !this.rowSet.target()[i]) {
      return [];
    }
    return this.rowValues(i, true).map((value, si) => ({
      label: this.seriesSet.name(si),
      color: this.seriesSet.drawn()[si].color,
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
    ...this.seriesSet.drawn().map((_, si) => this.seriesSet.name(si)),
  ]);

  protected readonly tableRows = computed(() =>
    this.rowSet.target().map((_, i) => [this.categories()[i], ...this.rowValues(i)]),
  );

  /** Each series' value at row `i`, formatted. With `withShare` and 100 % stacks, the share follows in brackets. */
  private rowValues(i: number, withShare = false): string[] {
    const row = this.rowSet.target()[i];
    return this.seriesSet.drawn().map((s, si) => {
      const v = chartValue(row, s.key);
      if (v === null) {
        return 'No value';
      }
      const format = this.seriesSet.formatFor(si);
      return withShare && this.seriesSet.isExpanded(si)
        ? `${format(v)} (${this.valueAxes.shareText(i, si)})`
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
          this.seriesSet.hovered.set(null);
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
      this.axes.labelTexts();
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
    allTimes: this.rowSet.allTimes,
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
      const index = bandIndexAt(event.clientY - rect.top, this.rowSet.drawn().length, [0, rect.height]);
      this.active.set(index < 0 ? null : index);
      return;
    }
    let position = event.clientX - rect.left;
    if (this.isRtl(plot)) {
      position = rect.width - position;
    }
    const index = this.rowSet.isTime()
      ? nearestIndex(this.rowSet.centres(), (position / rect.width) * this.width())
      : bandIndexAt(position, this.rowSet.drawn().length, [0, rect.width]);
    this.active.set(index < 0 ? null : index);
  }

  protected onPointerLeave(event: PointerEvent): void {
    this.seriesSet.hovered.set(null);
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
    const row = this.rowSet.drawn()[i];
    const found = this.seriesSet.drawn().findIndex(
      (s) => row && chartValue(row, s.key) !== null,
    );
    return Math.max(0, found);
  }

  /** Emits `pointClick` for point `i` of series `si`, and `drillDown` too when `drill` is set on a drillable chart. */
  private emitPoint(i: number, si: number, drill = false): void {
    const row = this.rowSet.target()[i];
    const s = this.seriesSet.drawn()[si];
    if (!row || !s) {
      return;
    }
    const point: ElChartPointEvent = {
      key: s.key,
      index: i + this.view()[0],
      x: row[this.xKey()] as ElChartPointEvent['x'],
      value: chartValue(row, s.key),
    };
    this.pointClick.emit(point);
    if (drill && this.drillable()) {
      this.drillDown.emit(point);
    }
  }

  /** Crosshair and zoomed range shared with the charts of `syncId`. */
  private readonly syncLink = new ChartSyncLink({
    syncId: this.syncId,
    rows: this.rowSet.drawn,
    xKey: this.xKey,
    isTime: this.rowSet.isTime,
    active: this.active,
    range: this.range,
  });

  /** Notes pinned to points. */
  protected readonly notes = new ChartNotes({
    annotations: this.annotations,
    horizontal: () => this.horizontal(),
    width: () => this.width(),
    height: () => this.height(),
    series: this.seriesSet.drawn,
    bands: () => this.bands(),
    categoryPosition: this.rowSet.position,
    rowIndexAt: this.rowSet.indexAt,
    topValue: this.valueAxes.topValue,
    scaleOf: this.valueAxes.scaleOf,
    barSlot: (band, si) => this.drawn.barSlot(band, si),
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
    isTime: this.rowSet.isTime,
    xLabel: this.xLabel,
    xKey: this.xKey,
    axisLabels: () => (this.horizontal() ? this.axes.categoryLabels() : this.axes.xLabels()),
    rows: this.rowSet.drawn,
    targetRows: this.rowSet.target,
    offset: () => this.view()[0],
    series: this.seriesSet.drawn,
    categories: () => this.categories(),
    value: chartValue,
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
    const count = this.rowSet.drawn().length;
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
    targetRows: this.rowSet.target,
    rowCount: () => this.rowSet.drawn().length,
    offset: () => this.view()[0],
    xKey: this.xKey,
    series: this.seriesSet.drawn,
    bands: () => this.bands(),
    categories: () => this.categories(),
    seriesName: this.seriesSet.name,
    value: chartValue,
    scaleOf: this.valueAxes.scaleOf,
    topValue: this.valueAxes.topValue,
    emit: (event) => this.selectionChange.emit(event),
    announce: (text) => this.announcement.set(text),
  });

  /** The plot's keys. */
  protected readonly keys = new ChartKeys({
    rowCount: () => this.rowSet.drawn().length,
    seriesCount: () => this.seriesSet.drawn().length,
    horizontal: () => this.horizontal(),
    zoom: this.zoom,
    selectable: this.selectable,
    active: this.active,
    activeSeries: this.seriesSet.active,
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
    let si = key ? this.seriesSet.drawn().findIndex((s) => s.key === key) : -1;
    if (si < 0) {
      const plot = event.currentTarget as HTMLElement;
      const rect = plot.getBoundingClientRect();
      const y = ((event.clientY - rect.top) / rect.height) * this.height();
      let best = Infinity;
      this.seriesSet.drawn().forEach((_, index) => {
        const v = this.valueAxes.topValue(i, index);
        if (v === null) {
          return;
        }
        const distance = Math.abs(this.valueAxes.scaleOf(index)(v) - y);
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
    this.seriesSet.hovered.set(key);
  }

  private announce(i: number): void {
    const at = this.seriesSet.active();
    const values = this.rowValues(i, true)
      .map((value, si) => `${this.seriesSet.name(si)} ${value}`)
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
