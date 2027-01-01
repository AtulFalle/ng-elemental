// Types of el-chart: the public inputs and events, and the shapes the chart
// computes internally (marks, dots, placed references and labels).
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
export interface PlacedReference {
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

export interface ReferenceHandle {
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

export interface ReferenceLabel {
  readonly id: number;
  readonly text: string;
  readonly color: ElChartReferenceColor;
  readonly tag: boolean;
  readonly left: number;
  readonly top: number;
}

export interface ResolvedSeries {
  readonly key: string;
  readonly label: string;
  readonly color: string;
  readonly type: ElChartType;
  readonly axis: ElChartAxis;
  /** True when the series is part of a stack. */
  readonly stacked: boolean;
}

export interface Mark {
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
export interface ValueLabelItem {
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

export type ValueLabelPlace = 'above' | 'below' | 'after' | 'before' | 'centre';

export interface Dot {
  readonly key: string;
  readonly id: string;
  readonly color: string;
  readonly x: number;
  readonly y: number;
}
