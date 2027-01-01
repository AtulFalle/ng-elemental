import {
  effect,
  inject,
  untracked,
  type ModelSignal,
  type WritableSignal,
} from '@angular/core';
import { ElChartSync } from '../core/chart-sync';
import { toTime, type ElChartRange } from '../core/scale';
import { sameRange } from './chart-layout';
import type { ElChartDatum } from './chart-types';

/** What the sync link reads from and writes to the chart. */
export interface ChartSyncLinkHost {
  readonly syncId: () => string;
  readonly rows: () => readonly ElChartDatum[];
  readonly xKey: () => string;
  readonly isTime: () => boolean;
  /** The row under the crosshair, on screen. */
  readonly active: WritableSignal<number | null>;
  readonly range: ModelSignal<ElChartRange | null>;
}

/**
 * Links an `el-chart` to the other charts with its `syncId`: the crosshair
 * and the zoomed range go both ways. Create it in an injection context.
 */
export class ChartSyncLink {
  private readonly sync = inject(ElChartSync);

  /** The row last set from the sync group, so it is not sent back to the group. */
  private syncedIndex: number | null | undefined;

  constructor(private readonly chart: ChartSyncLinkHost) {
    // Sends this chart's crosshair to its sync group when it moves here.
    effect(() => {
      const id = chart.syncId();
      const i = chart.active();
      if (!id) {
        return;
      }
      untracked(() => {
        if (i === this.syncedIndex) {
          return;
        }
        this.syncedIndex = undefined;
        this.sync.highlight(id, i === null ? null : this.key(i));
      });
    });
    // Moves this chart's crosshair to the group's row, without announcing it.
    effect(() => {
      const id = chart.syncId();
      if (!id) {
        return;
      }
      const { key } = this.sync.group(id)();
      untracked(() => {
        const found = key === null ? -1 : this.indexOf(key);
        const next = found < 0 ? null : found;
        if (chart.active() !== next) {
          this.syncedIndex = next;
          chart.active.set(next);
        }
      });
    });
    // Sends this chart's zoomed range to its group.
    effect(() => {
      const id = chart.syncId();
      const range = chart.range();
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
    // Takes the group's zoomed range.
    effect(() => {
      const id = chart.syncId();
      if (!id) {
        return;
      }
      const { range } = this.sync.group(id)();
      untracked(() => {
        if (range !== undefined && !sameRange(range, chart.range())) {
          chart.range.set(range);
        }
      });
    });
  }

  /** The x value of row `i` on screen as sync text: the category, or a date's time in milliseconds. */
  private key(i: number): string | null {
    const row = this.chart.rows()[i];
    if (!row) {
      return null;
    }
    const value = row[this.chart.xKey()];
    return this.chart.isTime() ? String(toTime(value)) : String(value ?? '');
  }

  /** Index on screen of the row with sync text `key`, or -1. */
  private indexOf(key: string): number {
    const count = this.chart.rows().length;
    for (let i = 0; i < count; i++) {
      if (this.key(i) === key) {
        return i;
      }
    }
    return -1;
  }
}
