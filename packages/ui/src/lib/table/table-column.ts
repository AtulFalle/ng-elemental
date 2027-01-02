import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  input,
  numberAttribute,
} from '@angular/core';
import { ElTableCell } from './table-cell-def';
import { ElTableHeader } from './table-header';
import type { ElTableFilterOption, ElTableFilterType } from './table-query';
import type { ElTableAggregate } from './table-group';
import type { ElTableAlign, ElTablePin } from './table.token';

export { ElTableCell } from './table-cell-def';
export { ElTableHeader } from './table-header';

@Component({
  selector: 'el-table-column',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-table-column',
  },
  styles: `
    :host {
      display: none;
    }
  `,
})
export class ElTableColumn {
  readonly name = input.required<string>();
  readonly label = input('');
  readonly sortable = input(false, { transform: booleanAttribute });
  readonly width = input('');
  readonly align = input<ElTableAlign>('start');
  /** Keeps the column in view while the rows scroll sideways: at the start or the end. */
  readonly pinned = input<ElTablePin>(null);
  /** Shows a filter under the header: free text, a choice, a number range or a date range. */
  readonly filter = input<ElTableFilterType | null>(null);
  /** The choices for `filter="choice"`. */
  readonly filterOptions = input<readonly ElTableFilterOption[]>([]);
  /** Narrowest width, in pixels, when the table is `resizable`. */
  readonly minWidth = input(64, { transform: numberAttribute });
  /** Set to `false` to keep this column's width when the table is `resizable`. */
  readonly resizable = input(true, { transform: booleanAttribute });
  /** Total shown in group rows when the table has `groupBy`: `sum`, `avg`, `min`, `max`, `count` or a function. */
  readonly aggregate = input<ElTableAggregate | null>(null);
  /** The value `exportCsv()` writes for a row, such as a formatted amount. Defaults to `row[name]`. */
  readonly exportValue = input<((row: object) => unknown) | null>(null);

  private readonly headerDef = contentChild(ElTableHeader);
  private readonly cellDef = contentChild(ElTableCell);

  readonly headerTemplate = computed(() => this.headerDef()?.template);
  readonly cellTemplate = computed(() => this.cellDef()?.template);

  readonly headerText = computed(() => this.label() || this.name());
}
