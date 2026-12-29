import { Injectable, signal, type WritableSignal } from '@angular/core';
import type { ElChartRange } from './scale';

/** What charts with one `syncId` share: the category under the crosshair and the zoomed range. */
export interface ElChartSyncState {
  /** The x value under the crosshair, as text (a date as its time in milliseconds), or null when none. */
  readonly key: string | null;
  /** The zoomed range, or null when every row shows. Undefined until a chart in the group sets it. */
  readonly range?: ElChartRange | null;
}

/**
 * Links charts that share a `syncId`: moving the crosshair or zooming one
 * moves the others. Charts use it through their `syncId` input; inject it
 * to read or set a group from code, such as a table row that points at a
 * category.
 */
@Injectable({ providedIn: 'root' })
export class ElChartSync {
  private readonly groups = new Map<string, WritableSignal<ElChartSyncState>>();

  /** The shared state of group `id`, created empty the first time it is asked for. */
  group(id: string): WritableSignal<ElChartSyncState> {
    let state = this.groups.get(id);
    if (!state) {
      state = signal<ElChartSyncState>({ key: null });
      this.groups.set(id, state);
    }
    return state;
  }

  /** Points every chart of group `id` at the row whose x value is `key`; null clears the crosshair. */
  highlight(id: string, key: string | null): void {
    const state = this.group(id);
    if (state().key !== key) {
      state.update((current) => ({ ...current, key }));
    }
  }
}
