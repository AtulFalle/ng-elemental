import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import type {
  ElTableDateRangeFilter,
  ElTableFilterOption,
  ElTableFilterType,
  ElTableFilterValue,
  ElTableRangeFilter,
} from './table-query';

/** The filter control under a column header. `el-table` renders it for columns with `filter`. */
@Component({
  selector: 'el-table-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-table-filter',
    '[class.el-table-filter--active]': 'active()',
  },
  template: `
    @switch (type()) {
      @case ('text') {
        <input
          class="el-table-filter__input"
          type="search"
          [attr.aria-label]="'Filter ' + label()"
          placeholder="Filter"
          [value]="text()"
          (input)="emit(field($event))"
        />
      }
      @case ('choice') {
        <select
          class="el-table-filter__input"
          [attr.aria-label]="'Filter ' + label()"
          (change)="emit(field($event))"
        >
          <option value="" [selected]="text() === ''">All</option>
          @for (option of options(); track option.value) {
            <option [value]="option.value" [selected]="text() === option.value">
              {{ option.label }}
            </option>
          }
        </select>
      }
      @case ('range') {
        <span class="el-table-filter__range">
          <input
            class="el-table-filter__input"
            type="number"
            inputmode="decimal"
            placeholder="Min"
            [attr.aria-label]="label() + ', at least'"
            [value]="low() ?? ''"
            (input)="emitRange('min', field($event))"
          />
          <input
            class="el-table-filter__input"
            type="number"
            inputmode="decimal"
            placeholder="Max"
            [attr.aria-label]="label() + ', at most'"
            [value]="high() ?? ''"
            (input)="emitRange('max', field($event))"
          />
        </span>
      }
      @case ('date-range') {
        <span class="el-table-filter__range">
          <input
            class="el-table-filter__input"
            type="date"
            [attr.aria-label]="label() + ', from'"
            [value]="low() ?? ''"
            (input)="emitRange('from', field($event))"
          />
          <input
            class="el-table-filter__input"
            type="date"
            [attr.aria-label]="label() + ', to'"
            [value]="high() ?? ''"
            (input)="emitRange('to', field($event))"
          />
        </span>
      }
    }
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }

    .el-table-filter__range {
      display: flex;
      flex-wrap: wrap;
      gap: var(--el-space-1);
    }

    .el-table-filter__range > .el-table-filter__input {
      flex: 1 1 4rem;
    }

    .el-table-filter__range > .el-table-filter__input[type='date'] {
      flex-basis: 8.5rem;
    }

    .el-table-filter__input {
      box-sizing: border-box;
      width: 100%;
      min-width: 0;
      height: 2rem;
      padding: 0 var(--el-space-2);
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-sm);
      background: var(--el-color-surface);
      color: var(--el-color-on-surface);
      color-scheme: inherit;
      font: inherit;
      font-weight: 400;
    }

    .el-table-filter__input:focus-visible {
      outline: var(--el-border-width-thick) solid var(--el-color-primary);
      outline-offset: 0;
    }

    :host(.el-table-filter--active) .el-table-filter__input {
      border-color: var(--el-color-primary);
    }
  `,
})
export class ElTableFilter {
  readonly type = input.required<ElTableFilterType>();
  /** Column label, used to name the controls: "Filter Status", "Amount, at least". */
  readonly label = input.required<string>();
  readonly options = input<readonly ElTableFilterOption[]>([]);
  readonly value = model<ElTableFilterValue | undefined>(undefined);

  protected readonly text = computed(() => {
    const value = this.value();
    return typeof value === 'string' ? value : '';
  });

  private readonly range = computed(() => {
    const value = this.value();
    return value && typeof value === 'object' ? value : null;
  });

  protected readonly low = computed(() => {
    const range = this.range();
    if (!range) {
      return null;
    }
    return 'from' in range
      ? (range as ElTableDateRangeFilter).from
      : (range as ElTableRangeFilter).min;
  });

  protected readonly high = computed(() => {
    const range = this.range();
    if (!range) {
      return null;
    }
    return 'to' in range
      ? (range as ElTableDateRangeFilter).to
      : (range as ElTableRangeFilter).max;
  });

  protected readonly active = computed(() => {
    const value = this.value();
    if (value == null) {
      return false;
    }
    if (typeof value === 'string') {
      return value !== '';
    }
    return Object.values(value).some((end) => end != null && end !== '');
  });

  protected field(event: Event): string {
    return (event.target as HTMLInputElement | HTMLSelectElement).value;
  }

  protected emit(value: string): void {
    this.value.set(value === '' ? undefined : value);
  }

  protected emitRange(end: 'min' | 'max' | 'from' | 'to', raw: string): void {
    const current = (this.range() ?? {}) as Record<string, unknown>;
    if (end === 'min' || end === 'max') {
      const number = raw === '' ? null : Number(raw);
      this.value.set({
        min: (current['min'] as number | null | undefined) ?? null,
        max: (current['max'] as number | null | undefined) ?? null,
        [end]: number !== null && Number.isNaN(number) ? null : number,
      });
      return;
    }
    this.value.set({
      from: (current['from'] as string | null | undefined) ?? null,
      to: (current['to'] as string | null | undefined) ?? null,
      [end]: raw === '' ? null : raw,
    });
  }
}
