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
  linkedSignal,
  LOCALE_ID,
  model,
  numberAttribute,
  output,
  signal,
  type TemplateRef,
  untracked,
  viewChild,
} from '@angular/core';
import { ElChartSync } from '../core/chart-sync';
import {
  copyChartCsv,
  exportChartPng,
  exportChartSvg,
  type ElChartExportOptions,
} from '../core/chart-export';
import { elInViewport } from '../../motion/in-viewport';
import { elRafLoop } from '../../motion/raf-loop';
import { ElMotion } from '../../motion/reduced-motion';
import { NgTemplateOutlet } from '@angular/common';
import {
  ElChartLegend,
  type ElChartLegendItem,
  type ElChartLegendItemContext,
  type ElChartLegendPosition,
  type ElChartLegendTotal,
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
  indexRange,
  linearScale,
  linePath,
  logDomain,
  logScale,
  logTicks,
  nearestIndex,
  niceDomain,
  placeLabels,
  niceTicks,
  panIndexes,
  rangeIndexes,
  stackValues,
  tickCountFor,
  tickLabelStep,
  timeTicks,
  toTime,
  zoomIndexes,
  type ElChartBand,
  type ElChartRange,
  type ElChartCurve,
  type ElChartStackSpan,
  type ElChartGaps,
  type ElChartLabelCandidate,
  type ElChartTimeUnit,
} from '../core/scale';

export type { ElChartCurve, ElChartGaps, ElChartRange } from '../core/scale';
export type { ElChartTooltipContext, ElChartTooltipIndicator } from '../core/chart-tooltip';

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
  /** How this series is drawn. Defaults to the chart's `type`. */
  readonly type?: ElChartType;
  /** `right` puts the series on a second y axis with its own range and format. */
  readonly axis?: ElChartAxis;
}

export type ElChartType = 'bar' | 'line' | 'area';

/** Which y axis a series uses. In right-to-left layouts the axes change sides. */
export type ElChartAxis = 'left' | 'right';

/** How the left y axis spaces values: evenly (`linear`) or by powers of ten (`log`). */
export type ElChartYScale = 'linear' | 'log';

/** Which points of a line or area get a dot: none, every point, the last one, or the one under the pointer. */
export type ElChartDots = 'none' | 'all' | 'last' | 'hover';

/** How an area is filled: flat (`solid`), fading to transparent towards the bottom (`gradient`), or not at all. */
export type ElChartFill = 'solid' | 'gradient' | 'none';

/** `true` stacks the values; `expand` stacks each row's shares, so every stack reaches 100 %. */
export type ElChartStacked = boolean | 'expand';

function stackedAttribute(value: unknown): ElChartStacked {
  return value === 'expand' ? 'expand' : booleanAttribute(value);
}

/** Which way bars run: up from the x axis (`vertical`) or along it from the category axis (`horizontal`). */
export type ElChartOrientation = 'vertical' | 'horizontal';

/** Where bars write their value: `inside` the bar, `outside` past its end (a stack's total), or `none`. */
export type ElChartValueLabels = 'none' | 'inside' | 'outside';

/** `category`: one evenly spaced slot per row. `time`: rows placed by their date. */
export type ElChartXType = 'category' | 'time';

/** Formats a date of the x axis for the tooltip, table and announcements. */
export type ElChartDateFormat = (value: Date) => string;

/** Formats a number for the tooltip, table, announcements or axis. */
export type ElChartFormat = (value: number) => string;

/** A point that was clicked, or chosen with Enter. */
export interface ElChartPointEvent {
  /** Key of the series. */
  readonly key: string;
  /** Index of the row in `data`. */
  readonly index: number;
  /** The row's value under `xKey`: the category, or the date on a time axis. */
  readonly x: string | number | Date | null | undefined;
  /** The series' value in that row, or null when it has none. */
  readonly value: number | null;
}

/**
 * The category a drillable chart was asked to open: the same fields as a
 * point click. The app answers with the rows of that category.
 */
export type ElChartDrillEvent = ElChartPointEvent;

/** A legend item that was pressed, and whether its series is now hidden. */
export interface ElChartLegendEvent {
  readonly key: string;
  readonly hidden: boolean;
}

/** `single` selects one point at a time, `multiple` adds with Ctrl or ⌘ and selects a range with Shift. */
export type ElChartSelectable = 'none' | 'single' | 'multiple';

/** The selection after a change: the keys (`series:index`) and each point. */
export interface ElChartSelectionEvent {
  /** Keys in `selected`: the series key and the row's index in `data`, e.g. `"paid:3"`. */
  readonly keys: readonly string[];
  /** The selected points, in the order of `keys`, with their row's x and value. */
  readonly points: readonly ElChartPointEvent[];
}

/** Where the legend goes. Defined with the legend in charts/core; exported here as before. */
export type { ElChartLegendPosition } from '../core/chart-legend';

/** Colour role of a reference: the text and outline colours of the theme. */
export type ElChartReferenceColor = 'neutral' | 'success' | 'error' | 'warning' | 'info';

/** Which axis a reference is measured on: `y` (the left axis), `y2` (the right axis) or `x` (the categories or dates). */
export type ElChartReferenceAxis = 'x' | 'y' | 'y2';

/** A line across the plot at one value: a target, a limit or a date. */
export interface ElChartReferenceLine {
  readonly kind: 'line';
  /** Written next to the line, listed in the table and read with the chart's description. */
  readonly label: string;
  /** Defaults to `y`: a horizontal line at a value. With `x`, a vertical line at a category or date. */
  readonly axis?: ElChartReferenceAxis;
  /** A number on `y` or `y2`; a category, or a date on a time axis, on `x`. */
  readonly value: number | string | Date;
  /** Defaults to `neutral`. */
  readonly color?: ElChartReferenceColor;
  /** Defaults to `dashed`. */
  readonly style?: 'solid' | 'dashed';
  /**
   * Lines on `y` or `y2` only: a handle on the line drags it, and the arrow
   * keys move it as a slider. The chart emits `referenceValueChange`.
   */
  readonly draggable?: boolean;
  /** Lowest value the line can be dragged to. Defaults to the bottom of its axis. */
  readonly min?: number;
  /** Highest value the line can be dragged to. Defaults to the top of its axis. */
  readonly max?: number;
  /** What an arrow key adds; Shift or Page Up and Page Down move ten steps. Defaults to 1. */
  readonly step?: number;
}

/** A draggable reference line moved: its index in `references`, the line with the new value, and the value. */
export interface ElChartReferenceValueEvent {
  readonly index: number;
  readonly reference: ElChartReferenceLine;
  readonly value: number;
}

/** A shaded range between two values, such as an acceptable range. Drawn behind the series. */
export interface ElChartReferenceBand {
  readonly kind: 'band';
  readonly label: string;
  /** Defaults to `y`. With `x`, the band runs from one category or date to another. */
  readonly axis?: ElChartReferenceAxis;
  readonly from: number | string | Date;
  readonly to: number | string | Date;
  /** Defaults to `neutral`. */
  readonly color?: ElChartReferenceColor;
}

/** An event at one category or date, such as a release, drawn as a line with its label on a tag. */
export interface ElChartReferenceMarker {
  readonly kind: 'marker';
  readonly label: string;
  /** The category, or the date on a time axis, the event happened at. */
  readonly at: string | number | Date;
  /** Defaults to `neutral`. */
  readonly color?: ElChartReferenceColor;
}

/** A note pinned to a point or date: a price change in March, an outage on a day. */
export interface ElChartAnnotation {
  /** The category, or the date on a time axis, the note belongs to. */
  readonly at: string | number | Date;
  /** Key of the series whose point the note is pinned to. Defaults to the first shown series with a value there; with none, the note sits at the top of the plot. */
  readonly series?: string;
  /** Short title, shown on the note and read with the pin. */
  readonly title: string;
  /** Optional longer text, shown when the note is open. */
  readonly text?: string;
}

/** A note's index in `annotations` and the note, for edit and delete. */
export interface ElChartAnnotationEvent {
  readonly index: number;
  readonly annotation: ElChartAnnotation;
}

/** A category label on the x axis that was pressed. */
export interface ElChartAxisLabelEvent {
  /** Index of the row in `data`. */
  readonly index: number;
  /** The row's value under `xKey`. */
  readonly x: string | number | Date | null | undefined;
}

/** A data label pressed with `labelButtons`: the point it belongs to, and its text. */
export interface ElChartLabelEvent extends ElChartPointEvent {
  /** The label as written, such as "€5,100". */
  readonly text: string;
  /** True for the total past the end of a stack of bars; `key` is then the stack's first series and `value` the total. */
  readonly total: boolean;
}

/** A reference line, band or event marker. */
export type ElChartReference =
  | ElChartReferenceLine
  | ElChartReferenceBand
  | ElChartReferenceMarker;

