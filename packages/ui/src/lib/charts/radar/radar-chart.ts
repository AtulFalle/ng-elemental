import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  LOCALE_ID,
  numberAttribute,
  signal,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  copyChartCsv,
  exportChartPng,
  exportChartSvg,
  type ElChartExportOptions,
} from '../core/chart-export';
import {
  ElChartLegend,
  isolateHiddenKey,
  toggleHiddenKey,
  type ElChartLegendChange,
  type ElChartLegendItem,
  type ElChartLegendItemContext,
  type ElChartLegendPosition,
} from '../core/chart-legend';
import { ElChartTable } from '../core/chart-table';
import { ElChartTooltip, type ElChartTooltipRow } from '../core/chart-tooltip';
import { chartColor, niceTicks } from '../core/scale';

/** One shape on the radar: a value per axis, in the order of `axes`. */
export interface ElRadarSeries {
  readonly label: string;
  readonly values: readonly number[];
  /** Any CSS colour. Defaults to `chartColor(index)`. */
  readonly color?: string;
}

/** Formats a value for the rings, the tooltip and the table. */
export type ElRadarFormat = (value: number) => string;

/** Centre of the drawing, in SVG units of a 100 × 100 box. */
const C = 50;
/** Radius of the outer ring. The rest of the box holds the axis names. */
const R = 35;
/** Radius at which the axis names sit. */
const LABEL_R = 43;

let nextRadarId = 0;

interface Vertex {
  readonly x: number;
  readonly y: number;
}

/**
 * Several measures of one or more things on axes around a centre: skills,
 * product ratings, test scores. Each series is a closed shape. The arrow keys
 * step through the axes, and the data is also a table.
 */
