import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  model,
  numberAttribute,
  viewChild,
} from '@angular/core';
import {
  areaPath,
  chartColor,
  indexRange,
  linearScale,
  linePath,
  panIndexes,
  rangeIndexes,
  toTime,
  type ElChartRange,
} from '../core/scale';
import type { ElChartDateFormat, ElChartDatum, ElChartXType } from './chart';

/** Width of the drawing in SVG units; the SVG stretches to the track. */
const WIDTH = 100;
/** Room above and below the line so the stroke is not cut, in pixels. */
const INSET = 3;

/**
 * A small overview of every row under an `el-chart`, with a window that
 * picks the range on screen. Drag the window to move it and its two thumbs
 * to resize it; the thumbs are sliders for the keyboard. Share `range` with
 * the chart: `[(range)]` on both.
 */
@Component({
  selector: 'el-chart-brush',
  templateUrl: './chart-brush.html',
  styleUrl: './chart-brush.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-chart-brush',
    role: 'group',
    '[attr.aria-label]': 'label()',
    '[style.--el-chart-brush-height.px]': 'height()',
  },
})
export class ElChartBrush {
  /** What the range is of, e.g. "Range of active users". Names the group; the thumbs say start and end. */
  readonly label = input.required<string>();
  /** The same rows as the chart. */
  readonly data = input.required<readonly ElChartDatum[]>();
  /** Field in each row that holds the category or date. */
  readonly xKey = input.required<string>();
  /** Field drawn in the overview, usually the chart's main series. */
  readonly valueKey = input.required<string>();
  /** `time` when `xKey` holds dates, as on the chart. */
  readonly xType = input<ElChartXType>('category');
  /** Formats dates in the thumb labels and for screen readers. Defaults to the app locale. */
  readonly xFormat = input<ElChartDateFormat | null>(null);
  /** The range on screen, shared with the chart. Null is every row. */
  readonly range = model<ElChartRange | null>(null);
  /** Height of the overview in pixels. */
  readonly height = input(48, { transform: numberAttribute });
  /** Any CSS colour for the overview line. Defaults to `--el-color-chart-1`. */
  readonly color = input('');

  private readonly locale = inject(LOCALE_ID);
  private readonly trackRef = viewChild<ElementRef<HTMLElement>>('track');

  protected readonly width = WIDTH;
  protected readonly defaultColor = chartColor(0);

  private readonly times = computed(() =>
    this.xType() === 'time'
      ? this.data().map((row) => toTime(row[this.xKey()]))
      : null,
  );

  protected readonly count = computed(() => this.data().length);

  /** First and last row in the window. */
  protected readonly view = computed(() =>
    rangeIndexes(this.range(), this.count(), this.times()),
  );

  /** Where row `i` sits across the track, in percent. */
  private percent(i: number): number {
    const last = this.count() - 1;
    return last > 0 ? (i / last) * 100 : 0;
  }

  protected readonly startPercent = computed(() =>
    this.percent(this.view()[0]),
  );
  protected readonly endPercent = computed(() => this.percent(this.view()[1]));

  private readonly names = computed(() => {
    const times = this.times();
    if (times) {
      const custom = this.xFormat();
      const format = new Intl.DateTimeFormat(this.locale, {
        dateStyle: 'medium',
      });
      return times.map((t) =>
        Number.isFinite(t)
          ? custom
            ? custom(new Date(t))
            : format.format(t)
          : '',
      );
    }
    return this.data().map((row) => String(row[this.xKey()] ?? ''));
  });

  protected name(i: number): string {
    return this.names()[i] ?? '';
  }

  protected readonly paths = computed(() => {
    const key = this.valueKey();
    const values = this.data().map((row) => {
      const v = row[key];
      return typeof v === 'number' && Number.isFinite(v) ? v : null;
    });
    const finite = values.filter((v): v is number => v !== null);
    const height = this.height();
    if (finite.length < 2) {
      return { line: '', area: '' };
    }
    const lo = Math.min(0, ...finite);
    const hi = Math.max(...finite);
    const y = linearScale(
      [lo, hi === lo ? lo + 1 : hi],
      [height - INSET, INSET],
    );
    const last = values.length - 1;
    const top = values.map((v, i) =>
      v === null ? null : { x: last ? (i / last) * WIDTH : 0, y: y(v) },
    );
    const bottom = values.map((_, i) => ({
      x: last ? (i / last) * WIDTH : 0,
      y: height,
    }));
    return {
      line: linePath(top, 'linear', 'gap'),
      area: areaPath(top, bottom, 'linear', 'gap'),
    };
  });