/** A reference placed on the plot, in plot pixels. */
interface PlacedReference {
  readonly id: number;
  readonly kind: ElChartReference['kind'];
  readonly color: ElChartReferenceColor;
  readonly dashed: boolean;
  /** `across`: a horizontal line or band; `down`: a vertical one. */
  readonly direction: 'across' | 'down';
  /** For a line or marker, its position; for a band, where it starts. */
  readonly at: number;
  /** For a band, where it ends; else equal to `at`. */
  readonly end: number;
}

interface ReferenceHandle {
  readonly id: number;
  readonly label: string;
  readonly direction: 'across' | 'down';
  /** Position along the value axis, in percent of the plot: top for `across`, inline start for `down`. */
  readonly percent: number;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly text: string;
}

interface ReferenceLabel {
  readonly id: number;
  readonly text: string;
  readonly color: ElChartReferenceColor;
  readonly tag: boolean;
  readonly left: number;
  readonly top: number;
}

interface ResolvedSeries {
  readonly key: string;
  readonly label: string;
  readonly color: string;
  readonly type: ElChartType;
  readonly axis: ElChartAxis;
  /** True when the series is part of a stack. */
  readonly stacked: boolean;
}

interface Mark {
  readonly key: string;
  readonly color: string;
  readonly type: ElChartType;
  readonly stacked: boolean;
  /** Index of the series. */
  readonly si: number;
  readonly d: string;
  /** Where the series' values start, in plot pixels: bars and areas grow from it. */
  readonly base: number;
  /** For an area, the line along its top. */
  readonly line?: string;
  /** For bars with `activeIndex` or a selection, the other bars, drawn dimmed. */
  readonly dim?: string;
  /** True when `d` holds only selected bars, which get an outline. */
  readonly selected?: boolean;
}

/** A value label before it is placed: values in data units. */
interface ValueLabelItem {
  readonly i: number;
  /** Series index; for a stack's total, its first series. */
  readonly si: number;
  readonly text: string;
  /** The value written, or a stack's total. */
  readonly value: number;
  /** A stack's total past its end. */
  readonly total: boolean;
  /** Start of the bar or segment, or null for a bar that starts at the baseline. */
  readonly from: number | null;
  readonly to: number;
  readonly inside: boolean;
}

type ValueLabelPlace = 'above' | 'below' | 'after' | 'before' | 'centre';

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

/** An update in progress: the data it starts from and goes to, and the y ranges drawn when it started. */
interface ChartTween {
  readonly from: readonly ElChartDatum[];
  readonly to: readonly ElChartDatum[];
  readonly domain: [number, number];
  readonly domain2: [number, number];
}

/**
 * True when an update from `a` to `b` can move the marks: the same rows with
 * the same x values, in the same order. Anything else draws at once.
 */
function sameRows(a: readonly ElChartDatum[], b: readonly ElChartDatum[], xKey: string): boolean {
  return (
    a !== b &&
    a.length === b.length &&
    a.length > 0 &&
    a.every((row, i) => String(row[xKey] ?? '') === String(b[i][xKey] ?? ''))
  );
}

/**
 * Rows between `from` and `to` at progress `t` (0 to 1). A value that is a
 * number on both sides moves; one that appears or goes away does so at once.
 */
function tweenRows(
  from: readonly ElChartDatum[],
  to: readonly ElChartDatum[],
  t: number,
  xKey: string,
): ElChartDatum[] {
  return to.map((row, i) => {
    const before = from[i];
    const out: Record<string, unknown> = { ...row };
    for (const key of Object.keys(row)) {
      const a = before?.[key];
      const b = row[key];
      if (key !== xKey && typeof a === 'number' && typeof b === 'number' && Number.isFinite(a) && Number.isFinite(b)) {
        out[key] = a + (b - a) * t;
      }
    }
    return out as ElChartDatum;
  });
}

/** A y range between two others at progress `t`; on a log axis, in powers of ten. */
function tweenDomain(
  from: [number, number],
  to: [number, number],
  t: number,
  log: boolean,
): [number, number] {
  if (log && from[0] > 0 && from[1] > 0 && to[0] > 0 && to[1] > 0) {
    const mix = (a: number, b: number) => 10 ** (Math.log10(a) + (Math.log10(b) - Math.log10(a)) * t);
    return [mix(from[0], to[0]), mix(from[1], to[1])];
  }
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
}

