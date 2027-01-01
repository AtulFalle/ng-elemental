import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  model,
  numberAttribute,
  output,
  signal,
  type TemplateRef,
  viewChild,
} from '@angular/core';
import { elInViewport } from '../../motion/in-viewport';
import { ElMotion } from '../../motion/reduced-motion';
import {
  copyChartCsv,
  exportChartPng,
  exportChartSvg,
  type ElChartExportOptions,
} from '../core/chart-export';
import {
  isolateHiddenKey,
  toggleHiddenKey,
  type ElChartLegendChange,
  type ElChartLegendPosition,
} from '../core/chart-legend';
import { chartColor } from '../core/scale';

/** One share of a donut chart. */
export interface ElDonutSlice {
  readonly label: string;
  readonly value: number;
  /** Any CSS colour. Defaults to `chartColor(index)`. */
  readonly color?: string;
}

/** Formats a value in the centre and the legend. */
export type ElDonutFormat = (value: number) => string;

/** Where the slice names go besides the legend. */
export type ElDonutLabels = 'none' | 'outside';

/** One row of the legend, as `legendTemplate` sees it. */
export interface ElDonutLegendItem {
  readonly label: string;
  readonly color: string;
  readonly value: number;
  /** The formatted value. */
  readonly valueText: string;
  /** Share of the shown total, or empty for a slice that is switched off. */
  readonly percentText: string;
  /** True when the slice is switched off (with `legendToggle`). */
  readonly hidden: boolean;
  /** True when the slice is under the pointer or keyboard focus. */
  readonly active: boolean;
}

/** Context of `legendTemplate`. */
export interface ElDonutLegendItemContext {
  readonly $implicit: ElDonutLegendItem;
  /** Position of the row in the legend. */
  readonly index: number;
}

/** A slice as the centre template and `activeIndex` see it. */
export interface ElDonutActiveSlice {
  readonly label: string;
  readonly value: number;
  readonly share: number;
  readonly valueText: string;
  readonly percentText: string;
}

/** Context of `centreTemplate`. */
export interface ElDonutCentreContext {
  /** The formatted total. */
  readonly $implicit: string;
  readonly total: number;
  /** The slice under the pointer or keyboard focus, or `null`. */
  readonly active: ElDonutActiveSlice | null;
}

/** Outer radius of the ring, in SVG units of a 100 × 100 box. */
const OUTER = 50;
/** Room around the ring for the active slice to move out, in SVG units. */
const PAD = 5;
/** How far the active slice moves out from the centre, in SVG units. */
const PULL = 4;
/** Gap between slices, in hundredths of the ring. */
const GAP = 0.6;
/** Radius of the bend in an outside label's leader line. */
const ELBOW = 56;
/** Length of the flat end of a leader line. */
const RUN = 5;
/** Least distance from the centre line to where a label starts, so labels near the top or bottom clear the ring. */
const LABEL_INSET = 24;
/** Smallest distance between two outside labels on one side, in pixels. */
const LABEL_GAP_PX = 18;

let nextDonutId = 0;

interface DrawnSlice extends ElDonutActiveSlice {
  readonly color: string;
  /** `stroke-dasharray` of the slice on a ring with `pathLength="100"`. */
  readonly dash: string;
  /** `stroke-dashoffset`: where the slice starts. */
  readonly offset: number;
  /** Middle of the slice, as a share of the turn from the top. */
  readonly middle: number;
}

/** One row of the legend: every slice, switched off or not. */
interface LegendRow {
  readonly label: string;
  readonly color: string;
  readonly value: number;
  readonly valueText: string;
  /** Share of the shown total, or empty for a slice that is switched off. */
  readonly percentText: string;
  readonly hidden: boolean;
  /** Index among the drawn slices, or -1 when switched off. */
  readonly drawn: number;
}

