import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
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
import { chartColor, linearScale, niceTicks } from '../core/scale';

/** One point. With `size`, the point is a bubble whose area follows the size. */
export interface ElScatterPoint {
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  /** Name of the point, such as a product. Heads the tooltip and the table row. */
  readonly label?: string;
}

/** A group of points with one colour and one legend entry. */
export interface ElScatterSeries {
  readonly label: string;
  readonly points: readonly ElScatterPoint[];
  /** Any CSS colour. Defaults to `chartColor(index)`. */
  readonly color?: string;
}

/** Formats an x, y or size value. */
export type ElScatterFormat = (value: number) => string;

/** Room for the y tick labels, in pixels. */
const LEFT = 48;
/** Room for the x tick labels. */
const BOTTOM = 28;
const TOP = 8;
const RIGHT = 12;
/** How close the pointer has to be to a point to show it, in pixels. */
const HIT = 24;
/** Width before the chart is measured, such as on the server. */
const DEFAULT_WIDTH = 640;

let nextScatterId = 0;

interface DrawnPoint {
  readonly key: string;
  readonly si: number;
  readonly pi: number;
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly color: string;
  readonly point: ElScatterPoint;
}

interface Tick {
  readonly value: number;
  readonly at: number;
  readonly text: string;
}

/**
 * Points on two value axes, to show how two measures relate: price against
 * rating, response time against load. Give points a `size` to draw bubbles.
 * The arrow keys step through the points, every point is announced, and the
 * data is also a table.
 */