/** Ease out (cubic): fast at first, settling at the end. */
function easeOut(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** A duration token such as "700ms" or "0.7s" in milliseconds, or null. */
function parseDuration(value: string): number | null {
  const text = value.trim();
  const n = parseFloat(text);
  if (!Number.isFinite(n)) {
    return null;
  }
  return text.endsWith('ms') ? n : text.endsWith('s') ? n * 1000 : n;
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
/** Room per value tick on the axis of horizontal bars, in pixels. */
const VALUE_TICK_ROOM = 80;
/** Estimated width of one character of a value label, generous for any font. */
const LABEL_CHAR = 7;
/** Height of a value label. */
const LABEL_LINE = 16;
/** Space between a bar's end and its outside label. */
const LABEL_GAP = 4;
/** Height of a reference label or tag. */
const REFERENCE_LINE = 18;

/** Whether two ranges are the same, dates by their time. */
function sameRange(
  a: ElChartRange | null | undefined,
  b: ElChartRange | null | undefined,
): boolean {
  if (!a || !b) {
    return (a ?? null) === (b ?? null);
  }
  return toTime(a.from) === toTime(b.from) && toTime(a.to) === toTime(b.to);
}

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
    '[class.el-chart--selecting]': 'selectedSet() !== null',
    '[class.el-chart--drillable]': 'drillable()',
    '[class.el-chart--pending]': 'enter() === "pending"',
    '[class.el-chart--entering]': 'enter() === "entering"',
    '(animationend)': 'onAnimationEnd($event)',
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

  private readonly motion = inject(ElMotion);
  /** True once a fifth of the chart has been on screen. */
  private readonly seen = elInViewport(this.host, { once: true, threshold: 0.2 });
  /** Set when the enter animation has run or was skipped, so it never runs again. */
  private readonly entered = signal(false);

  /**
   * The enter animation: `pending` hides the marks until the chart is seen,
   * `entering` runs it, `done` draws the final state. Reduced motion, the
   * server and `animate=false` go straight to `done`.
   */
  protected readonly enter = computed<'pending' | 'entering' | 'done'>(() => {
    if (this.entered() || !this.animate() || this.motion.reduced()) {
      return 'done';
    }
    return this.seen() ? 'entering' : 'pending';
  });

  /** The host animation that marks the end of the enter animation. */
  protected onAnimationEnd(event: AnimationEvent): void {
    // Encapsulated styles prefix keyframe names, so match the end of the name.
    if (event.target === this.host.nativeElement && event.animationName.endsWith('el-chart-entered')) {
      this.entered.set(true);
    }
  }

  /** The update in progress, if any. */
  private readonly tween = signal<ChartTween | null>(null);
  /** How far the update has gone, eased, from 0 to 1. */
  private readonly progress = signal(0);
  private tweenElapsed = 0;
  private tweenDuration = 0;
  /** The data drawn before the latest change. */
  private lastData: readonly ElChartDatum[] | null = null;
  /** True while any part of the chart is on screen. */
  private readonly onScreen = elInViewport(this.host);
  private readonly tweenLoop = elRafLoop((dt) => this.stepTween(dt), {
    host: this.host,
    autoStart: false,
  });

  /**
   * After the enter animation, new data moves the marks from where they are
   * to their new values over `--el-duration-slower`. A change during an update
   * starts from the shapes on screen. Rows that differ in number or x values,
   * reduced motion, `animate=false` and a chart off screen draw at once.
   */
  private onData(data: readonly ElChartDatum[]): void {
    const before = this.lastData;
    this.lastData = data;
    const running = this.tween();
    const duration =
      before && this.entered() && this.animate() && !this.motion.reduced() && this.onScreen()
        ? this.updateDuration()
        : 0;
    if (
      !before ||
      !duration ||
      this.host.nativeElement.ownerDocument.visibilityState === 'hidden' ||
      !sameRows(before, data, this.xKey())
    ) {
      this.endTween();
      return;
    }
    const t = this.progress();
    // Where the marks and axes are now: mid-update, or the old data at rest.
    const from = running ? tweenRows(running.from, running.to, t, this.xKey()) : before;
    const rows = this.inView(before);
    const stacks = this.stacksOf(rows);
    const domain = running
      ? tweenDomain(running.domain, this.domainOf(rows, stacks), t, this.log())
      : this.domainOf(rows, stacks);
    const domain2 = running
      ? tweenDomain(running.domain2, this.domain2Of(rows, stacks), t, false)
      : this.domain2Of(rows, stacks);
    this.tweenElapsed = 0;
    this.tweenDuration = duration;
    this.progress.set(0);
    this.tween.set({ from, to: data, domain, domain2 });
    this.tweenLoop.start();
  }

  /** `--el-duration-slower` times `--el-motion-scale`, in milliseconds. */
  private updateDuration(): number {
    const style = getComputedStyle(this.host.nativeElement);
    const base = parseDuration(style.getPropertyValue('--el-duration-slower')) ?? 700;
    const scale = parseFloat(style.getPropertyValue('--el-motion-scale'));
    return Math.max(0, base * (Number.isFinite(scale) ? scale : 1));
  }

  private stepTween(dt: number): void {
    if (!this.tween()) {
      this.tweenLoop.stop();
      return;
    }
    this.tweenElapsed += dt;
    const t = Math.min(1, this.tweenElapsed / this.tweenDuration);
    if (t >= 1) {
      this.endTween();
      return;
    }
    this.progress.set(easeOut(t));
  }

  /** Draws the new data as it is, ending any update. */
  private endTween(): void {
    this.tweenLoop.stop();
    this.tween.set(null);
    this.progress.set(0);
  }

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

  /** Row of the values in the legend: the one under the crosshair, else the last on screen. */
  private readonly legendRow = computed(() => {
    const rows = this.targetRows().length;
    if (!rows) {
      return null;
    }
    const active = this.active();
    return active !== null && active < rows ? active : rows - 1;
  });

  /** Each drawn series' formatted value in the legend's row, by key. */
  private readonly legendValueMap = computed(() => {
    const map = new Map<string, string>();
    const i = this.legendRow();
    if (!this.legendValues() || i === null) {
      return map;
    }
    const values = this.rowValues(i, true);
    this.resolvedSeries().forEach((s, si) => map.set(s.key, values[si]));
    return map;
  });

  protected readonly legendItems = computed<ElChartLegendItem[]>(() => {
    const hidden = this.hiddenSeries();
    const values = this.legendValueMap();
    const live = this.legendValues();
    return this.allSeries().map((s) => {
      const item: ElChartLegendItem = {
        label: this.nameOf(s),
        color: s.color,
        marker: s.type === 'line' ? 'line' : 'square',
        hidden: hidden.includes(s.key),
      };
      return live && values.has(s.key) ? { ...item, value: values.get(s.key) } : item;
    });
  });

  /** The total row under the legend: the shown left-axis series added up in the legend's row. */
  protected readonly legendTotalRow = computed<ElChartLegendTotal | null>(() => {
    const label = this.legendTotal();
    const i = this.legendRow();
    if (!label || !this.legendValues() || i === null) {
      return null;
    }
    const row = this.targetRows()[i];
    let sum = 0;
    let any = false;
    for (const s of this.resolvedSeries()) {
      const v = s.axis === 'left' ? this.value(row, s.key) : null;
      if (v !== null) {
        sum += v;
        any = true;
      }
    }
    return { label, value: any ? this.formatValue()(sum) : 'No value' };
  });

  protected onLegendToggle(index: number): void {
    const s = this.allSeries()[index];
    if (!s) {
      return;
    }
    const hidden = this.hiddenSeries();
    const now = !hidden.includes(s.key);
    this.hiddenSeries.set(now ? [...hidden, s.key] : hidden.filter((k) => k !== s.key));
    this.activeSeries.set(null);
    this.legendClick.emit({ key: s.key, hidden: now });
  }

  /** Shows only the series at `index`, or every series when it is already the only one shown. */
  protected onLegendIsolate(index: number): void {
    const s = this.allSeries()[index];
    if (!s) {
      return;
    }
    const others = this.allSeries()
      .map((each) => each.key)
      .filter((key) => key !== s.key);
    const hidden = this.hiddenSeries();
    const alone = others.every((key) => hidden.includes(key)) && !hidden.includes(s.key);
    this.hiddenSeries.set(alone ? [] : others);
    this.activeSeries.set(null);
  }

  /** Switches every series back on. */
  protected showAllSeries(): void {
    this.hiddenSeries.set([]);
    this.activeSeries.set(null);
  }

  protected onLegendHover(index: number | null): void {
    const s = index === null ? null : this.allSeries()[index];
    this.hoveredSeries.set(s && !this.hiddenSeries().includes(s.key) ? s.key : null);
  }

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
    const tween = this.tween();
    return tween
      ? this.inView(tweenRows(tween.from, tween.to, this.progress(), this.xKey()))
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
    this.tween() ? this.stacksOf(this.targetRows()) : this.stacks(),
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
    for (const v of this.referenceValues(axis === 'left' ? 'y' : 'y2')) {
      if (!positiveOnly || v > 0) {
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
    return min === Infinity ? null : [min, max];
  }

  /** Numbers of the references on a value axis, so the axis widens to show them. */
  private referenceValues(axis: 'y' | 'y2'): number[] {
    return this.refs().flatMap((ref) => {
      if (ref.kind === 'marker' || (ref.axis ?? 'y') !== axis) {
        return [];
      }
      const values = ref.kind === 'line' ? [ref.value] : [ref.from, ref.to];
      return values.filter(
        (v): v is number => typeof v === 'number' && Number.isFinite(v),
      );
    });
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
    const tween = this.tween();
    return tween
      ? tweenDomain(tween.domain, this.targetDomain(), this.progress(), this.log())
      : this.targetDomain();
  });
  private readonly domain2 = computed(() => {
    const tween = this.tween();
    return tween
      ? tweenDomain(tween.domain2, this.targetDomain2(), this.progress(), false)
      : this.targetDomain2();
  });

  /**
   * The value scale of the left axis: data value to y position, or to x
   * position for horizontal bars. Outside value labels get room at the ends.
   */
  private readonly y = computed(() => {
    const [low, high] = this.labelRoom();
    const scale = this.log() ? logScale : linearScale;
    return this.horizontal()
      ? scale(this.domain(), [low, this.width() - high])
      : scale(this.domain(), [this.height() - low, high]);
  });

  /** The value scale of the right axis. */
  private readonly y2 = computed(() => {
    const [low, high] = this.labelRoom();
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
    const chosen = this.selectedSet();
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

  /** Value labels of bars, before they are placed. */
  private readonly valueLabelItems = computed<ValueLabelItem[]>(() => {
    const mode = this.valueLabels();
    const series = this.resolvedSeries();
    if (mode === 'none' || !this.hasBars() || this.empty()) {
      return [];
    }
    const inside = mode === 'inside';
    const stacks = this.stacks();
    const custom = this.valueLabelFormat();
    const items: ValueLabelItem[] = [];
    const targets = this.targetRows();
    this.rows().forEach((row, i) => {
      // Stacks of bars get their total past the end, per axis.
      const totals = new Map<ElChartAxis, { si: number; total: number; up: number; down: number }>();
      series.forEach((s, si) => {
        if (s.type !== 'bar') {
          return;
        }
        const drawn = this.value(row, s.key);
        // The text is the new value at once; the label moves with its bar.
        const v = targets[i] ? this.value(targets[i], s.key) : drawn;
        if (v === null || drawn === null) {
          return;
        }
        const span = s.stacked ? stacks?.[i][si] : null;
        if (s.stacked && !span) {
          return;
        }
        if (span && !inside) {
          const sum = totals.get(s.axis) ?? { si, total: 0, up: 0, down: 0 };
          sum.total += v;
          sum.up = Math.max(sum.up, span[1]);
          sum.down = Math.min(sum.down, span[1]);
          totals.set(s.axis, sum);
          return;
        }
        const format = custom ?? this.formatFor(si);
        const share = span ? Math.abs(span[1] - span[0]) : 0;
        const text = this.isExpanded(si)
          ? custom
            ? custom(share)
            : this.shareText(i, si)
          : format(v);
        items.push({
          i,
          si,
          text,
          value: v,
          total: false,
          from: span ? span[0] : null,
          to: span ? span[1] : drawn,
          inside,
        });
      });
      for (const [axis, sum] of totals) {
        // A 100 % stack always totals 100 %, so it gets no total.
        if (this.expandedAxis(axis)) {
          continue;
        }
        const format = custom ?? this.formatFor(sum.si);
        items.push({
          i,
          si: sum.si,
          text: format(sum.total),
          value: sum.total,
          total: true,
          from: 0,
          to: sum.total < 0 ? sum.down : sum.up,
          inside,
        });
      }
    });
    return items;
  });

  /** Pixels kept free at the low and high end of the value axis for outside labels. */
  private readonly labelRoom = computed<[number, number]>(() => {
    const outside = this.valueLabelItems().filter((item) => !item.inside);
    if (!outside.length) {
      return [0, 0];
    }
    const negative = (item: ValueLabelItem) => item.to < (item.from ?? 0);
    if (!this.horizontal()) {
      const room = LABEL_LINE + LABEL_GAP;
      return [
        outside.some(negative) ? room : 0,
        outside.some((item) => !negative(item)) ? room : 0,
      ];
    }
    const widest = (list: ValueLabelItem[]) =>
      list.reduce(
        (max, item) => Math.max(max, item.text.length * LABEL_CHAR + LABEL_GAP * 2),
        0,
      );
    const cap = this.width() * 0.3;
    return [
      Math.min(cap, widest(outside.filter(negative))),
      Math.min(cap, widest(outside.filter((item) => !negative(item)))),
    ];
  });

  /** Value labels placed by their bars. Labels that do not fit or would overlap another are left out. */
  protected readonly valueLabelBoxes = computed(() => {
    const items = this.valueLabelItems();
    if (!items.length) {
      return [];
    }
    const horizontal = this.horizontal();
    const bands = this.bands();
    const width = this.width();
    const height = this.height();
    const focus = this.activeIndex();
    const placed: {
      i: number;
      si: number;
      value: number;
      total: boolean;
      text: string;
      percent: number;
      top: number;
      place: ValueLabelPlace;
      dim: boolean;
      box: [number, number, number, number];
    }[] = [];
    for (const item of items) {
      const band = bands[item.i];
      if (!band) {
        continue;
      }
      const slot = this.barSlot(band, item.si);
      const y = this.scaleOf(item.si);
      const across = slot.start + slot.size / 2;
      const from = item.from === null ? this.baseOf(item.si) : y(item.from);
      const to = y(item.to);
      const length = Math.abs(to - from);
      const textWidth = item.text.length * LABEL_CHAR + 4;
      // The end of the bar is towards higher values: up on screen, or right.
      const forward = horizontal ? to > from : to < from;
      let x: number;
      let top: number;
      let place: ValueLabelPlace;
      if (item.inside) {
        const fits = horizontal
          ? length >= textWidth + LABEL_GAP * 2 && slot.size >= LABEL_LINE - 2
          : length >= LABEL_LINE + LABEL_GAP && slot.size >= textWidth;
        if (!fits) {
          continue;
        }
        place = 'centre';
        x = horizontal ? (from + to) / 2 : across;
        top = horizontal ? across : (from + to) / 2;
      } else if (horizontal) {
        place = forward ? 'after' : 'before';
        x = to + (forward ? LABEL_GAP : -LABEL_GAP);
        top = across;
      } else {
        place = forward ? 'above' : 'below';
        x = across;
        top = to + (forward ? -LABEL_GAP : LABEL_GAP);
      }
      const left =
        place === 'after' ? x : place === 'before' ? x - textWidth : x - textWidth / 2;
      const upper =
        place === 'above' ? top - LABEL_LINE : place === 'below' ? top : top - LABEL_LINE / 2;
      if (left < -LABEL_GAP || left + textWidth > width + LABEL_GAP || upper < -LABEL_LINE || upper + LABEL_LINE > height + LABEL_LINE) {
        continue;
      }
      const box: [number, number, number, number] = [left, upper, left + textWidth, upper + LABEL_LINE];
      const clash = placed.some(
        (other) =>
          box[0] < other.box[2] && box[2] > other.box[0] && box[1] < other.box[3] && box[3] > other.box[1],
      );
      if (clash) {
        continue;
      }
      placed.push({
        i: item.i,
        si: item.si,
        value: item.value,
        total: item.total,
        text: item.text,
        percent: (x / width) * 100,
        top,
        place,
        dim: focus !== undefined && focus !== item.i,
        box,
      });
    }
    return placed;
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

  /** Values of draggable lines moved since `references` last changed, by index. */
  private readonly draggedValues = linkedSignal<readonly ElChartReference[], ReadonlyMap<number, number>>({
    source: this.references,
    computation: () => new Map(),
  });

  /** `references` with the values of lines being dragged. */
  private readonly refs = computed<readonly ElChartReference[]>(() => {
    const dragged = this.draggedValues();
    return dragged.size
      ? this.references().map((ref, i) =>
          ref.kind === 'line' && dragged.has(i) ? { ...ref, value: dragged.get(i) as number } : ref,
        )
      : this.references();
  });

  /** Handles of the draggable lines that are on the plot: sliders over the drawing. */
  protected readonly referenceHandles = computed<ReferenceHandle[]>(() => {
    const placed = new Map(this.placedReferences().map((p) => [p.id, p]));
    const width = this.width();
    const height = this.height();
    return this.refs().flatMap((ref, id) => {
      const at = placed.get(id);
      if (ref.kind !== 'line' || !ref.draggable || ref.axis === 'x' || !at || this.log()) {
        return [];
      }
      const axis = ref.axis === 'y2' ? 'y2' : 'y';
      const domain = this.referenceScale(axis)?.domain;
      if (!domain || typeof ref.value !== 'number') {
        return [];
      }
      const min = ref.min ?? domain[0];
      const max = ref.max ?? domain[1];
      return [
        {
          id,
          label: ref.label,
          direction: at.direction,
          percent: (at.at / (at.direction === 'across' ? height : width)) * 100,
          value: ref.value,
          min: Math.min(min, max),
          max: Math.max(min, max),
          text: this.referenceValueText(ref.value, axis),
        },
      ];
    });
  });

  /** Sets a draggable line to `value`, kept between its min and max and on its step, and emits it. */
  private moveReference(id: number, value: number): void {
    const ref = this.refs()[id];
    const handle = this.referenceHandles().find((h) => h.id === id);
    if (!ref || ref.kind !== 'line' || !handle) {
      return;
    }
    const step = ref.step && ref.step > 0 ? ref.step : 1;
    const decimals = (String(step).split('.')[1] ?? '').length;
    const snapped = Number((Math.round((value - handle.min) / step) * step + handle.min).toFixed(decimals));
    const next = Math.min(handle.max, Math.max(handle.min, snapped));
    if (next === ref.value) {
      return;
    }
    this.draggedValues.update((map) => new Map(map).set(id, next));
    this.referenceValueChange.emit({ index: id, reference: { ...ref, value: next }, value: next });
  }

  protected onHandleKeydown(event: KeyboardEvent, id: number): void {
    const handle = this.referenceHandles().find((h) => h.id === id);
    const ref = this.refs()[id];
    if (!handle || !ref || ref.kind !== 'line') {
      return;
    }
    const step = ref.step && ref.step > 0 ? ref.step : 1;
    const big = step * 10;
    const rtl = this.rtl();
    let next: number | null = null;
    switch (event.key) {
      case 'ArrowUp':
        next = handle.value + (event.shiftKey ? big : step);
        break;
      case 'ArrowDown':
        next = handle.value - (event.shiftKey ? big : step);
        break;
      case 'ArrowRight':
      case 'ArrowLeft': {
        const up = (event.key === 'ArrowRight') !== rtl;
        next = handle.value + (up ? 1 : -1) * (event.shiftKey ? big : step);
        break;
      }
      case 'PageUp':
        next = handle.value + big;
        break;
      case 'PageDown':
        next = handle.value - big;
        break;
      case 'Home':
        next = handle.min;
        break;
      case 'End':
        next = handle.max;
        break;
      default:
        // Keys the slider does not use still go nowhere else: the plot's own keys stay with the plot.
        event.stopPropagation();
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.moveReference(id, next);
  }

  private handleDrag: { id: number; pointer: number } | null = null;

  protected onHandlePointerDown(event: PointerEvent, id: number): void {
    event.preventDefault();
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    target.focus();
    try {
      target.setPointerCapture?.(event.pointerId);
    } catch {
      // A pointer the browser does not track (a synthetic event) cannot be captured.
    }
    this.handleDrag = { id, pointer: event.pointerId };
  }

  protected onHandlePointerMove(event: PointerEvent): void {
    event.stopPropagation();
    const drag = this.handleDrag;
    const plot = this.plotRef()?.nativeElement;
    const handle = drag && this.referenceHandles().find((h) => h.id === drag.id);
    const ref = drag && this.refs()[drag.id];
    if (!drag || drag.pointer !== event.pointerId || !plot || !handle || !ref || ref.kind !== 'line') {
      return;
    }
    const scale = this.referenceScale(ref.axis === 'y2' ? 'y2' : 'y');
    if (!scale) {
      return;
    }
    const rect = plot.getBoundingClientRect();
    const across = handle.direction === 'across';
    const pixel = across
      ? ((event.clientY - rect.top) / rect.height) * this.height()
      : ((this.rtl() ? rect.right - event.clientX : event.clientX - rect.left) / rect.width) * this.width();
    const [lo, hi] = scale.domain;
    const a = scale.scale(lo);
    const b = scale.scale(hi);
    if (a === b) {
      return;
    }
    this.moveReference(drag.id, lo + ((pixel - a) / (b - a)) * (hi - lo));
  }

  protected onHandlePointerUp(event: PointerEvent): void {
    event.stopPropagation();
    if (this.handleDrag?.pointer === event.pointerId) {
      this.handleDrag = null;
    }
  }

  /** The value axis a reference uses, or null when that axis is not drawn. */
  private referenceScale(axis: 'y' | 'y2') {
    if (axis === 'y2') {
      return this.dual() && !this.horizontal()
        ? { scale: this.y2(), domain: this.domain2() }
        : null;
    }
    return { scale: this.y(), domain: this.domain() };
  }

  /** References in plot pixels. Ones whose values are not on the plot are left out. */
  protected readonly placedReferences = computed<PlacedReference[]>(() => {
    if (this.empty()) {
      return [];
    }
    const horizontal = this.horizontal();
    const log = this.log();
    const placed: PlacedReference[] = [];
    this.refs().forEach((ref, id) => {
      const color = ref.color ?? 'neutral';
      const onCategories = ref.kind === 'marker' || ref.axis === 'x';
      // Category references run down a vertical chart; value references across it.
      const direction = onCategories !== horizontal ? 'down' : 'across';
      const base = { id, kind: ref.kind, color, direction } as const;
      if (onCategories) {
        if (ref.kind === 'band') {
          const a = this.categoryPosition(ref.from, 'start');
          const b = this.categoryPosition(ref.to, 'end');
          if (a !== null && b !== null) {
            placed.push({ ...base, dashed: false, at: Math.min(a, b), end: Math.max(a, b) });
          }
          return;
        }
        const at = this.categoryPosition(ref.kind === 'marker' ? ref.at : ref.value);
        if (at !== null) {
          const dashed = ref.kind === 'line' && ref.style !== 'solid';
          placed.push({ ...base, dashed, at, end: at });
        }
        return;
      }
      const axis = ref.axis === 'y2' ? 'y2' : 'y';
      const value = this.referenceScale(axis);
      if (!value) {
        return;
      }
      const [lo, hi] = value.domain;
      const usable = (v: unknown): v is number =>
        typeof v === 'number' && Number.isFinite(v) && !(log && axis === 'y' && v <= 0);
      if (ref.kind === 'line') {
        if (usable(ref.value) && ref.value >= lo && ref.value <= hi) {
          const at = value.scale(ref.value);
          placed.push({ ...base, dashed: ref.style !== 'solid', at, end: at });
        }
        return;
      }
      if (ref.kind === 'band' && usable(ref.from) && usable(ref.to)) {
        const from = Math.max(lo, Math.min(ref.from, ref.to));
        const to = Math.min(hi, Math.max(ref.from, ref.to));
        if (from < to) {
          const a = value.scale(from);
          const b = value.scale(to);
          placed.push({ ...base, dashed: false, at: Math.min(a, b), end: Math.max(a, b) });
        }
      }
    });
    return placed;
  });

  /**
   * Boxes the drawn data covers, in plot pixels: bars, and points along each
   * line or area top. Reference labels avoid them so they never hide data.
   */
  private readonly dataBoxes = computed<[number, number, number, number][]>(() => {
    if (!this.refs().length || this.empty()) {
      return [];
    }
    const horizontal = this.horizontal();
    const bands = this.bands();
    const count = this.rows().length;
    const boxes: [number, number, number, number][] = [];
    const dot = (x: number, y: number) => boxes.push([x - 3, y - 3, x + 3, y + 3]);
    this.resolvedSeries().forEach((s, si) => {
      const y = this.scaleOf(si);
      const base = this.baseOf(si);
      let previous: { x: number; y: number } | null = null;
      for (let i = 0; i < count; i++) {
        const v = this.topValue(i, si);
        if (v === null) {
          previous = null;
          continue;
        }
        if (s.type === 'bar') {
          const { start, size } = this.barSlot(bands[i], si);
          const span = s.stacked ? this.stacks()?.[i]?.[si] : null;
          const a = span ? y(span[0]) : base;
          const b = y(v);
          const lo = Math.min(a, b);
          const hi = Math.max(a, b);
          boxes.push(horizontal ? [lo, start, hi, start + size] : [start, lo, start + size, hi]);
          continue;
        }
        const point = { x: bands[i].centre, y: y(v) };
        if (previous) {
          // Points along the segment, so a label never sits across the line.
          const steps = Math.max(1, Math.ceil(Math.abs(point.x - previous.x) / 8));
          for (let k = 1; k < steps; k++) {
            const t = k / steps;
            dot(previous.x + (point.x - previous.x) * t, previous.y + (point.y - previous.y) * t);
          }
        }
        dot(point.x, point.y);
        previous = point;
      }
    });
    return boxes;
  });

  /** Measured width of each reference label in pixels, by reference index. */
  private readonly referenceWidths = signal<Readonly<Record<number, number>>>({});

  /** Bands, drawn behind the series. */
  protected readonly referenceBands = computed(() =>
    this.placedReferences().filter((ref) => ref.kind === 'band'),
  );

  /** Lines and markers, drawn in front of the series. */
  protected readonly referenceLines = computed(() =>
    this.placedReferences().filter((ref) => ref.kind !== 'band'),
  );

  /**
   * Labels of the references, kept inside the plot: at the end of a line
   * across, at the top beside a line down, on a tag for an event. A label
   * that would cover another moves to the other side of its line, or down.
   */
  protected readonly referenceLabels = computed<ReferenceLabel[]>(() => {
    const width = this.width();
    const height = this.height();
    const refs = this.refs();
    const measured = this.referenceWidths();
    const labels: ReferenceLabel[] = [];
    const boxes: [number, number, number, number][] = [];
    const overlaps = (box: [number, number, number, number], others: [number, number, number, number][]) =>
      others.some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1]);
    const data = this.dataBoxes();
    const clashes = (box: [number, number, number, number]) => overlaps(box, boxes);
    const coversData = (box: [number, number, number, number]) => overlaps(box, data);
    const clampTop = (top: number) => Math.min(Math.max(0, top), height - REFERENCE_LINE);
    // Event tags are placed first, then lines, then bands, which have the most room.
    const rank = { marker: 0, line: 1, band: 2 } as const;
    const order = [...this.placedReferences()].sort((a, b) => rank[a.kind] - rank[b.kind]);
    // A draggable line carries its label on its handle.
    const handled = new Set(this.referenceHandles().map((h) => h.id));
    for (const ref of order) {
      const text = refs[ref.id]?.label ?? '';
      if (!text || handled.has(ref.id)) {
        continue;
      }
      const tag = ref.kind === 'marker';
      // The rendered width once measured; an estimate generous for any font before that.
      const textWidth = measured[ref.id] ?? text.length * LABEL_CHAR + (tag ? 16 : 8);
      const fit = (left: number) => Math.min(Math.max(0, left), Math.max(0, width - textWidth));
      const tries: { left: number; top: number }[] = [];
      if (ref.direction === 'across') {
        // At the end of the line first, then at its start.
        for (const left of [fit(width - textWidth - LABEL_GAP), fit(LABEL_GAP)]) {
          if (ref.kind === 'band' && ref.end - ref.at >= REFERENCE_LINE) {
            tries.push({ left, top: (ref.at + ref.end - REFERENCE_LINE) / 2 });
          }
          if (tag) {
            tries.push({ left, top: clampTop(ref.at - REFERENCE_LINE / 2) });
          }
          tries.push(
            { left, top: ref.at - REFERENCE_LINE - 2 },
            { left, top: ref.end + 2 },
          );
        }
      } else {
        const tops: number[] = [];
        for (let top = 0; top + REFERENCE_LINE <= height; top += REFERENCE_LINE + 4) {
          tops.push(top);
        }
        let lefts: number[];
        if (tag) {
          lefts = [fit(ref.at - textWidth / 2)];
        } else if (ref.kind === 'band' && ref.end - ref.at >= textWidth) {
          lefts = [fit((ref.at + ref.end - textWidth) / 2)];
        } else {
          const after = ref.end + LABEL_GAP;
          const before = ref.at - LABEL_GAP - textWidth;
          lefts = after + textWidth <= width ? [after, fit(before)] : [fit(before), fit(after)];
        }
        for (const top of tops) {
          for (const left of lefts) {
            tries.push({ left, top });
          }
        }
      }
      const inside = tries.filter((t) => t.top >= 0 && t.top + REFERENCE_LINE <= height);
      const boxOf = (t: { left: number; top: number }): [number, number, number, number] => [
        t.left,
        t.top,
        t.left + textWidth,
        t.top + REFERENCE_LINE,
      ];
      // Clear of other labels and of the data; else clear of labels; else the first place.
      const chosen =
        inside.find((t) => !clashes(boxOf(t)) && !coversData(boxOf(t))) ??
        inside.find((t) => !clashes(boxOf(t))) ??
        inside[0] ??
        { left: tries[0].left, top: clampTop(tries[0].top) };
      boxes.push([chosen.left, chosen.top, chosen.left + textWidth, chosen.top + REFERENCE_LINE]);
      labels.push({
        id: ref.id,
        text,
        color: ref.color,
        tag,
        left: (chosen.left / width) * 100,
        top: chosen.top,
      });
    }
    // In reference order, so the labels read in the same order as the table.
    return labels.sort((a, b) => a.id - b.id);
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

  /** Each reference as table cells: its label, what it is and where. */
  protected readonly referenceRows = computed(() =>
    this.refs().map((ref) => {
      if (ref.kind === 'marker') {
        return [ref.label, 'Event', this.referenceValueText(ref.at, 'x')];
      }
      const axis = ref.axis ?? 'y';
      const side = axis === 'y2' && this.dual() ? ' (right axis)' : '';
      if (ref.kind === 'band') {
        const from = this.referenceValueText(ref.from, axis);
        const to = this.referenceValueText(ref.to, axis);
        return [ref.label, 'Band', `${from} to ${to}${side}`];
      }
      return [ref.label, 'Line', `${this.referenceValueText(ref.value, axis)}${side}`];
    }),
  );

  /** The references in one sentence each, read with the chart's description. */
  protected readonly referenceDescription = computed(() => {
    const rows = this.referenceRows();
    if (!rows.length) {
      return '';
    }
    const items = rows.map(([label, kind, where]) =>
      kind === 'Band'
        ? `${label}, band from ${where}`
        : `${label}, ${kind === 'Event' ? 'event' : 'line'} at ${where}`,
    );
    return `References: ${items.join('; ')}.`;
  });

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

  protected readonly activeDots = computed<Dot[]>(() => {
    const i = this.active();
    const band = this.activeBand();
    if (i === null || !band || this.dots() === 'none') {
      return [];
    }
    return this.resolvedSeries().flatMap((s, si) => {
      const v = s.type === 'bar' ? null : this.topValue(i, si);
      return v === null
        ? []
        : [{ key: s.key, id: `${s.key}-active`, color: s.color, x: band.centre, y: this.scaleOf(si)(v) }];
    });
  });

  /** Dots that stay on screen with `dots="all"` or `"last"`. */
  protected readonly staticDots = computed<Dot[]>(() => {
    const mode = this.dots();
    if (mode !== 'all' && mode !== 'last') {
      return [];
    }
    const bands = this.bands();
    const count = this.rows().length;
    return this.resolvedSeries().flatMap((s, si) => {
      const dots: Dot[] = [];
      if (s.type === 'bar') {
        return dots;
      }
      const y = this.scaleOf(si);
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
    if (!this.pointLabels() || this.empty()) {
      return [];
    }
    const bands = this.bands();
    const width = this.width();
    const count = this.rows().length;
    const candidates: (ElChartLabelCandidate & { i: number; si: number })[] = [];
    this.resolvedSeries().forEach((s, si) => {
      if (s.type === 'bar') {
        return;
      }
      const y = this.scaleOf(si);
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
          i,
          si,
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
    const row = this.targetRows()[i];
    const v = this.value(row, this.resolvedSeries()[si].key);
    if (v === null) {
      return '';
    }
    return this.isExpanded(si) ? this.shareText(i, si) : this.formatFor(si)(v);
  }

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
    if (this.horizontal()) {
      // At the end of the plot, below the row in the top half and above it in
      // the bottom half. It may reach over the category names on a narrow
      // screen rather than wrap inside a word.
      const below = band.centre <= this.height() / 2;
      return {
        start: null,
        end: 0,
        room: null,
        top: below ? band.start + band.width + 4 : null,
        bottom: below ? null : this.height() - band.start + 4,
      };
    }
    const after = band.centre <= width / 2;
    const room = after ? width - band.start - band.width : band.start;
    if (room < TOOLTIP_ROOM) {
      return after
        ? { start: null, end: 0, room: null, top: null, bottom: null }
        : { start: 0, end: null, room: null, top: null, bottom: null };
    }
    return after
      ? { start: ((band.start + band.width) / width) * 100, end: null, room, top: null, bottom: null }
      : { start: null, end: 100 - (band.start / width) * 100, room, top: null, bottom: null };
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
      untracked(() => this.onData(data));
    });
    // Reduced motion, animate=false or leaving the screen mid-update: show the end state.
    effect(() => {
      if (this.motion.reduced() || !this.animate() || !this.onScreen()) {
        untracked(() => this.endTween());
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
      const labels = this.referenceLabels();
      this.measureReferenceLabels(labels);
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

  private measureReferenceLabels(labels: readonly ReferenceLabel[]): void {
    const plot = this.plotRef()?.nativeElement;
    if (!plot || !labels.length) {
      return;
    }
    const elements = plot.querySelectorAll<HTMLElement>('.el-chart__reference-label');
    const known = untracked(this.referenceWidths);
    const next: Record<number, number> = { ...known };
    let changed = false;
    labels.forEach((label, i) => {
      const width = elements[i]?.offsetWidth ?? 0;
      if (width > 0 && Math.abs((known[label.id] ?? 0) - width) > 1) {
        next[label.id] = width;
        changed = true;
      }
    });
    if (changed) {
      this.referenceWidths.set(next);
    }
  }

  private isRtl(element: HTMLElement): boolean {
    return getComputedStyle(element).direction === 'rtl';
  }

  /** Shows rows `start` to `end`, writing them back to `range`. */
  private setView([start, end]: readonly [number, number]): void {
    const [a, b] = this.view();
    if (start === a && end === b) {
      return;
    }
    const count = this.data().length;
    this.range.set(indexRange(start, end, count, this.allTimes()));
    const active = this.active();
    if (active !== null) {
      // Keep the same row active when it is still on screen.
      const row = a + active;
      this.active.set(Math.min(end - start, Math.max(0, row - start)));
    }
    this.announceView();
  }

  /** Zooms by `factor` (below 1 zooms in) around a point `anchor` of the way across the plot. */
  protected zoomBy(factor: number, anchor?: number): void {
    const count = this.data().length;
    if (count < 3) {
      return;
    }
    const [a, b] = this.view();
    const active = this.active();
    const at =
      anchor ?? (active === null || b === a ? 0.5 : active / (b - a));
    this.setView(zoomIndexes([a, b], count, factor, at));
  }

  /** Shows every row again. */
  resetZoom(): void {
    if (this.zoomed()) {
      this.range.set(null);
      this.announceView();
    }
  }

  /** True when the view can get narrower. */
  protected readonly canZoomIn = computed(() => {
    const [a, b] = this.view();
    return b - a > 1;
  });

  private announceView(): void {
    const [a, b] = this.view();
    const count = this.data().length;
    const names = this.categories();
    this.announcement.set(
      this.zoomed()
        ? `Showing ${names[0]} to ${names[names.length - 1]}, ${b - a + 1} of ${count}`
        : `Showing all ${count}`,
    );
  }

  /** Pointers down on the plot, for dragging to pan and pinching to zoom. */
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private drag: {
    x: number;
    view: [number, number];
    moved: boolean;
    distance: number;
    anchor: number;
  } | null = null;
  /** Set after a drag, so the click that ends it does not pick a point. */
  private dragged = false;

  /** Position of the pointer across the plot, from 0 at the start to 1 at the end. */
  private fraction(event: { clientX: number }, plot: HTMLElement): number {
    const rect = plot.getBoundingClientRect();
    const across = (event.clientX - rect.left) / (rect.width || 1);
    const at = this.isRtl(plot) ? 1 - across : across;
    return Math.min(1, Math.max(0, at));
  }

  protected onPointerDown(event: PointerEvent): void {
    this.dragged = false;
    if (this.zoom() && !this.horizontal() && (event.pointerType !== 'mouse' || event.button === 0)) {
      const plot = event.currentTarget as HTMLElement;
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      this.capture(plot, event.pointerId);
      this.startDrag(plot);
    }
    this.onPointer(event);
  }

  /** Keeps a drag's moves coming after the pointer leaves the plot. */
  private capture(plot: HTMLElement, pointerId: number): void {
    try {
      plot.setPointerCapture?.(pointerId);
    } catch {
      // The pointer is already gone; moves over the plot still arrive.
    }
  }

  private startDrag(plot: HTMLElement): void {
    const points = [...this.pointers.values()];
    const x = points.reduce((sum, p) => sum + p.x, 0) / (points.length || 1);
    this.drag = {
      x,
      view: this.view(),
      moved: false,
      distance: points.length > 1 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0,
      anchor: this.fraction({ clientX: x }, plot),
    };
  }

  protected onPointerMove(event: PointerEvent): void {
    const drag = this.drag;
    if (drag && this.pointers.has(event.pointerId)) {
      const plot = event.currentTarget as HTMLElement;
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const points = [...this.pointers.values()];
      const count = this.data().length;
      if (points.length > 1 && drag.distance > 0) {
        // Pinch: the window shrinks as the fingers move apart.
        const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
        drag.moved = true;
        this.setView(zoomIndexes(drag.view, count, drag.distance / Math.max(1, distance), drag.anchor));
        return;
      }
      const dx = event.clientX - drag.x;
      if (drag.moved || Math.abs(dx) > 4) {
        drag.moved = true;
        const [a, b] = drag.view;
        const step = plot.getBoundingClientRect().width / Math.max(1, b - a + 1);
        const rows = (this.isRtl(plot) ? dx : -dx) / step;
        this.setView(panIndexes(drag.view, count, rows));
        return;
      }
    }
    this.onPointer(event);
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.pointers.delete(event.pointerId)) {
      return;
    }
    if (this.drag?.moved) {
      this.dragged = true;
    }
    if (this.pointers.size) {
      // One finger of a pinch lifted: the other carries on as a drag.
      this.startDrag(event.currentTarget as HTMLElement);
      if (this.drag) {
        this.drag.moved = true;
      }
    } else {
      this.drag = null;
    }
  }

  protected onWheel(event: WheelEvent): void {
    // A plain wheel scrolls the page; with Ctrl or ⌘, or a trackpad pinch, it zooms.
    if (!this.zoom() || this.horizontal() || !(event.ctrlKey || event.metaKey) || !event.deltaY) {
      return;
    }
    event.preventDefault();
    const plot = event.currentTarget as HTMLElement;
    this.zoomBy(event.deltaY < 0 ? 0.8 : 1.25, this.fraction(event, plot));
  }

  protected onDoubleClick(): void {
    if (this.zoom()) {
      this.resetZoom();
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

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.rows().length;
    if (!count) {
      return;
    }
    const current = this.active() ?? 0;
    const forward = this.isRtl(event.currentTarget as HTMLElement) ? -1 : 1;
    const horizontal = this.horizontal();
    let next = current;
    let seriesStep = 0;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowLeft': {
        const step = event.key === 'ArrowRight' ? forward : -forward;
        if (horizontal) {
          seriesStep = event.key === 'ArrowRight' ? 1 : -1;
        } else {
          next = current + step;
        }
        break;
      }
      case 'ArrowDown':
      case 'ArrowUp': {
        const step = event.key === 'ArrowDown' ? 1 : -1;
        if (horizontal) {
          next = current + step;
        } else {
          seriesStep = step;
        }
        break;
      }
      case '+':
      case '=':
      case '-':
      case '_':
        if (!this.zoom() || horizontal) {
          return;
        }
        event.preventDefault();
        this.zoomBy(event.key === '+' || event.key === '=' ? 0.5 : 2);
        return;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = count - 1;
        break;
      case ' ':
        if (this.selectable() !== 'none') {
          event.preventDefault();
          this.active.set(current);
          this.selectPoint(
            current,
            this.activeSeries() ?? this.firstSeriesAt(current),
            event.shiftKey ? 'range' : this.selectable() === 'multiple' ? 'toggle' : 'replace',
          );
          return;
        }
        event.preventDefault();
        this.emitPoint(current, this.activeSeries() ?? this.firstSeriesAt(current));
        return;
      case 'Enter':
        event.preventDefault();
        this.emitPoint(current, this.activeSeries() ?? this.firstSeriesAt(current), true);
        return;
      case 'Escape':
        if (this.active() === null && this.activeSeries() === null) {
          return;
        }
        event.preventDefault();
        this.active.set(null);
        this.activeSeries.set(null);
        this.announcement.set('');
        return;
      default:
        return;
    }
    event.preventDefault();
    if (seriesStep) {
      const total = this.resolvedSeries().length;
      if (!total) {
        return;
      }
      const at = this.activeSeries();
      const target =
        at === null ? (seriesStep > 0 ? 0 : total - 1) : at + seriesStep;
      this.activeSeries.set(Math.min(total - 1, Math.max(0, target)));
    }
    if (this.zoom() && !horizontal && (next < 0 || next > count - 1)) {
      // Past the edge of a zoomed view: pan one row and stay at the edge.
      const before = this.view();
      this.setView(panIndexes(before, this.data().length, next < 0 ? -1 : 1));
      next = next < 0 ? 0 : count - 1;
    }
    next = Math.min(count - 1, Math.max(0, next));
    this.active.set(next);
    this.announce(next);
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

  private readonly sync = inject(ElChartSync);

  /** The row last set from the sync group, so it is not sent back to the group. */
  private syncedIndex: number | null | undefined;

  /** The x value of row `i` on screen as sync text: the category, or a date's time in milliseconds. */
  private syncKey(i: number): string | null {
    const row = this.rows()[i];
    if (!row) {
      return null;
    }
    const value = row[this.xKey()];
    return this.isTime() ? String(toTime(value)) : String(value ?? '');
  }

  /** Index on screen of the row with sync text `key`, or -1. */
  private syncIndex(key: string): number {
    for (let i = 0; i < this.rows().length; i++) {
      if (this.syncKey(i) === key) {
        return i;
      }
    }
    return -1;
  }

  /** Sends this chart's crosshair to its sync group when it moves here. */
  private readonly syncOut = effect(() => {
    const id = this.syncId();
    const i = this.active();
    if (!id) {
      return;
    }
    untracked(() => {
      if (i === this.syncedIndex) {
        return;
      }
      this.syncedIndex = undefined;
      this.sync.highlight(id, i === null ? null : this.syncKey(i));
    });
  });

  /** Moves this chart's crosshair to the group's row, without announcing it. */
  private readonly syncIn = effect(() => {
    const id = this.syncId();
    if (!id) {
      return;
    }
    const { key } = this.sync.group(id)();
    untracked(() => {
      const found = key === null ? -1 : this.syncIndex(key);
      const next = found < 0 ? null : found;
      if (this.active() !== next) {
        this.syncedIndex = next;
        this.active.set(next);
      }
    });
  });

  /** Sends this chart's zoomed range to its group. */
  private readonly syncRangeOut = effect(() => {
    const id = this.syncId();
    const range = this.range();
    if (!id) {
      return;
    }
    untracked(() => {
      const state = this.sync.group(id);
      if (sameRange(state().range, range)) {
        return;
      }
      state.update((current) => ({ ...current, range }));
    });
  });

  /** Takes the group's zoomed range. */
  private readonly syncRangeIn = effect(() => {
    const id = this.syncId();
    if (!id) {
      return;
    }
    const { range } = this.sync.group(id)();
    untracked(() => {
      if (range !== undefined && !sameRange(range, this.range())) {
        this.range.set(range);
      }
    });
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

  /** The note that is open, by index in `annotations`. */
  protected readonly openNote = signal<number | null>(null);

  /** Numbered pins of the notes on screen, at their point or at the top of the plot. */
  protected readonly annotationPins = computed(() => {
    const notes = this.annotations();
    if (!notes.length || this.horizontal()) {
      return [];
    }
    const width = this.width();
    const height = this.height();
    const series = this.resolvedSeries();
    return notes.flatMap((note, id) => {
      let x = this.categoryPosition(note.at);
      if (x === null) {
        return [];
      }
      const i = this.rowIndexAt(note.at);
      let y = 0;
      if (i >= 0) {
        let si = note.series ? series.findIndex((s) => s.key === note.series) : -1;
        if (si < 0) {
          si = series.findIndex((_, k) => this.topValue(i, k) !== null);
        }
        const v = si >= 0 ? this.topValue(i, si) : null;
        if (v !== null) {
          y = this.scaleOf(si)(v);
          const band = this.bands()[i];
          if (series[si]?.type === 'bar' && band) {
            // On grouped bars the pin sits on its own bar, not between them.
            const slot = this.barSlot(band, si);
            x = slot.start + slot.size / 2;
          }
        }
      }
      const top = Math.min(Math.max(0, y), height);
      const at = this.referenceValueText(note.at, 'x');
      return [
        {
          id,
          number: id + 1,
          title: note.title,
          text: note.text ?? '',
          at,
          label: `Note ${id + 1}: ${note.title}, ${at}`,
          percent: (x / width) * 100,
          top,
          // Near the top the note opens below its pin; past the middle it opens towards the start.
          below: top < height / 2,
          flip: x > width / 2,
        },
      ];
    });
  });

  /** Each note as table cells: its number and title, where, and its text. */
  protected readonly annotationRows = computed(() =>
    this.annotations().map((note, id) => [
      `${id + 1}. ${note.title}`,
      this.referenceValueText(note.at, 'x'),
      note.text ?? '',
    ]),
  );

  /** The notes in one sentence each, read with the chart's description. */
  protected readonly annotationDescription = computed(() => {
    const rows = this.annotationRows();
    if (!rows.length) {
      return '';
    }
    const items = rows.map(([title, at, text]) => `${title} at ${at}${text ? `: ${text}` : ''}`);
    return `Notes: ${items.join('; ')}.`;
  });

  /** Ids the plot is described by: the key hint, then the references and notes when there are any. */
  protected readonly describedBy = computed(() =>
    [
      this.hintId,
      this.referenceDescription() ? `${this.hintId}-references` : '',
      this.annotationDescription() ? `${this.hintId}-notes` : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  protected onPinClick(event: MouseEvent, id: number): void {
    event.stopPropagation();
    this.openNote.update((open) => (open === id ? null : id));
  }

  protected onNoteKeydown(event: KeyboardEvent, id: number): void {
    // The plot's keys stay with the plot; Escape closes the note and returns to its pin.
    event.stopPropagation();
    if (event.key === 'Escape' && this.openNote() === id) {
      event.preventDefault();
      this.openNote.set(null);
      this.host.nativeElement
        .querySelector<HTMLElement>(`[data-el-chart-pin="${id}"]`)
        ?.focus();
    }
  }

  protected onNoteAction(event: MouseEvent, id: number, action: 'edit' | 'delete'): void {
    event.stopPropagation();
    const annotation = this.annotations()[id];
    if (!annotation) {
      return;
    }
    (action === 'edit' ? this.annotationEdit : this.annotationDelete).emit({ index: id, annotation });
    if (action === 'delete') {
      this.openNote.set(null);
      this.plotRef()?.nativeElement.focus();
    }
  }

  /** Whether the x axis labels are buttons: on, vertical, over categories. */
  protected readonly axisButtons = computed(
    () => this.axisLabelButtons() && !this.horizontal() && !this.isTime(),
  );

  /** Label of the axis button group: the x label, or "Categories". */
  protected readonly axisGroupLabel = computed(() => this.xLabel() || 'Categories');

  /** The axis button that takes Tab, by index on screen. */
  protected readonly axisFocus = signal(0);

  /** `axisFocus`, or the first label when that one is gone or hidden. */
  protected readonly axisTabStop = computed(() => {
    const i = this.axisFocus();
    const tick = this.xLabels()[i];
    return tick && !tick.hidden ? i : 0;
  });

  protected onAxisLabelClick(i: number): void {
    const row = this.rows()[i];
    if (!row) {
      return;
    }
    this.axisFocus.set(i);
    this.axisLabelClick.emit({
      index: i + this.view()[0],
      x: row[this.xKey()] as ElChartAxisLabelEvent['x'],
    });
  }

  /** The label of each set that takes Tab, by its place in the set. */
  protected readonly labelFocus = signal<{ readonly point: number; readonly value: number }>({
    point: 0,
    value: 0,
  });

  /** The index in a set of `count` labels that takes Tab: the last one used, or the first. */
  protected labelTabStop(set: 'point' | 'value', count: number): number {
    const i = this.labelFocus()[set];
    return i < count ? i : 0;
  }

  /** A label's accessible name: series (or Total), category and text. */
  protected labelName(label: { i: number; si: number; text: string; total?: boolean }): string {
    const series = label.total ? 'Total' : (this.resolvedSeries()[label.si]?.label ?? '');
    return `${series}, ${this.categories()[label.i] ?? ''}: ${label.text}`;
  }

  protected onLabelClick(
    set: 'point' | 'value',
    index: number,
    label: { i: number; si: number; text: string; total?: boolean; value?: number },
  ): void {
    const row = this.targetRows()[label.i];
    const s = this.resolvedSeries()[label.si];
    if (!row || !s) {
      return;
    }
    this.labelFocus.update((focus) => ({ ...focus, [set]: index }));
    this.labelClick.emit({
      key: s.key,
      index: label.i + this.view()[0],
      x: row[this.xKey()] as ElChartPointEvent['x'],
      value: label.total ? (label.value ?? null) : this.value(row, s.key),
      text: label.text,
      total: !!label.total,
    });
  }

  /** Arrow keys, Home and End move between the labels of a set; the plot's keys stay with the plot. */
  protected onLabelKeydown(event: KeyboardEvent, set: 'point' | 'value'): void {
    const group = event.currentTarget as HTMLElement;
    const buttons = Array.from(group.querySelectorAll<HTMLElement>('button'));
    const at = buttons.indexOf(event.target as HTMLElement);
    if (at < 0) {
      return;
    }
    const rtl = this.isRtl(group);
    const forward = ['ArrowDown', rtl ? 'ArrowLeft' : 'ArrowRight'];
    const back = ['ArrowUp', rtl ? 'ArrowRight' : 'ArrowLeft'];
    let next = at;
    if (forward.includes(event.key)) {
      next = Math.min(buttons.length - 1, at + 1);
    } else if (back.includes(event.key)) {
      next = Math.max(0, at - 1);
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = buttons.length - 1;
    } else {
      if (event.key !== 'Tab') {
        event.stopPropagation();
      }
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.labelFocus.update((focus) => ({ ...focus, [set]: next }));
    buttons[next]?.focus();
  }

  protected onAxisKeydown(event: KeyboardEvent): void {
    const labels = this.xLabels();
    const shown = labels.map((tick, i) => (tick.hidden ? -1 : i)).filter((i) => i >= 0);
    if (!shown.length) {
      return;
    }
    const at = Math.max(0, shown.indexOf(this.axisTabStop()));
    const forward = this.isRtl(event.currentTarget as HTMLElement) ? -1 : 1;
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = at + forward;
        break;
      case 'ArrowLeft':
        next = at - forward;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = shown.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const target = shown[Math.min(shown.length - 1, Math.max(0, next))];
    this.axisFocus.set(target);
    (event.currentTarget as HTMLElement)
      .querySelector<HTMLElement>(`[data-el-chart-axis="${target}"]`)
      ?.focus();
  }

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

  /** The selected keys as a set while anything is selected and selection is on, else null. */
  protected readonly selectedSet = computed(() => {
    const keys = this.selected();
    return this.selectable() !== 'none' && keys.length ? new Set(keys) : null;
  });

  /** Selected points of drawn lines and areas, as dots with a ring. */
  protected readonly selectedDots = computed<Dot[]>(() => {
    const chosen = this.selectedSet();
    if (!chosen) {
      return [];
    }
    const bands = this.bands();
    const offset = this.view()[0];
    const count = this.rows().length;
    return this.resolvedSeries().flatMap((s, si) => {
      if (s.type === 'bar') {
        return [];
      }
      const y = this.scaleOf(si);
      const dots: Dot[] = [];
      for (let i = 0; i < count; i++) {
        const v = chosen.has(`${s.key}:${i + offset}`) ? this.topValue(i, si) : null;
        if (v !== null && bands[i]) {
          dots.push({ key: s.key, id: `${s.key}-selected-${i}`, color: s.color, x: bands[i].centre, y: y(v) });
        }
      }
      return dots;
    });
  });

  /** Index in `data` and series key of the last point selected on its own, for Shift ranges. */
  private selectionAnchor: { key: string; index: number } | null = null;

  /**
   * Selects point `i` (on screen) of series `si`: on its own, added or taken
   * away, or as a range from the anchor in the same series.
   */
  private selectPoint(i: number, si: number, how: 'replace' | 'toggle' | 'range'): void {
    const mode = this.selectable();
    const s = this.resolvedSeries()[si];
    if (mode === 'none' || !s || !this.targetRows()[i]) {
      return;
    }
    const index = i + this.view()[0];
    const key = `${s.key}:${index}`;
    const before = this.selected();
    const multiple = mode === 'multiple';
    let next: string[];
    if (multiple && how === 'range' && this.selectionAnchor?.key === s.key) {
      const from = Math.min(this.selectionAnchor.index, index);
      const to = Math.max(this.selectionAnchor.index, index);
      next = [];
      for (let at = from; at <= to; at++) {
        const row = this.data()[at];
        if (row && this.value(row, s.key) !== null) {
          next.push(`${s.key}:${at}`);
        }
      }
    } else if (multiple && how === 'toggle') {
      next = before.includes(key) ? before.filter((k) => k !== key) : [...before, key];
      this.selectionAnchor = { key: s.key, index };
    } else {
      next = before.length === 1 && before[0] === key ? [] : [key];
      this.selectionAnchor = { key: s.key, index };
    }
    this.selected.set(next);
    this.selectionChange.emit({ keys: next, points: next.map((k) => this.pointOf(k)) });
    const state = next.includes(key) ? 'selected' : 'not selected';
    this.announcement.set(
      `${this.categories()[i]}, ${this.seriesName(si)}: ${state}. ${next.length} selected`,
    );
  }

  /** The point behind a selection key, `series:index`. */
  private pointOf(key: string): ElChartPointEvent {
    const cut = key.lastIndexOf(':');
    const series = key.slice(0, cut);
    const index = Number(key.slice(cut + 1));
    const row = this.data()[index];
    return {
      key: series,
      index,
      x: row?.[this.xKey()] as ElChartPointEvent['x'],
      value: row ? this.value(row, series) : null,
    };
  }

  /** A click or tap: the point of the series under the pointer, or the closest one in that row. */
  protected onClick(event: MouseEvent): void {
    if (this.dragged) {
      this.dragged = false;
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
      this.selectPoint(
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
