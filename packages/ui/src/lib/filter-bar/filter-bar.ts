import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  viewChildren,
} from '@angular/core';
import { ElButton } from '../button/button';
import { ElIcon } from '../icon/icon';
import { elIconX } from '../icon/icons';

/** One applied filter, shown as a removable chip. */
export interface ElFilter {
  /** Field the filter applies to, such as `status`. */
  readonly key: string;
  /** Visible name of the field, such as `Status`. */
  readonly label: string;
  /** Filter value, such as `shipped`. */
  readonly value: string;
  /** Visible value. Defaults to `value`. */
  readonly valueLabel?: string;
}

/** Replaces every filter with the same key (single-value fields). */
export function setFilter(
  filters: readonly ElFilter[],
  filter: ElFilter,
): ElFilter[] {
  const index = filters.findIndex((f) => f.key === filter.key);
  if (index === -1) {
    return [...filters, filter];
  }
  return [
    ...filters.slice(0, index),
    filter,
    ...filters.slice(index + 1).filter((f) => f.key !== filter.key),
  ];
}

/** Adds the key + value pair, or removes it when present (multi-value fields). */
export function toggleFilter(
  filters: readonly ElFilter[],
  filter: ElFilter,
): ElFilter[] {
  const exists = filters.some(
    (f) => f.key === filter.key && f.value === filter.value,
  );
  return exists
    ? removeFilter(filters, filter.key, filter.value)
    : [...filters, filter];
}

/** Removes every filter for `key`, or only the one matching `value`. */
export function removeFilter(
  filters: readonly ElFilter[],
  key: string,
  value?: string,
): ElFilter[] {
  return filters.filter(
    (f) => f.key !== key || (value !== undefined && f.value !== value),
  );
}

@Component({
  selector: 'el-filter-bar',
  imports: [ElButton, ElIcon],
  templateUrl: './filter-bar.html',
  styleUrl: './filter-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-filter-bar',
    '[class.el-filter-bar--active]': 'hasFilters()',
  },
})
export class ElFilterBar {
  protected readonly closeIcon = elIconX;

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);

  /** Applied filters. Two-way bindable, or derive it and handle the outputs. */
  readonly filters = model<readonly ElFilter[]>([]);
  /** Accessible name of the controls group. */
  readonly ariaLabel = input('Filters');
  /** Accessible name of the chip list. */
  readonly activeLabel = input('Active filters');
  readonly clearLabel = input('Clear all');
  /** Result text such as "24 of 312 orders", announced when it changes. */
  readonly summary = input('');

  /** Fires with the filter whose chip was removed. */
  readonly filterRemoved = output<ElFilter>();
  /** Fires when Clear all is pressed. */
  readonly cleared = output<void>();

  private readonly removeButtons =
    viewChildren<ElementRef<HTMLButtonElement>>('removeButton');

  protected readonly hasFilters = computed(() => this.filters().length > 0);

  protected trackId(filter: ElFilter): string {
    return `${filter.key}\u0000${filter.value}`;
  }

  protected displayValue(filter: ElFilter): string {
    return filter.valueLabel || filter.value;
  }

  protected removeLabel(filter: ElFilter): string {
    return `Remove ${filter.label}: ${this.displayValue(filter)}`;
  }

  protected remove(filter: ElFilter, index: number): void {
    this.filters.set(removeFilter(this.filters(), filter.key, filter.value));
    this.filterRemoved.emit(filter);
    this.restoreFocus(index);
  }

  protected clear(): void {
    const removed = this.filters();
    this.filters.set([]);
    this.cleared.emit();
    if (removed.length) {
      this.restoreFocus(-1);
    }
  }

  /**
   * Keeps focus inside the bar after a chip disappears: the chip that took
   * its place, else the previous one, else the first control.
   */
  private restoreFocus(index: number): void {
    afterNextRender(
      () => {
        const buttons = this.removeButtons();
        if (index >= 0 && buttons.length > 0) {
          buttons[Math.min(index, buttons.length - 1)].nativeElement.focus();
          return;
        }
        this.firstControl()?.focus();
      },
      { injector: this.injector },
    );
  }

  private firstControl(): HTMLElement | null {
    return this.host.nativeElement.querySelector(
      '.el-filter-bar__controls :is(input, select, textarea, button, [tabindex]):not([disabled]):not([tabindex="-1"])',
    );
  }
}