@Component({
  selector: 'el-scatter-chart',
  imports: [NgTemplateOutlet, ElChartLegend, ElChartTable, ElChartTooltip],
  templateUrl: './scatter-chart.html',
  styleUrl: './scatter-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-scatter-chart',
    role: 'figure',
    '[attr.aria-label]': 'label()',
  },
})
export class ElScatterChart {
  private readonly exportHost = inject<ElementRef<HTMLElement>>(ElementRef);
  /** The groups of points. One series draws no legend. */
  readonly series = input.required<readonly ElScatterSeries[]>();
  /** What the chart shows, e.g. "Price against rating". The accessible name. */
  readonly label = input.required<string>();
  /** Name of the x values: the axis title, a table column and the tooltip. */
  readonly xLabel = input('x');
  /** Name of the y values. */
  readonly yLabel = input('y');
  /** Name of the sizes, for bubbles. */
  readonly sizeLabel = input('Size');
  /** Height of the plot in pixels. */
  readonly height = input(280, { transform: numberAttribute });
  /** Radius of a point without a size, in pixels. */
  readonly radius = input(4, { transform: numberAttribute });
  /** Radius of the smallest and the largest bubble, in pixels. */
  readonly bubbleRange = input<readonly [number, number]>([4, 22]);
  readonly xFormat = input<ElScatterFormat | null>(null);
  readonly yFormat = input<ElScatterFormat | null>(null);
  readonly sizeFormat = input<ElScatterFormat | null>(null);
  /** Shows the data table under the chart to everyone. It is always there for screen readers. */
  readonly showTable = input(false, { transform: booleanAttribute });
  /**
   * Labels of the series that are switched off. The legend's buttons change it,
   * and the axes, the table and the announcements follow the points that are left.
   */
  readonly hiddenSeries = model<readonly string[]>([]);
  /**
   * Makes legend items buttons that switch their series on and off. Alt+click,
   * a double-click or Alt+Enter shows that series alone, and a Show all button
   * brings the rest back. Hovering or focusing an item dims the other points.
   */
  readonly legendToggle = input(true, { transform: booleanAttribute });
  /** Most series listed in the legend; the rest go behind "+ N more", a popover with their buttons. */
  readonly legendMax = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown) =>
      v === undefined || v === null || v === '' ? undefined : numberAttribute(v),
  });
  /**
   * `top`, `right` or `bottom` of the plot, or `none`. A legend on the right
   * sits at the inline end (the left, right to left) and moves under the plot
   * when the chart is narrower than 480 px.
   */
  readonly legendPosition = input<ElChartLegendPosition>('top');
  /**
   * Custom content for each legend item, in place of the marker and name.
   * The context has the item (`label`, `color`, `hidden`) as `$implicit` and
   * its `index` in `series`. The toggle button stays around it.
   */
  readonly legendTemplate = input<TemplateRef<ElChartLegendItemContext> | null>(null);
  /** A legend item was pressed: the series' label as `key`, and whether it is now hidden. */
  readonly legendClick = output<ElChartLegendChange>();

  private readonly locale = inject(LOCALE_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly plotRef = viewChild<ElementRef<HTMLElement>>('plot');

  protected readonly hintId = `el-scatter-chart-hint-${nextScatterId++}`;
  protected readonly width = signal(DEFAULT_WIDTH);
  /** Index in `order` of the point under the pointer or keyboard. */
  protected readonly active = signal<number | null>(null);
  protected readonly announcement = signal('');

  private readonly number = computed(() => {
    const format = new Intl.NumberFormat(this.locale);
    return (value: number) => format.format(value);
  });

  protected readonly fx = computed(() => this.xFormat() ?? this.number());
  protected readonly fy = computed(() => this.yFormat() ?? this.number());
  private readonly fs = computed(() => this.sizeFormat() ?? this.number());

  /** Every series with its colour, kept by its place in `series` so hiding one recolours nothing. */
  private readonly all = computed(() =>
    this.series().map((series, si) => ({
      label: series.label,
      color: series.color || chartColor(si),
      points: series.points.filter(
        (p) => Number.isFinite(p.x) && Number.isFinite(p.y),
      ),
    })),
  );

  /** The series that are drawn: every one not in `hiddenSeries`. */
  private readonly clean = computed(() => {
    const hidden = this.hiddenSeries();
    return this.all().filter((s) => !hidden.includes(s.label));
  });

  /** True with more than one series, switched off or not, so names stay the same while toggling. */
  private readonly several = computed(() => this.all().length > 1);

  /** Label of the series on a hovered or focused legend item, whose points stay bright. */
  protected readonly hoveredSeries = signal<string | null>(null);

  protected readonly hasSize = computed(() =>
    this.clean().some((s) => s.points.some((p) => Number.isFinite(p.size))),
  );

  protected readonly count = computed(() =>
    this.clean().reduce((sum, s) => sum + s.points.length, 0),
  );

  protected readonly plotWidth = computed(() =>
    Math.max(40, this.width() - LEFT - RIGHT),
  );
  protected readonly plotHeight = computed(() =>
    Math.max(40, this.height() - TOP - BOTTOM),
  );

  private readonly extent = computed(() => {
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    let s0 = Infinity;
    let s1 = -Infinity;
    for (const series of this.clean()) {
      for (const p of series.points) {
        x0 = Math.min(x0, p.x);
        x1 = Math.max(x1, p.x);
        y0 = Math.min(y0, p.y);
        y1 = Math.max(y1, p.y);
        if (Number.isFinite(p.size)) {
          s0 = Math.min(s0, p.size as number);
          s1 = Math.max(s1, p.size as number);
        }
      }
    }
    return Number.isFinite(x0)
      ? { x0, x1, y0, y1, s0, s1 }
      : { x0: 0, x1: 1, y0: 0, y1: 1, s0, s1 };
  });

  private readonly xTickCount = computed(() =>
    Math.max(2, Math.min(10, Math.floor(this.plotWidth() / 80))),
  );
  private readonly yTickCount = computed(() =>
    Math.max(2, Math.min(8, Math.floor(this.plotHeight() / 48))),
  );

  /** Largest radius drawn, so the axes leave room for it. */
  private readonly maxRadius = computed(() =>
    this.hasSize() ? this.bubbleRange()[1] : this.radius(),
  );

  /** Round ticks over the padded values; the axis runs from the first to the last. */
  private readonly xTickValues = computed(() => {
    const e = this.extent();
    const pad = ((e.x1 - e.x0) * (this.maxRadius() + 2)) / this.plotWidth();
    // Padding never pushes an axis that starts at zero or above below zero.
    const lo = e.x0 >= 0 ? Math.max(0, e.x0 - pad) : e.x0 - pad;
    return niceTicks(lo, e.x1 + pad, this.xTickCount());
  });
  private readonly yTickValues = computed(() => {
    const e = this.extent();
    const pad = ((e.y1 - e.y0) * (this.maxRadius() + 2)) / this.plotHeight();
    const lo = e.y0 >= 0 ? Math.max(0, e.y0 - pad) : e.y0 - pad;
    return niceTicks(lo, e.y1 + pad, this.yTickCount());
  });

  private readonly xDomain = computed<[number, number]>(() => {
    const ticks = this.xTickValues();
    return [ticks[0], ticks[ticks.length - 1]];
  });
  private readonly yDomain = computed<[number, number]>(() => {
    const ticks = this.yTickValues();
    return [ticks[0], ticks[ticks.length - 1]];
  });

  private readonly xScale = computed(() =>
    linearScale(this.xDomain(), [LEFT, LEFT + this.plotWidth()]),
  );
  private readonly yScale = computed(() =>
    linearScale(this.yDomain(), [TOP + this.plotHeight(), TOP]),
  );

  protected readonly xTicks = computed<Tick[]>(() => {
    const scale = this.xScale();
    const format = this.fx();
    return this.xTickValues().map((value) => ({
      value,
      at: scale(value),
      text: format(value),
    }));
  });

  protected readonly yTicks = computed<Tick[]>(() => {
    const scale = this.yScale();
    const format = this.fy();
    return this.yTickValues().map((value) => ({
      value,
      at: scale(value),
      text: format(value),
    }));
  });

  protected readonly left = LEFT;
  protected readonly top = TOP;

  /** Every point, in the order the keyboard visits them: by x, then by y. */
  protected readonly order = computed<DrawnPoint[]>(() => {
    const xs = this.xScale();
    const ys = this.yScale();
    const e = this.extent();
    const [rMin, rMax] = this.bubbleRange();
    const radius = this.radius();
    // Area follows the size, so the radius follows its square root.
    const a0 = Math.sqrt(Math.max(0, e.s0));
    const a1 = Math.sqrt(Math.max(0, e.s1));
    const sizeScale =
      Number.isFinite(a0) && a1 > a0
        ? linearScale([a0, a1], [rMin, rMax])
        : () => (rMin + rMax) / 2;
    const points: DrawnPoint[] = [];
    this.clean().forEach((series, si) => {
      series.points.forEach((point, pi) => {
        const size = point.size;
        points.push({
          key: `${si}-${pi}`,
          si,
          pi,
          cx: xs(point.x),
          cy: ys(point.y),
          r: Number.isFinite(size)
            ? sizeScale(Math.sqrt(Math.max(0, size as number)))
            : radius,
          color: series.color,
          point,
        });
      });
    });
    return points.sort(
      (a, b) => a.point.x - b.point.x || a.point.y - b.point.y || a.si - b.si,
    );
  });

  /** Drawing order: big bubbles first, so small ones stay on top. */
  protected readonly drawn = computed(() =>
    [...this.order()].sort((a, b) => b.r - a.r),
  );

  protected readonly activePoint = computed(() => {
    const index = this.active();
    return index === null ? null : (this.order()[index] ?? null);
  });

  /** The legend shows for two or more series, unless `legendPosition` is `none`. */
  protected readonly legendShown = computed(
    () => this.series().length > 1 && this.legendPosition() !== 'none',
  );

  protected readonly legendItems = computed<ElChartLegendItem[]>(() => {
    const hidden = this.hiddenSeries();
    return this.all().map((s) => ({
      label: s.label,
      color: s.color,
      hidden: hidden.includes(s.label),
    }));
  });

  /** True for a point whose series is not the one on a hovered legend item. */
  protected dimmed(si: number): boolean {
    const hovered = this.hoveredSeries();
    return hovered !== null && this.clean()[si]?.label !== hovered;
  }

  protected onLegendToggle(index: number): void {
    const s = this.all()[index];
    if (!s) {
      return;
    }
    const next = toggleHiddenKey(this.hiddenSeries(), s.label);
    this.hiddenSeries.set(next);
    this.active.set(null);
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
      this.active.set(null);
    }
  }

  protected showAllSeries(): void {
    this.hiddenSeries.set([]);
    this.active.set(null);
  }

  protected onLegendHover(index: number | null): void {
    const s = index === null ? null : this.all()[index];
    this.hoveredSeries.set(s && !this.hiddenSeries().includes(s.label) ? s.label : null);
  }

  /** What the empty plot says: no data, or every series switched off in the legend. */
  protected readonly emptyText = computed(() =>
    this.all().some((s) => s.points.length) && !this.count()
      ? 'Every series is switched off'
      : 'No data',
  );

  protected readonly tooltipHeading = computed(() => {
    const active = this.activePoint();
    if (!active) {
      return '';
    }
    const series = this.clean()[active.si];
    return active.point.label ?? series.label;
  });

  protected readonly tooltipRows = computed<ElChartTooltipRow[]>(() => {
    const active = this.activePoint();
    if (!active) {
      return [];
    }
    const color = active.color;
    const rows: ElChartTooltipRow[] = [];
    if (active.point.label && this.several()) {
      rows.push({
        label: 'Series',
        value: this.clean()[active.si].label,
        color,
      });
    }
    rows.push(
      { label: this.xLabel(), value: this.fx()(active.point.x), color },
      { label: this.yLabel(), value: this.fy()(active.point.y), color },
    );
    if (Number.isFinite(active.point.size)) {
      rows.push({
        label: this.sizeLabel(),
        value: this.fs()(active.point.size as number),
        color,
      });
    }
    return rows;
  });

  /** Keeps the tooltip inside the plot: it flips to the left of the point past the middle. */
  protected readonly tooltipFlip = computed(() => {
    const active = this.activePoint();
    return !!active && active.cx > LEFT + this.plotWidth() / 2;
  });

  protected readonly tableColumns = computed(() => {
    const columns = ['Point', this.xLabel(), this.yLabel()];
    if (this.hasSize()) {
      columns.push(this.sizeLabel());
    }
    return columns;
  });

  protected readonly tableRows = computed(() => {
    const several = this.several();
    const size = this.hasSize();
    return this.clean().flatMap((series) =>
      series.points.map((p, pi) => {
        const name = p.label ?? `${pi + 1}`;
        const row = [
          several ? `${series.label}: ${name}` : name,
          this.fx()(p.x),
          this.fy()(p.y),
        ];
        if (size) {
          row.push(Number.isFinite(p.size) ? this.fs()(p.size as number) : '');
        }
        return row;
      }),
    );
  });

  /** One sentence for screen readers about what the chart holds. */
  protected readonly summary = computed(() => {
    const count = this.count();
    if (!count) {
      return `${this.emptyText()}.`;
    }
    const [x0, x1] = [this.extent().x0, this.extent().x1];
    const [y0, y1] = [this.extent().y0, this.extent().y1];
    const groups = this.clean().length;
    return (
      `${this.number()(count)} points${groups > 1 ? ` in ${groups} series` : ''}. ` +
      `${this.xLabel()} from ${this.fx()(x0)} to ${this.fx()(x1)}, ` +
      `${this.yLabel()} from ${this.fy()(y0)} to ${this.fy()(y1)}. ` +
      'Arrow keys move between points.'
    );
  });

  constructor() {
    afterNextRender(() => {
      const plot = this.plotRef()?.nativeElement;
      if (!plot) {
        return;
      }
      this.measure(plot);
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(() => this.measure(plot));
      observer.observe(plot);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private measure(plot: HTMLElement): void {
    const width = Math.round(plot.clientWidth);
    if (width > 0 && width !== this.width()) {
      this.width.set(width);
    }
  }

  protected onPointerMove(event: PointerEvent): void {
    const svg = event.currentTarget as HTMLElement;
    const box = svg.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const order = this.order();
    // The nearest edge wins, so the pointer inside a bubble picks it even
    // when a small point's centre is closer.
    let best = -1;
    let bestGap = HIT;
    for (let i = 0; i < order.length; i++) {
      const p = order[i];
      const gap = Math.max(0, Math.hypot(p.cx - x, p.cy - y) - p.r);
      if (gap < bestGap || (gap === 0 && best >= 0 && order[best].r > p.r)) {
        best = i;
        bestGap = gap;
      }
    }
    this.active.set(best < 0 ? null : best);
  }

  protected onPointerLeave(): void {
    if (!this.focused) {
      this.active.set(null);
    }
  }

  private focused = false;

  protected onFocus(): void {
    this.focused = true;
    if (this.active() === null && this.order().length) {
      this.move(0);
    }
  }

  protected onBlur(): void {
    this.focused = false;
    this.active.set(null);
    this.announcement.set('');
  }

  protected onKeydown(event: KeyboardEvent): void {
    const order = this.order();
    if (!order.length) {
      return;
    }
    const current = this.active() ?? 0;
    let next = current;
    switch (event.key) {
      case 'ArrowRight':
        next = Math.min(order.length - 1, current + 1);
        break;
      case 'ArrowLeft':
        next = Math.max(0, current - 1);
        break;
      case 'ArrowUp':
      case 'ArrowDown': {
        // Jump to the nearest point of the next or previous series.
        const groups = this.clean().length;
        if (groups < 2) {
          return;
        }
        const from = order[current];
        const step = event.key === 'ArrowDown' ? 1 : -1;
        for (let k = 1; k < groups; k++) {
          const si = (from.si + step * k + groups) % groups;
          let found = -1;
          let gap = Infinity;
          order.forEach((p, i) => {
            if (p.si === si && Math.abs(p.cx - from.cx) < gap) {
              gap = Math.abs(p.cx - from.cx);
              found = i;
            }
          });
          if (found >= 0) {
            next = found;
            break;
          }
        }
        break;
      }
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = order.length - 1;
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
    const p = this.order()[index];
    const series = this.clean()[p.si];
    const name = p.point.label
      ? this.several()
        ? `${series.label}, ${p.point.label}`
        : p.point.label
      : series.label;
    const size = Number.isFinite(p.point.size)
      ? `, ${this.sizeLabel()} ${this.fs()(p.point.size as number)}`
      : '';
    this.announcement.set(
      `${name}: ${this.xLabel()} ${this.fx()(p.point.x)}, ${this.yLabel()} ${this.fy()(p.point.y)}${size}. ${index + 1} of ${this.order().length}.`,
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
