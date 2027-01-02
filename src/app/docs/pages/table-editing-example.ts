import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElTable,
  ElTableCell,
  ElTableColumn,
  type ElTableCellEdit,
} from '@ng-elemental/ui/table/table';

interface Item {
  id: string;
  name: string;
  stock: number;
  status: string;
  restock: string;
}

/** Sample stock list: the items and numbers are made up. */
const ITEMS: Item[] = [
  { id: 'SKU-118', name: 'Linen apron', stock: 24, status: 'active', restock: '2027-02-01' },
  { id: 'SKU-204', name: 'Oak cutting board', stock: 3, status: 'low', restock: '2027-01-18' },
  { id: 'SKU-311', name: 'Enamel mug', stock: 0, status: 'paused', restock: '2027-03-05' },
];

const STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'low', label: 'Low stock' },
  { value: 'paused', label: 'Paused' },
];

/** Code shown under the example. */
export const editingCode = `<el-table [data]="items()" caption="Stock" (cellEdit)="save($event)">
  <el-table-column name="id" label="SKU" />
  <el-table-column name="name" label="Item" editable [validate]="required" />
  <el-table-column name="stock" label="In stock" align="end" editable editor="number" [validate]="wholeNumber" />
  <el-table-column name="status" label="Status" editable editor="select" [editOptions]="statuses">
    <ng-template elTableCell let-item>{{ statusLabel(item.status) }}</ng-template>
  </el-table-column>
  <el-table-column name="restock" label="Restock on" editable editor="date" />
</el-table>

required = (value: unknown) => (String(value ?? '').trim() ? null : 'Enter a name');
wholeNumber = (value: unknown) =>
  Number.isInteger(value) && (value as number) >= 0 ? null : 'Enter a whole number, 0 or more';

// The table does not change data: update it, or save to your server first.
save(edit: ElTableCellEdit) {
  this.items.update((items) =>
    items.map((item) => (item.id === edit.rowId ? { ...item, [edit.column]: edit.value } : item)),
  );
}`;

/** The live example of editing cells, for the table page. */
@Component({
  selector: 'app-table-editing-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElTable, ElTableCell, ElTableColumn],
  template: `
    <el-table [data]="items()" caption="Stock" (cellEdit)="save($event)">
      <el-table-column name="id" label="SKU" />
      <el-table-column name="name" label="Item" editable [validate]="required" />
      <el-table-column
        name="stock"
        label="In stock"
        align="end"
        editable
        editor="number"
        [validate]="wholeNumber"
      />
      <el-table-column
        name="status"
        label="Status"
        editable
        editor="select"
        [editOptions]="statuses"
      >
        <ng-template elTableCell let-item>{{ statusLabel(item.status) }}</ng-template>
      </el-table-column>
      <el-table-column name="restock" label="Restock on" editable editor="date" />
    </el-table>
    <p class="last">{{ last() }}</p>
  `,
  styles: `
    .last {
      min-height: 1.5em;
      margin: var(--el-space-3) 0 0;
      color: var(--el-color-on-surface-variant);
      font-size: 0.875rem;
    }
  `,
})
export class TableEditingExample {
  protected readonly items = signal(ITEMS);
  protected readonly last = signal('');
  protected readonly statuses = STATUSES;

  protected readonly required = (value: unknown) =>
    String(value ?? '').trim() ? null : 'Enter a name';
  protected readonly wholeNumber = (value: unknown) =>
    Number.isInteger(value) && (value as number) >= 0 ? null : 'Enter a whole number, 0 or more';

  protected statusLabel(value: string): string {
    return STATUSES.find((status) => status.value === value)?.label ?? value;
  }

  protected save(edit: ElTableCellEdit): void {
    this.items.update((items) =>
      items.map((item) => (item.id === edit.rowId ? { ...item, [edit.column]: edit.value } : item)),
    );
    this.last.set(`Saved ${edit.rowId} ${edit.column}: ${String(edit.previous)} → ${String(edit.value)}`);
  }
}