@Component({
  selector: 'el-radar-chart',
  imports: [NgTemplateOutlet, ElChartLegend, ElChartTable, ElChartTooltip],
  templateUrl: './radar-chart.html',
  styleUrl: './radar-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-radar-chart',
    role: 'figure',
    '[attr.aria-label]': 'label()',
  },
})
export class ElRadarChart {
  private readonly exportHost = inject<ElementRef<HTMLElement>>(ElementRef);
  /** The names of the axes, clockwise from the top. Three or more draw a shape. */
  readonly axes = input.required<readonly string[]>();
  /** The shapes. One series draws no legend. */
  readonly series = input.required<readonly ElRadarSeries[]>();
  /** What the chart shows, e.g. "Skills by team". The accessible name. */
  readonly label = input.required<string>();
  /** The value of the outer ring. `null` rounds the largest value up. */
  readonly max = input<number | null, unknown>(null, {
    transform: (v: unknown) =>
      v === null || v === undefined || v === '' ? null : numberAttribute(v),
  });
  /** Width of the chart in pixels. It shrinks to fit a narrow container. */
  readonly size = input(320, { transform: numberAttribute });
  /** Fills each shape with its colour at low opacity. */
  readonly fill = input(true, { transform: booleanAttribute });
  readonly valueFormat = input<ElRadarFormat | null>(null);
  /** Shows the data table under the chart to everyone. It is always there for screen readers. */
  readonly showTable = input(false, { transform: booleanAttribute });
  /**
   * Labels of the series that are switched off. The legend's buttons change it,
   * and the rings, the tooltip, the table and the announcements follow what is left.
   */
  readonly hiddenSeries = model<readonly string[]>([]);
  /**
   * Makes legend items buttons that switch their series on and off. Alt+click,
   * a double-click or Alt+Enter shows that series alone, and a Show all button
   * brings the rest back. Hovering or focusing an item dims the other shapes.
   */
  readonly legendToggle = input(true, { transform: booleanAttribute });
  /** Most series listed in the legend; the rest go behind "+ N more", a popover with their buttons. */
  readonly legendMax = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown) =>
      v === undefined || v === null || v === '' ? undefined : numberAttribute(v),
  });
  /**
   * `top`, `right` or `bottom` of the chart, or `none`. A legend on the right
   * sits at the inline end (the left, right to left) and moves under the
   * chart when it is narrower than 480 px.
   */
  readonly legendPosition = input<ElChartLegendPosition>('top');
  /**
   * Shows each series' value on the axis under the pointer or the keyboard
   * after its name. At rest no axis is chosen, so no value shows. The legend
   * does not announce it; the focused axis does.
   */
  readonly legendValues = input(false, { transform: booleanAttribute });
  /**
   * Custom content for each legend item, in place of the marker, name and
   * value. The context has the item (`label`, `color`, `hidden`, `value`) as
   * `$implicit` and its `index` in `series`. The toggle button stays around it.
   */
  readonly legendTemplate = input<TemplateRef<ElChartLegendItemContext> | null>(null);
  /** A legend item was pressed: the series' label as `key`, and whether it is now hidden. */
  readonly legendClick = output<ElChartLegendChange>();

  private readonly locale = inject(LOCALE_ID);

  protected readonly hintId = `el-radar-chart-hint-${nextRadarId++}`;
  /** Index of the axis under the pointer or keyboard. */
  protected readonly active = signal<number | null>(null);
  protected readonly announcement = signal('');
  private focused = false;

  protected readonly format = computed<ElRadarFormat>(() => {
    const custom = this.valueFormat();
    if (custom) {
      return custom;
    }
    const number = new Intl.NumberFormat(this.locale);
    return (value: number) => number.format(value);
  });

  /** Every series with its colour, kept by its place in `series` so hiding one recolours nothing. */
  private readonly all = computed(() =>
    this.series().map((series, si) => ({
      label: series.label,
      color: series.color || chartColor(si),
      values: this.axes().map((_, ai) => {
        const value = series.values[ai];
        return Number.isFinite(value) ? Math.max(0, value) : 0;
      }),
    })),
  );

  /** The series that are drawn: every one not in `hiddenSeries`. */
  private readonly clean = computed(() => {
    const hidden = this.hiddenSeries();
    return this.all().filter((s) => !hidden.includes(s.label));
  });

  /** Label of the series on a hovered or focused legend item, whose shape stays bright. */
  protected readonly hoveredSeries = signal<string | null>(null);

  /** The ring values, from the centre out; the last one is the outer ring. */
  protected readonly levels = computed(() => {
    const max = this.max();
    if (max !== null && Number.isFinite(max) && max > 0) {
      // Round steps when they end on max, otherwise four even rings.
      const ticks = niceTicks(0, max, 5);
      return ticks[ticks.length - 1] === max
        ? ticks.filter((t) => t > 0)
        : [1, 2, 3, 4].map((i) => (max * i) / 4);
    }
    const top = Math.max(0, ...this.clean().flatMap((s) => s.values));
    return niceTicks(0, top || 1, 4).filter((t) => t > 0);
  });

  private readonly outer = computed(() => {
    const levels = this.levels();
    return levels[levels.length - 1] || 1;
  });

  private angle(index: number): number {
    return (index / Math.max(1, this.axes().length)) * 2 * Math.PI;
  }

  private at(index: number, radius: number): Vertex {
    const a = this.angle(index);
    return { x: C + radius * Math.sin(a), y: C - radius * Math.cos(a) };
  }

  protected readonly spokes = computed(() =>
    this.axes().map((_, i) => this.at(i, R)),
  );

  protected readonly rings = computed(() => {
    const outer = this.outer();
    return this.levels().map((level) => {
      const r = (level / outer) * R;
      return {
        level,
        text: this.format()(level),
        points: this.axes()
          .map((_, i) => {
            const v = this.at(i, r);
            return `${v.x},${v.y}`;
          })
          .join(' '),
        // The ring value sits just right of the top spoke.
        labelY: C - r,
      };
    });
  });

  protected readonly axisLabels = computed(() =>
    this.axes().map((name, i) => {
      const v = this.at(i, LABEL_R);
      const sin = Math.sin(this.angle(i));
      return {
        name,
        left: v.x,
        top: v.y,
        align: Math.abs(sin) < 0.2 ? 'centre' : sin > 0 ? 'start' : 'end',
      };
    }),
  );

  protected readonly shapes = computed(() => {
    const outer = this.outer();
    return this.clean().map((series) => {
      const vertices = series.values.map((value, i) =>
        this.at(i, (Math.min(value, outer) / outer) * R),
      );
      return {
        label: series.label,
        color: series.color,
        vertices,
        points: vertices.map((v) => `${v.x},${v.y}`).join(' '),
      };
    });
  });

  /** The legend shows for two or more series, unless `legendPosition` is `none`. */
  protected readonly legendShown = computed(
    () => this.series().length > 1 && this.legendPosition() !== 'none',
  );

  protected readonly legendItems = computed<ElChartLegendItem[]>(() => {
    const hidden = this.hiddenSeries();
    const axis = this.legendValues() ? this.active() : null;
    const format = this.format();
    return this.all().map((s) => {
      const off = hidden.includes(s.label);
      return {
        label: s.label,
        color: s.color,
        hidden: off,
        ...(axis !== null && !off ? { value: format(s.values[axis]) } : {}),
      };
    });
  });

  protected onLegendToggle(index: number): void {
    const s = this.all()[index];
    if (!s) {
      return;
    }
    const next = toggleHiddenKey(this.hiddenSeries(), s.label);
    this.hiddenSeries.set(next);
    this.legendClick.emit({ key: s.label, hidden: next.includes(s.label) });
  }

  /** Shows only the series at `index`, or every series when it is already the only one shown. */
  protected onLegendIsolate(index: number): void {
    const s = this.all()[index];
    if (s) {
      this.hiddenSeries.set(
        isolateHiddenKey(
          this.all().map((each) => each.label),
          this.hiddenSeries(),
          s.label,
        ),
      );
    }
  }

  protected showAllSeries(): void {
    this.hiddenSeries.set([]);
  }

  protected onLegendHover(index: number | null): void {
    const s = index === null ? null : this.all()[index];
    this.hoveredSeries.set(s && !this.hiddenSeries().includes(s.label) ? s.label : null);
  }

  protected readonly tooltipRows = computed<ElChartTooltipRow[]>(() => {
    const index = this.active();
    if (index === null) {
      return [];
    }
    return this.clean().map((s) => ({
      label: s.label,
      value: this.format()(s.values[index]),
      color: s.color,
    }));
  });

  /** Where the tooltip sits: at the outer end of the active axis, in % of the box. */
  protected readonly tooltipAt = computed(() => {
    const index = this.active();
    if (index === null) {
      return null;
    }
    const v = this.at(index, R);
    return { left: v.x, top: v.y, flip: v.x > C + 1 };
  });

  protected readonly tableColumns = computed(() => [
    'Axis',
    ...this.clean().map((s) => s.label),
  ]);

  protected readonly tableRows = computed(() =>
    this.axes().map((name, i) => [
      name,
      ...this.clean().map((s) => this.format()(s.values[i])),
    ]),
  );

  protected readonly summary = computed(() => {
    const axes = this.axes().length;
    const series = this.clean().length;
    if (!axes || !series) {
      return `${this.emptyText()}.`;
    }
    return (
      `${axes} axes${series > 1 ? `, ${series} series` : ''}, ` +
      `from 0 to ${this.format()(this.outer())}. Arrow keys move between axes.`
    );
  });

  protected readonly empty = computed(
    () => !this.axes().length || !this.clean().length,
  );

  /** What the empty box says: no data, or every series switched off in the legend. */
  protected readonly emptyText = computed(() =>
    this.axes().length && this.all().length && !this.clean().length
      ? 'Every series is switched off'
      : 'No data',
  );

  protected onPointerMove(event: PointerEvent): void {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100 - C;
    const y = ((event.clientY - box.top) / box.height) * 100 - C;
    const count = this.axes().length;
    if (!count || Math.hypot(x, y) > LABEL_R + 4) {
      this.active.set(null);
      return;
    }
    // Angle clockwise from the top, then the nearest axis.
    const angle = (Math.atan2(x, -y) + 2 * Math.PI) % (2 * Math.PI);
    this.active.set(Math.round((angle / (2 * Math.PI)) * count) % count);
  }

  protected onPointerLeave(): void {
    if (!this.focused) {
      this.active.set(null);
    }
  }

  protected onFocus(): void {
    this.focused = true;
    if (this.active() === null && !this.empty()) {
      this.move(0);
    }
  }

  protected onBlur(): void {
    this.focused = false;
    this.active.set(null);
    this.announcement.set('');
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.axes().length;
    if (!count || this.empty()) {
      return;
    }
    const current = this.active() ?? 0;
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (current + 1) % count;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (current - 1 + count) % count;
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
    this.move(next);
  }

  private move(index: number): void {
    this.active.set(index);
    const values = this.clean()
      .map((s) => `${s.label} ${this.format()(s.values[index])}`)
      .join(', ');
    this.announcement.set(
      `${this.axes()[index]}: ${values}. ${index + 1} of ${this.axes().length}.`,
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
    return exportChartSvg(this.exportHost.nativeElement, this.label(), options);
  }

  /** Saves the chart as `<label>.png` at 2× (`scale` to change). Resolves to the image. */
  exportPng(options?: ElChartExportOptions): Promise<Blob | null> {
    return exportChartPng(this.exportHost.nativeElement, this.label(), options);
  }

  /** Copies the data to the clipboard as CSV. Resolves to false when the browser refuses. */
  copyData(): Promise<boolean> {
    return copyChartCsv(this.tableColumns(), this.tableRows());
  }
}
