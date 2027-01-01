import { computed, signal } from '@angular/core';
import type {
  ElChartAxisLabelEvent,
  ElChartDatum,
  ElChartLabelEvent,
  ElChartPointEvent,
  ResolvedSeries,
} from './chart-types';

/** A value or point label drawn as a button. */
export interface ChartLabelButton {
  readonly i: number;
  readonly si: number;
  readonly text: string;
  readonly total?: boolean;
  readonly value?: number;
}

/** What the label buttons read from the chart. */
export interface ChartLabelButtonsHost {
  readonly axisLabelButtons: () => boolean;
  readonly horizontal: () => boolean;
  readonly isTime: () => boolean;
  readonly xLabel: () => string;
  readonly xKey: () => string;
  /** The category labels: along the x axis, or down the side of horizontal bars. */
  readonly axisLabels: () => readonly { readonly label: string; readonly hidden?: boolean }[];
  readonly rows: () => readonly ElChartDatum[];
  readonly targetRows: () => readonly ElChartDatum[];
  readonly offset: () => number;
  readonly series: () => readonly ResolvedSeries[];
  readonly categories: () => readonly string[];
  readonly value: (row: ElChartDatum, key: string) => number | null;
  readonly isRtl: (element: HTMLElement) => boolean;
  readonly emitAxis: (event: ElChartAxisLabelEvent) => void;
  readonly emitLabel: (event: ElChartLabelEvent) => void;
}

/**
 * Category labels of the x axis, and value and point labels, as buttons on
 * `el-chart`. Each set is one Tab stop; arrow keys, Home and End move in it.
 */
export class ChartLabelButtons {
  constructor(private readonly chart: ChartLabelButtonsHost) {}

  /** Whether the category labels are buttons: on, over categories. */
  readonly axisButtons = computed(
    () => this.chart.axisLabelButtons() && !this.chart.isTime(),
  );

  /** The labels under a vertical chart are buttons. */
  readonly bottomButtons = computed(
    () => this.axisButtons() && !this.chart.horizontal(),
  );

  /** The category names beside horizontal bars are buttons. */
  readonly sideButtons = computed(
    () => this.axisButtons() && this.chart.horizontal(),
  );

  /** Label of the axis button group: the x label, or "Categories". */
  readonly axisGroupLabel = computed(() => this.chart.xLabel() || 'Categories');

  /** The axis button that takes Tab, by index on screen. */
  readonly axisFocus = signal(0);

  /** `axisFocus`, or the first label when that one is gone or hidden. */
  readonly axisTabStop = computed(() => {
    const i = this.axisFocus();
    const tick = this.chart.axisLabels()[i];
    return tick && !tick.hidden ? i : 0;
  });

  /** The label of each set that takes Tab, by its place in the set. */
  private readonly labelFocus = signal<{
    readonly point: number;
    readonly value: number;
  }>({
    point: 0,
    value: 0,
  });

  onAxisLabelClick(i: number): void {
    const row = this.chart.rows()[i];
    if (!row) {
      return;
    }
    this.axisFocus.set(i);
    this.chart.emitAxis({
      index: i + this.chart.offset(),
      x: row[this.chart.xKey()] as ElChartAxisLabelEvent['x'],
    });
  }

  /** The index in a set of `count` labels that takes Tab: the last one used, or the first. */
  labelTabStop(set: 'point' | 'value', count: number): number {
    const i = this.labelFocus()[set];
    return i < count ? i : 0;
  }

  /** A label's accessible name: series (or Total), category and text. */
  labelName(label: ChartLabelButton): string {
    const series = label.total
      ? 'Total'
      : (this.chart.series()[label.si]?.label ?? '');
    return `${series}, ${this.chart.categories()[label.i] ?? ''}: ${label.text}`;
  }

  onLabelClick(
    set: 'point' | 'value',
    index: number,
    label: ChartLabelButton,
  ): void {
    const row = this.chart.targetRows()[label.i];
    const s = this.chart.series()[label.si];
    if (!row || !s) {
      return;
    }
    this.labelFocus.update((focus) => ({ ...focus, [set]: index }));
    this.chart.emitLabel({
      key: s.key,
      index: label.i + this.chart.offset(),
      x: row[this.chart.xKey()] as ElChartPointEvent['x'],
      value: label.total ? (label.value ?? null) : this.chart.value(row, s.key),
      text: label.text,
      total: !!label.total,
    });
  }

  /** Arrow keys, Home and End move between the labels of a set; the plot's keys stay with the plot. */
  onLabelKeydown(event: KeyboardEvent, set: 'point' | 'value'): void {
    const group = event.currentTarget as HTMLElement;
    const buttons = Array.from(group.querySelectorAll<HTMLElement>('button'));
    const at = buttons.indexOf(event.target as HTMLElement);
    if (at < 0) {
      return;
    }
    const rtl = this.chart.isRtl(group);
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

  /** ← and → move along the x axis, ↑ and ↓ down the side of horizontal bars; Home and End go to the ends. */
  onAxisKeydown(event: KeyboardEvent): void {
    const labels = this.chart.axisLabels();
    const shown = labels
      .map((tick, i) => (tick.hidden ? -1 : i))
      .filter((i) => i >= 0);
    if (!shown.length) {
      return;
    }
    const at = Math.max(0, shown.indexOf(this.axisTabStop()));
    const side = this.chart.horizontal();
    const forward = this.chart.isRtl(event.currentTarget as HTMLElement)
      ? -1
      : 1;
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowLeft':
        if (side) {
          return;
        }
        next = event.key === 'ArrowRight' ? at + forward : at - forward;
        break;
      case 'ArrowDown':
      case 'ArrowUp':
        if (!side) {
          return;
        }
        next = event.key === 'ArrowDown' ? at + 1 : at - 1;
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
}