  /** Shows rows `start` to `end` and writes them back to `range`. */
  private setView(start: number, end: number): void {
    const [a, b] = this.view();
    if (start !== a || end !== b) {
      this.range.set(indexRange(start, end, this.count(), this.times()));
    }
  }

  private isRtl(): boolean {
    const track = this.trackRef()?.nativeElement;
    return !!track && getComputedStyle(track).direction === 'rtl';
  }

  /** The row under a pointer at `clientX`. */
  private indexAt(clientX: number): number {
    const track = this.trackRef()?.nativeElement;
    if (!track) {
      return 0;
    }
    const rect = track.getBoundingClientRect();
    let at = (clientX - rect.left) / (rect.width || 1);
    if (this.isRtl()) {
      at = 1 - at;
    }
    return Math.round(Math.min(1, Math.max(0, at)) * (this.count() - 1));
  }

  private gesture: {
    part: 'start' | 'end' | 'window';
    x: number;
    view: [number, number];
  } | null = null;

  protected onPointerDown(
    event: PointerEvent,
    part: 'start' | 'end' | 'window' | 'track',
  ): void {
    if (
      (event.pointerType === 'mouse' && event.button !== 0) ||
      this.count() < 2
    ) {
      return;
    }
    event.stopPropagation();
    event.preventDefault();
    let move = part;
    if (part === 'track') {
      // A press beside the window centres it there, then drags it.
      const [a, b] = this.view();
      const size = b - a;
      const centre = this.indexAt(event.clientX);
      const [start, end] = panIndexes(
        [a, b],
        this.count(),
        centre - Math.round(a + size / 2),
      );
      this.setView(start, end);
      move = 'window';
    } else if (
      event.currentTarget instanceof HTMLElement &&
      part !== 'window'
    ) {
      event.currentTarget.focus();
    }
    try {
      this.trackRef()?.nativeElement.setPointerCapture?.(event.pointerId);
    } catch {
      // The pointer is already gone; moves still reach the track.
    }
    this.gesture = {
      part: move as 'start' | 'end' | 'window',
      x: event.clientX,
      view: this.view(),
    };
  }

  protected onPointerMove(event: PointerEvent): void {
    const gesture = this.gesture;
    if (!gesture) {
      return;
    }
    const [a, b] = gesture.view;
    if (gesture.part === 'window') {
      const track = this.trackRef()?.nativeElement;
      const step =
        (track?.getBoundingClientRect().width ?? 1) /
        Math.max(1, this.count() - 1);
      const dx = event.clientX - gesture.x;
      const [start, end] = panIndexes(
        [a, b],
        this.count(),
        (this.isRtl() ? -dx : dx) / step,
      );
      this.setView(start, end);
      return;
    }
    const i = this.indexAt(event.clientX);
    if (gesture.part === 'start') {
      this.setView(Math.min(i, b - 1), b);
    } else {
      this.setView(a, Math.max(i, a + 1));
    }
  }

  protected onPointerUp(): void {
    this.gesture = null;
  }

  protected onThumbKey(event: KeyboardEvent, part: 'start' | 'end'): void {
    const count = this.count();
    if (count < 2) {
      return;
    }
    const [a, b] = this.view();
    const page = Math.max(1, Math.round(count / 10));
    const forward = this.isRtl() ? -1 : 1;
    let delta: number | null = null;
    let to: number | null = null;
    switch (event.key) {
      case 'ArrowRight':
        delta = forward;
        break;
      case 'ArrowLeft':
        delta = -forward;
        break;
      case 'ArrowUp':
        delta = 1;
        break;
      case 'ArrowDown':
        delta = -1;
        break;
      case 'PageUp':
        delta = page;
        break;
      case 'PageDown':
        delta = -page;
        break;
      case 'Home':
        to = part === 'start' ? 0 : a + 1;
        break;
      case 'End':
        to = part === 'start' ? b - 1 : count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    if (part === 'start') {
      const next = to ?? a + (delta ?? 0);
      this.setView(Math.min(b - 1, Math.max(0, next)), b);
    } else {
      const next = to ?? b + (delta ?? 0);
      this.setView(a, Math.max(a + 1, Math.min(count - 1, next)));
    }
  }
}
