import { computed, linkedSignal } from '@angular/core';
import type {
  ElChartReference,
  ElChartReferenceAxis,
  PlacedReference,
} from './chart-types';

/** A value scale and its domain. */
export interface ChartValueScale {
  readonly scale: (value: number) => number;
  readonly domain: readonly [number, number];
}

/** What the references read from the chart. */
export interface ChartReferencesHost {
  readonly references: () => readonly ElChartReference[];
  readonly empty: () => boolean;
  readonly horizontal: () => boolean;
  readonly log: () => boolean;
  readonly dual: () => boolean;
  readonly y: () => (value: number) => number;
  readonly y2: () => (value: number) => number;
  readonly domain: () => readonly [number, number];
  readonly domain2: () => readonly [number, number];
  /** Where a category-axis value sits, in pixels, or null when it is not on the axis. */
  readonly categoryPosition: (
    value: unknown,
    edge?: 'centre' | 'start' | 'end',
  ) => number | null;
  /** A reference value in words: a formatted number, a category or a date. */
  readonly valueText: (value: unknown, axis: ElChartReferenceAxis) => string;
}

/**
 * Reference lines, bands and event markers of `el-chart`: where they sit on
 * the plot, the values of dragged lines, and their rows and sentence for
 * screen readers.
 */
export class ChartReferences {
  constructor(private readonly chart: ChartReferencesHost) {}

  /** Values of draggable lines moved since `references` last changed, by index. */
  private readonly dragged = linkedSignal<
    readonly ElChartReference[],
    ReadonlyMap<number, number>
  >({
    source: () => this.chart.references(),
    computation: () => new Map(),
  });

  /** `references` with the values of lines being dragged. */
  readonly refs = computed<readonly ElChartReference[]>(() => {
    const dragged = this.dragged();
    const references = this.chart.references();
    return dragged.size
      ? references.map((ref, i) =>
          ref.kind === 'line' && dragged.has(i)
            ? { ...ref, value: dragged.get(i) as number }
            : ref,
        )
      : references;
  });

  /** Keeps line `id` at `value` until `references` changes. */
  setValue(id: number, value: number): void {
    this.dragged.update((map) => new Map(map).set(id, value));
  }

  /** Numbers of the references on a value axis, so the axis widens to show them. */
  valuesOn(axis: 'y' | 'y2'): number[] {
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

  /** The value axis a reference uses, or null when that axis is not drawn. */
  scaleFor(axis: 'y' | 'y2'): ChartValueScale | null {
    if (axis === 'y2') {
      return this.chart.dual() && !this.chart.horizontal()
        ? { scale: this.chart.y2(), domain: this.chart.domain2() }
        : null;
    }
    return { scale: this.chart.y(), domain: this.chart.domain() };
  }

  /** References in plot pixels. Ones whose values are not on the plot are left out. */
  readonly placed = computed<PlacedReference[]>(() => {
    if (this.chart.empty()) {
      return [];
    }
    const horizontal = this.chart.horizontal();
    const log = this.chart.log();
    const position = this.chart.categoryPosition;
    const placed: PlacedReference[] = [];
    this.refs().forEach((ref, id) => {
      const color = ref.color ?? 'neutral';
      const onCategories = ref.kind === 'marker' || ref.axis === 'x';
      // Category references run down a vertical chart; value references across it.
      const direction = onCategories !== horizontal ? 'down' : 'across';
      const base = { id, kind: ref.kind, color, direction } as const;
      if (onCategories) {
        if (ref.kind === 'band') {
          const a = position(ref.from, 'start');
          const b = position(ref.to, 'end');
          if (a !== null && b !== null) {
            placed.push({
              ...base,
              dashed: false,
              at: Math.min(a, b),
              end: Math.max(a, b),
            });
          }
          return;
        }
        const at = position(ref.kind === 'marker' ? ref.at : ref.value);
        if (at !== null) {
          const dashed = ref.kind === 'line' && ref.style !== 'solid';
          placed.push({ ...base, dashed, at, end: at });
        }
        return;
      }
      const axis = ref.axis === 'y2' ? 'y2' : 'y';
      const value = this.scaleFor(axis);
      if (!value) {
        return;
      }
      const [lo, hi] = value.domain;
      const usable = (v: unknown): v is number =>
        typeof v === 'number' &&
        Number.isFinite(v) &&
        !(log && axis === 'y' && v <= 0);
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
          placed.push({
            ...base,
            dashed: false,
            at: Math.min(a, b),
            end: Math.max(a, b),
          });
        }
      }
    });
    return placed;
  });

  /** Bands, drawn behind the series. */
  readonly bands = computed(() =>
    this.placed().filter((ref) => ref.kind === 'band'),
  );

  /** Lines and markers, drawn in front of the series. */
  readonly lines = computed(() =>
    this.placed().filter((ref) => ref.kind !== 'band'),
  );

  /** Each reference as table cells: its label, what it is and where. */
  readonly rows = computed(() =>
    this.refs().map((ref) => {
      const text = this.chart.valueText;
      if (ref.kind === 'marker') {
        return [ref.label, 'Event', text(ref.at, 'x')];
      }
      const axis = ref.axis ?? 'y';
      const side = axis === 'y2' && this.chart.dual() ? ' (right axis)' : '';
      if (ref.kind === 'band') {
        return [
          ref.label,
          'Band',
          `${text(ref.from, axis)} to ${text(ref.to, axis)}${side}`,
        ];
      }
      return [ref.label, 'Line', `${text(ref.value, axis)}${side}`];
    }),
  );

  /** The references in one sentence each, read with the chart's description. */
  readonly description = computed(() => {
    const rows = this.rows();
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
}
