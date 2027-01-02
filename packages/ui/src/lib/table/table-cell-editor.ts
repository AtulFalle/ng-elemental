import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import type { ElTableEditorType } from './table-edit-value';
import type { ElTableFilterOption } from './table-query';

/**
 * The built-in editor of an `editable` column: a native input, number input, select or date
 * input. `el-table` renders it in the cell being edited and handles its keys and saving.
 */
@Component({
  selector: 'el-table-cell-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-table-cell-editor',
    '[class.el-table-cell-editor--text]': "type() === 'text' || type() === 'number'",
    '[class.el-table-cell-editor--date]': "type() === 'date'",
  },
  template: `
    @if (type() === 'select') {
      <select
        class="el-table-cell-editor__control"
        [attr.aria-label]="label()"
        [attr.aria-invalid]="error() ? true : null"
        [attr.aria-describedby]="error() ? errorId() : null"
        (change)="emit($event)"
      >
        @if (!hasOption()) {
          <option value="" [selected]="true"></option>
        }
        @for (option of options(); track option.value) {
          <option [value]="option.value" [selected]="option.value === value()">
            {{ option.label }}
          </option>
        }
      </select>
    } @else {
      <input
        class="el-table-cell-editor__control"
        [type]="type()"
        [attr.inputmode]="type() === 'number' ? 'decimal' : null"
        [attr.aria-label]="label()"
        [attr.aria-invalid]="error() ? true : null"
        [attr.aria-describedby]="error() ? errorId() : null"
        [value]="value()"
        (input)="emit($event)"
      />
    }
  `,
  styles: `
    :host {
      display: block;
      min-width: 100%;
    }

    /* Text and numbers fill the cell without adding to its width, so the column keeps its size. */
    :host(.el-table-cell-editor--text) {
      width: 0;
    }

    /* A date input needs room for the whole date and its calendar button. */
    :host(.el-table-cell-editor--date) {
      width: 9.5rem;
    }

    .el-table-cell-editor__control {
      box-sizing: border-box;
      width: 100%;
      min-width: 0;
      height: 2rem;
      padding: 0 var(--el-space-2);
      border: var(--el-border-width) solid var(--el-color-primary);
      border-radius: var(--el-radius-sm);
      background: var(--el-color-surface);
      color: var(--el-color-on-surface);
      color-scheme: inherit;
      font: inherit;
      text-align: inherit;
    }

    .el-table-cell-editor__control:focus-visible {
      outline: var(--el-border-width-thick) solid var(--el-color-primary);
      outline-offset: 0;
    }

    .el-table-cell-editor__control[aria-invalid='true'] {
      border-color: var(--el-color-error);
      outline-color: var(--el-color-error);
    }
  `,
})
export class ElTableCellEditor {
  readonly type = input<ElTableEditorType>('text');
  /** The text being edited. Two-way with `[(value)]`. */
  readonly value = model('');
  readonly options = input<readonly ElTableFilterOption[]>([]);
  /** Names the control: the column label. */
  readonly label = input('');
  readonly error = input('');
  readonly errorId = input('');

  protected hasOption(): boolean {
    return this.options().some((option) => option.value === this.value());
  }

  protected emit(event: Event): void {
    this.value.set((event.target as HTMLInputElement | HTMLSelectElement).value);
  }
}
