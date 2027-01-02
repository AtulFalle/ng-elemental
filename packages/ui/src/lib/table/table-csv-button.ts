import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import {
  ElButton,
  type ElButtonSize,
  type ElButtonVariant,
} from '../button/button';
import { elIconDownload } from '../icon/icons';
import { ElMenu, ElMenuItem, ElMenuPanel, ElMenuTrigger } from '../menu/menu';
import type { ElTable } from './table';

/** What `el-table-csv-button` saved: which rows, how many, and the CSV text. */
export interface ElTableCsvExport {
  rows: 'all' | 'selected';
  count: number;
  text: string;
}

/**
 * An "Export CSV" button for a table, to put in your own toolbar. It saves every row, and once
 * rows are selected it opens a menu to save all of them or only the selected ones.
 */
@Component({
  selector: 'el-table-csv-button',
  imports: [ElButton, ElMenu, ElMenuItem, ElMenuPanel, ElMenuTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-table-csv-button' },
  template: `
    @if (selected() > 0) {
      <el-menu [ariaLabel]="label()">
        <el-button
          elMenuTrigger
          [variant]="variant()"
          [size]="size()"
          [iconStart]="icon"
        >
          {{ label() }}
        </el-button>
        <el-menu-panel>
          <el-menu-item (selected)="save('all')"
            >All rows ({{ format(total()) }})</el-menu-item
          >
          <el-menu-item (selected)="save('selected')">
            Selected rows ({{ format(selected()) }})
          </el-menu-item>
        </el-menu-panel>
      </el-menu>
    } @else {
      <el-button
        [variant]="variant()"
        [size]="size()"
        [iconStart]="icon"
        [disabled]="total() === 0"
        (click)="save('all')"
      >
        {{ label() }}
      </el-button>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
    }
  `,
})
export class ElTableCsvButton {
  protected readonly icon = elIconDownload;

  /** The table to export, from a template reference: `[table]="orders"`. */
  readonly table = input.required<ElTable>();
  readonly label = input('Export CSV');
  /** File name without `.csv`. Defaults to the table's caption or label. */
  readonly filename = input<string>();
  /** Starts the file with a byte order mark, so Excel reads non-Latin text as UTF-8. */
  readonly bom = input(false, { transform: booleanAttribute });
  /** Cell separator, `,` by default. */
  readonly separator = input(',');
  readonly variant = input<ElButtonVariant>('outline');
  readonly size = input<ElButtonSize>('sm');
  /** Fires after each save with the rows chosen, their count and the text. */
  readonly exported = output<ElTableCsvExport>();

  protected readonly total = computed(() => this.table().data().length);
  protected readonly selected = computed(() =>
    this.table().selectable()
      ? Math.min(this.table().selectedCount(), this.total())
      : 0,
  );

  protected save(rows: 'all' | 'selected'): void {
    const text = this.table().exportCsv({
      rows,
      filename: this.filename(),
      bom: this.bom(),
      separator: this.separator(),
    });
    this.exported.emit({
      rows,
      count: rows === 'all' ? this.total() : this.selected(),
      text,
    });
  }

  protected format(count: number): string {
    return count.toLocaleString();
  }
}