interface OutsideLabel {
  readonly key: string;
  readonly text: string;
  /** Leader line, in the ring's SVG units. */
  readonly points: string;
  /** `true` when the label sits on the end side of the ring. */
  readonly end: boolean;
  /** Where the label text starts (end side) or ends (start side), in % of the ring box. */
  readonly inline: number;
  readonly top: number;
}

/** Box percentage of an SVG coordinate. */
function boxPercent(v: number): number {
  return ((v + PAD) / (OUTER * 2 + PAD * 2)) * 100;
}

/**
 * Shares of a whole as a ring or a pie, with the total in the middle and
 * every slice written out in the legend: label, value and percentage. The
 * ring is drawn for sighted users; the legend is the text everyone reads, and
 * the arrow keys step through the slices.
 */
@Component({
  selector: 'el-donut-chart',
  imports: [NgTemplateOutlet],
  templateUrl: './donut-chart.html',
  styleUrl: './donut-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-donut-chart',
    role: 'figure',
    '[attr.aria-label]': 'label()',
    '[class.el-donut-chart--outside]': "labels() === 'outside'",
    '[class.el-donut-chart--legend-top]': "legendPosition() === 'top'",
    '[class.el-donut-chart--legend-bottom]': "legendPosition() === 'bottom'",
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
    '[class.el-donut-chart--pending]': 'enter() === "pending"',
    '[class.el-donut-chart--entering]': 'enter() === "entering"',
    '[class.el-donut-chart--moves]': 'moves()',
    '(animationend)': 'onAnimationEnd($event)',
  },
})
export class ElDonutChart {
  private readonly exportHost = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(ElMotion);
  /** True once a fifth of the chart has been on screen. */
  private readonly seen = elInViewport(this.exportHost, { once: true, threshold: 0.2 });
  /** Set when the sweep has run or was skipped, so it never runs again. */
  private readonly entered = signal(false);
  /** The slices in order, clockwise from the top. Zero and negative values are left out. */
  readonly data = input.required<readonly ElDonutSlice[]>();
  /**
   * The first time a fifth of the chart is on screen, the slices sweep in clockwise
   * from the top, once; after that, new values move the slices to their new
   * size. Off under reduced motion and on the server.
   */
  readonly animate = input(true, { transform: booleanAttribute });
  /** What the chart shows, e.g. "Payments by method, March". The accessible name. */
  readonly label = input.required<string>();
  /** Word under the total, e.g. "payments". Empty hides it. */
  readonly totalLabel = input('Total');
  /** Diameter of the ring in pixels. It shrinks to fit a narrow container. */
  readonly size = input(160, { transform: numberAttribute });
  /** Width of the ring as a share of the radius, from 0.1 to 0.6. Ignored when `hole` is set. */
  readonly thickness = input(0.3, { transform: numberAttribute });
  /**
   * Radius of the hole as a share of the radius, from 0 to 0.9. `0` draws a
   * pie. `null` (the default) uses `thickness` instead.
   */
  readonly hole = input<number | null, unknown>(null, {
    transform: (v: unknown) =>
      v === null || v === undefined || v === '' ? null : numberAttribute(v),
  });
  /** `outside` writes each slice's name and share next to it, with a leader line. */
  readonly labels = input<ElDonutLabels>('none');
  /** Shows the legend list. Hidden, it is still there for screen readers. */
  readonly legend = input(true, { transform: booleanAttribute });
  /**
   * Where the legend goes: `right` of the ring (the default; it wraps under
   * the ring when there is no room), `top` or `bottom` of it, or `none`,
   * which hides it from sight like `[legend]="false"` and keeps it for
   * screen readers.
   */
  readonly legendPosition = input<ElChartLegendPosition>('right');
  /**
   * Replaces what each legend row shows. The row stays a list item (a button
   * with `legendToggle`), so the list is still read in order.
   * Context: `ElDonutLegendItemContext`.
   */
  readonly legendTemplate = input<TemplateRef<ElDonutLegendItemContext> | null>(null);
  /**
   * Most rows listed before the rest go behind a "+ N more" button that
   * opens them in a popover. Screen readers still read every row without
   * `legendToggle`. Unset lists every row.
   */
  readonly legendMax = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown) =>
      v === null || v === undefined || v === '' ? undefined : numberAttribute(v),
  });
  /**
   * Slices smaller than this share of the total (0 to 1) are folded into one
   * "Other" slice, when there are at least two of them. `0` keeps every slice.
   */
  readonly groupBelow = input(0, { transform: numberAttribute });
  /** Name of the folded slice. */
  readonly otherLabel = input('Other');
  /** Replaces the total in the middle. Context: `ElDonutCentreContext`. */
  readonly centreTemplate = input<TemplateRef<ElDonutCentreContext> | null>(
    null,
  );
  /** Formats the total and the values. Defaults to the app locale. */
  readonly valueFormat = input<ElDonutFormat | null>(null);
  /** Index of the slice that is pulled out: the one under the pointer or keyboard focus. */
  readonly activeIndex = model<number | null>(null);
  /**
   * Makes each legend row a button that switches its slice on and off, with
   * `aria-pressed`. Alt+click, a double-click or Alt+Enter shows that slice
   * alone, and a Show all button brings the rest back. The total and the
   * shares follow the slices that are shown.
   */
  readonly legendToggle = input(false, { transform: booleanAttribute });
  /** Labels of the slices that are switched off (the `otherLabel` for the folded slice). */
  readonly hiddenSlices = model<readonly string[]>([]);
  /** A legend row was pressed: the slice's label as `key`, and whether it is now hidden. */
  readonly legendClick = output<ElChartLegendChange>();

  private readonly locale = inject(LOCALE_ID);

  protected readonly hintId = `el-donut-chart-hint-${nextDonutId++}`;
  protected readonly viewBox = `${-PAD} ${-PAD} ${OUTER * 2 + PAD * 2} ${OUTER * 2 + PAD * 2}`;
  protected readonly announcement = signal('');

  /** Radius of the hole as a share of the radius. */
  private readonly inner = computed(() => {
    const hole = this.hole();
    if (hole !== null && Number.isFinite(hole)) {
      return Math.min(0.9, Math.max(0, hole));
    }
    return 1 - Math.min(0.6, Math.max(0.1, this.thickness() || 0.3));
  });

  protected readonly strokeWidth = computed(() => (1 - this.inner()) * OUTER);

  /** The stroke is centred on the circle, so the circle sits half a stroke in. */
  protected readonly radius = computed(() => OUTER - this.strokeWidth() / 2);

  /** The total fits in the middle only when the hole is wide enough. */
  protected readonly showTotal = computed(() => this.inner() >= 0.4);

  /** Inset of the centre box, in % of the ring box. */
  protected readonly centreInset = computed(() =>
    boxPercent(OUTER - this.inner() * OUTER * 0.85),
  );

  private readonly format = computed<ElDonutFormat>(
    () =>
      this.valueFormat() ??
      ((v: number) => new Intl.NumberFormat(this.locale).format(v)),
  );

  private readonly percent = computed(
    () =>
      new Intl.NumberFormat(this.locale, {
        style: 'percent',
        maximumFractionDigits: 1,
      }),
  );

  /** Every slice with a value, the folded Other included, before any is switched off. */
  protected readonly positive = computed(() => {
    const items = this.data()
      .map((slice, index) => ({
        label: slice.label,
        value: Number.isFinite(slice.value) ? slice.value : 0,
        color: slice.color || chartColor(index),
      }))
      .filter((slice) => slice.value > 0);
    const below = this.groupBelow();
    if (!(below > 0)) {
      return items;
    }
    const total = items.reduce((sum, slice) => sum + slice.value, 0);
    const small = items.filter((slice) => slice.value / total < below);
    if (small.length < 2) {
      return items;
    }
    return [
      ...items.filter((slice) => slice.value / total >= below),
      {
        label: this.otherLabel(),
        value: small.reduce((sum, slice) => sum + slice.value, 0),
        color: 'var(--el-color-outline)',
      },
    ];
  });

  /**
   * The sweep: `pending` hides the slices until the chart is seen, `entering` runs
   * it, `done` draws them at once. Later data changes move them (see `moves`).
   */
  protected readonly enter = computed<'pending' | 'entering' | 'done'>(() => {
    if (this.entered() || !this.animate() || this.motion.reduced()) {
      return 'done';
    }
    return this.seen() ? 'entering' : 'pending';
  });

  /**
   * After the sweep, new data moves each slice from its old place and length
   * to the new ones (a CSS transition, so a change mid-way starts from where
   * the slice is). Slices that come or go do so at once.
   */
  protected readonly moves = computed(
    () => this.entered() && this.animate() && !this.motion.reduced(),
  );

  /** The host animation that marks the end of the sweep. */
  protected onAnimationEnd(event: AnimationEvent): void {
    // Encapsulated styles prefix keyframe names, so match the end of the name.
    if (
      event.target === this.exportHost.nativeElement &&
      event.animationName.endsWith('el-donut-chart-entered')
    ) {
      this.entered.set(true);
    }
  }

  /** The slices that are drawn: every one not in `hiddenSlices`. */
  private readonly shown = computed(() => {
    const hidden = this.hiddenSlices();
    return this.positive().filter((slice) => !hidden.includes(slice.label));
  });

  protected readonly total = computed(() =>
    this.shown().reduce((sum, slice) => sum + slice.value, 0),
  );

  protected readonly totalText = computed(() => this.format()(this.total()));

  protected readonly slices = computed<DrawnSlice[]>(() => {
    const total = this.total();
    const items = this.shown();
    const gap = items.length > 1 ? GAP : 0;
    const format = this.format();
    const percent = this.percent();
    let start = 0;
    return items.map((item) => {
      const share = item.value / total;
      const length = share * 100;
      const drawn = Math.max(0, length - gap);
      const slice: DrawnSlice = {
        label: item.label,
        value: item.value,
        color: item.color,
        share,
        dash: `${drawn} ${100 - drawn}`,
        offset: -start,
        middle: (start + length / 2) / 100,
        valueText: format(item.value),
        percentText: percent.format(share),
      };
      start += length;
      return slice;
    });
  });

  /** The legend: every slice, with its share of what is shown, or none when it is switched off. */
  protected readonly legendRows = computed<LegendRow[]>(() => {
    const drawn = this.slices();
    const format = this.format();
    return this.positive().map((item) => {
      const index = drawn.findIndex((slice) => slice.label === item.label);
      return {
        label: item.label,
        color: item.color,
        value: item.value,
        valueText: index >= 0 ? drawn[index].valueText : format(item.value),
        percentText: index >= 0 ? drawn[index].percentText : '',
        hidden: index < 0,
        drawn: index,
      };
    });
  });

  protected readonly anyHidden = computed(() => this.legendRows().some((row) => row.hidden));

  /** The legend is out of sight, still read by screen readers. */
  protected readonly legendHidden = computed(
    () => !this.legend() || this.legendPosition() === 'none',
  );

  /** Rows are toggle buttons: `legendToggle` with the legend in sight. */
  protected readonly toggleable = computed(() => this.legendToggle() && !this.legendHidden());

  /** The rows the legend lists: every slice when they toggle, else the ones drawn. */
  protected readonly listedRows = computed(() =>
    this.toggleable() ? this.legendRows() : this.legendRows().filter((row) => !row.hidden),
  );

  /** Rows listed before "+ N more". */
  protected readonly firstRows = computed(() => {
    const max = this.legendMax();
    const rows = this.listedRows();
    return max !== undefined && max >= 0 && rows.length > max ? rows.slice(0, max) : rows;
  });

  /** Rows behind "+ N more". */
  protected readonly moreRows = computed(() => this.listedRows().slice(this.firstRows().length));

  /** How many of the rows behind "+ N more" are switched off, for the button's name. */
  protected readonly moreOff = computed(() => this.moreRows().filter((row) => row.hidden).length);

  protected readonly moreId = this.hintId.replace('-hint-', '-more-');
  protected readonly moreOpen = signal(false);
  private readonly moreButton = viewChild<ElementRef<HTMLButtonElement>>('moreButton');

  /** What `legendTemplate` gets for a row. */
  protected itemContext(row: LegendRow, index: number): ElDonutLegendItemContext {
    return {
      $implicit: {
        label: row.label,
        color: row.color,
        value: row.value,
        valueText: row.valueText,
        percentText: row.percentText,
        hidden: row.hidden,
        active: row.drawn >= 0 && row.drawn === this.activeIndex(),
      },
      index,
    };
  }

  protected toggleMore(): void {
    if (this.moreOpen()) {
      this.closeMore(false);
      return;
    }
    this.moreOpen.set(true);
    if (this.toggleable()) {
      setTimeout(() =>
        this.exportHost.nativeElement
          .querySelector<HTMLElement>(`#${this.moreId} button`)
          ?.focus(),
      );
    }
  }

  protected onMoreKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.moreOpen()) {
      event.preventDefault();
      event.stopPropagation();
      this.closeMore(true);
    }
  }

  protected onMoreFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    const group = (event.currentTarget as HTMLElement | null) ?? null;
    if (next && group && !group.contains(next)) {
      this.closeMore(false);
    }
  }

  protected onDocumentPointerDown(event: PointerEvent): void {
    if (!this.moreOpen()) {
      return;
    }
    const group = this.moreButton()?.nativeElement.parentElement;
    if (group && !group.contains(event.target as Node)) {
      this.closeMore(false);
    }
  }

  private closeMore(restoreFocus: boolean): void {
    this.moreOpen.set(false);
    if (restoreFocus) {
      this.moreButton()?.nativeElement.focus();
    }
  }

  protected onLegendClick(event: MouseEvent, row: LegendRow): void {
    if (event.altKey) {
      this.isolate(row.label);
      return;
    }
    const next = toggleHiddenKey(this.hiddenSlices(), row.label);
    this.hiddenSlices.set(next);
    this.activeIndex.set(null);
    this.legendClick.emit({ key: row.label, hidden: next.includes(row.label) });
  }

  protected onLegendKeydown(event: KeyboardEvent, row: LegendRow): void {
    if (event.altKey && event.key === 'Enter') {
      event.preventDefault();
      this.isolate(row.label);
    }
  }

  /** Shows only the slice with `label`, or every slice when it is already the only one shown. */
  protected isolate(label: string): void {
    this.hiddenSlices.set(
      isolateHiddenKey(
        this.positive().map((slice) => slice.label),
        this.hiddenSlices(),
        label,
      ),
    );
    this.activeIndex.set(null);
  }

  protected showAllSlices(event: Event): void {
    this.hiddenSlices.set([]);
    this.activeIndex.set(null);
    // The Show all button goes away, so focus moves to the first row.
    const list = (event.currentTarget as HTMLElement).closest('.el-donut-chart__legend');
    setTimeout(() => list?.querySelector<HTMLElement>('.el-donut-chart__toggle')?.focus());
  }

  /** Pulls the row's slice out while the pointer or focus is on a shown row. */
  protected onRowEnter(row: LegendRow): void {
    this.activeIndex.set(row.drawn >= 0 ? row.drawn : null);
  }

  /** The active slice, when `activeIndex` points at one. */
  protected readonly active = computed<DrawnSlice | null>(() => {
    const index = this.activeIndex();
    return index === null ? null : (this.slices()[index] ?? null);
  });

  protected readonly centreContext = computed<ElDonutCentreContext>(() => {
    const active = this.active();
    return {
      $implicit: this.totalText(),
      total: this.total(),
      active: active && {
        label: active.label,
        value: active.value,
        share: active.share,
        valueText: active.valueText,
        percentText: active.percentText,
      },
    };
  });

  protected readonly outsideLabels = computed<OutsideLabel[]>(() => {
    if (this.labels() !== 'outside') {
      return [];
    }
    const box = OUTER * 2 + PAD * 2;
    const minGap = (LABEL_GAP_PX / Math.max(1, this.size())) * box;
    const placed = this.slices().map((slice, index) => {
      const angle = slice.middle * 2 * Math.PI;
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      return {
        key: `${index}-${slice.label}`,
        text: `${slice.label} ${slice.percentText}`,
        end: sin >= 0,
        x0: OUTER + OUTER * sin,
        y0: OUTER - OUTER * cos,
        x1: OUTER + ELBOW * sin,
        y: OUTER - ELBOW * cos,
      };
    });
    // Push labels on each side apart so that small neighbouring slices do
    // not write over each other.
    for (const end of [true, false]) {
      const side = placed
        .filter((label) => label.end === end)
        .sort((a, b) => a.y - b.y);
      for (let i = 1; i < side.length; i++) {
        side[i].y = Math.max(side[i].y, side[i - 1].y + minGap);
      }
      const overflow = side.length ? side[side.length - 1].y - (box - PAD) : 0;
      if (overflow > 0) {
        for (let i = side.length - 1; i >= 0; i--) {
          const limit =
            i === side.length - 1 ? side[i].y - overflow : side[i + 1].y - minGap;
          side[i].y = Math.min(side[i].y, limit);
        }
      }
    }
    return placed.map((label) => {
      const reach = Math.max(Math.abs(label.x1 - OUTER) + RUN, LABEL_INSET);
      const x2 = OUTER + (label.end ? reach : -reach);
      return {
        key: label.key,
        text: label.text,
        end: label.end,
        points: `${label.x0},${label.y0} ${label.x1},${label.y} ${x2},${label.y}`,
        inline: label.end ? boxPercent(x2) : 100 - boxPercent(x2),
        top: boxPercent(label.y),
      };
    });
  });

  /** `transform` that moves the active slice out from the centre. */
  protected pull(slice: DrawnSlice, index: number): string | null {
    if (index !== this.activeIndex() || this.slices().length < 2) {
      return null;
    }
    // The SVG is turned a quarter back, so its x axis points up.
    const angle = slice.middle * 2 * Math.PI;
    return `translate(${PULL * Math.cos(angle)}px, ${PULL * Math.sin(angle)}px)`;
  }

  protected onSliceEnter(index: number): void {
    this.activeIndex.set(index);
  }

  protected onLeave(): void {
    this.activeIndex.set(null);
  }

  protected onFocus(): void {
    if (this.activeIndex() === null && this.slices().length) {
      this.move(0);
    }
  }

  protected onBlur(): void {
    this.activeIndex.set(null);
    this.announcement.set('');
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.slices().length;
    if (!count) {
      return;
    }
    const current = this.activeIndex() ?? 0;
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
        if (this.activeIndex() === null) {
          return;
        }
        event.preventDefault();
        this.activeIndex.set(null);
        this.announcement.set('');
        return;
      default:
        return;
    }
    event.preventDefault();
    this.move(next);
  }

  private move(index: number): void {
    this.activeIndex.set(index);
    const slice = this.slices()[index];
    this.announcement.set(
      `${slice.label}, ${slice.valueText}, ${slice.percentText}. ${index + 1} of ${this.slices().length}.`,
    );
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
    return copyChartCsv(['Slice', 'Value', 'Share'], this.slices().map((s) => [s.label, s.valueText, s.percentText]));
  }
}
