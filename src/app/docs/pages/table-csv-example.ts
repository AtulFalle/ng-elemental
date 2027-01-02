import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ElTable,
  ElTableCell,
  ElTableColumn,
  ElTableCsvButton,
} from '@ng-elemental/ui/table/table';

interface Payout {
  id: string;
  payee: string;
  city: string;
  cents: number;
}

/** Sample payouts: the payees and amounts are made up. */
const PAYOUTS: Payout[] = [
  { id: 'PO-7701', payee: 'Harbor Bakery', city: 'Hamburg', cents: 128050 },
  { id: 'PO-7702', payee: 'Atelier "Nord"', city: 'Lyon', cents: 64000 },
  { id: 'PO-7703', payee: 'Kumo Studio', city: '東京', cents: 212500 },
  {
    id: 'PO-7704',
    payee: 'Verde Mercado, Ltda.',
    city: 'São Paulo',
    cents: 39990,
  },
];

const euro = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
});

/** Code shown under the example. */
export const csvCode = `<el-table-csv-button [table]="payouts" bom (exported)="saved.set($event.count)" />

<el-table #payouts [data]="rows" selectable caption="Payouts this month">
  <el-table-column name="id" label="Payout" />
  <el-table-column name="payee" label="Payee" />
  <el-table-column name="city" label="City" />
  <el-table-column name="cents" label="Amount (EUR)" align="end" [exportValue]="euros">
    <ng-template elTableCell let-row>{{ row.cents / 100 | currency: 'EUR' }}</ng-template>
  </el-table-column>
</el-table>

// The file gets 1280.5, not "€1,280.50" or 128050.
euros = (row: Payout) => row.cents / 100;

// Or without the button, from a template reference or viewChild:
payouts.exportCsv({ rows: 'selected', filename: 'payouts', bom: true });`;

/** The live example of saving a table as CSV, for the table page. */
@Component({
  selector: 'app-table-csv-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElTable, ElTableCell, ElTableColumn, ElTableCsvButton],
  template: `
    <div class="bar">
      <span class="status" role="status">
        @if (saved(); as count) {
          Saved {{ count }} {{ count === 1 ? 'row' : 'rows' }} as
          payouts-this-month.csv.
        }
      </span>
      <el-table-csv-button
        [table]="payouts"
        bom
        (exported)="saved.set($event.count)"
      />
    </div>
    <el-table #payouts [data]="rows" selectable caption="Payouts this month">
      <el-table-column name="id" label="Payout" />
      <el-table-column name="payee" label="Payee" />
      <el-table-column name="city" label="City" />
      <el-table-column
        name="cents"
        label="Amount (EUR)"
        align="end"
        [exportValue]="euros"
      >
        <ng-template elTableCell let-row>{{ money(row.cents) }}</ng-template>
      </el-table-column>
    </el-table>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--el-space-3);
      width: 100%;
    }

    .bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--el-space-3);
    }

    .status {
      color: var(--docs-muted);
    }
  `,
})
export class TableCsvExample {
  protected readonly rows = PAYOUTS;
  protected readonly saved = signal(0);
  protected readonly euros = (row: object) => (row as Payout).cents / 100;

  protected money(cents: number): string {
    return euro.format(cents / 100);
  }
}
