import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElTable,
  ElTableCell,
  ElTableColumn,
  tableApplyQuery,
  type ElTableAggregateFn,
  type ElTableSort,
} from '@ng-elemental/ui/table/table';

interface Order {
  id: string;
  region: string;
  country: string;
  customer: string;
  items: number;
  amount: number;
}

/** Sample orders: the customers and amounts are made up. */
const ORDERS: Order[] = [
  {
    id: 'ORD-3101',
    region: 'Europe',
    country: 'Germany',
    customer: 'Harbor Bakery',
    items: 12,
    amount: 420,
  },
  {
    id: 'ORD-3102',
    region: 'Americas',
    country: 'Canada',
    customer: 'Pine Outfitters',
    items: 4,
    amount: 180,
  },
  {
    id: 'ORD-3103',
    region: 'Europe',
    country: 'France',
    customer: 'Atelier Nord',
    items: 7,
    amount: 260,
  },
  {
    id: 'ORD-3104',
    region: 'Europe',
    country: 'Germany',
    customer: 'Lindenhof Cafe',
    items: 3,
    amount: 95,
  },
  {
    id: 'ORD-3105',
    region: 'Asia Pacific',
    country: 'Japan',
    customer: 'Kumo Studio',
    items: 18,
    amount: 610,
  },
  {
    id: 'ORD-3106',
    region: 'Americas',
    country: 'Brazil',
    customer: 'Verde Mercado',
    items: 9,
    amount: 340,
  },
  {
    id: 'ORD-3107',
    region: 'Asia Pacific',
    country: 'Australia',
    customer: 'Southline Surf',
    items: 5,
    amount: 215,
  },
  {
    id: 'ORD-3108',
    region: 'Europe',
    country: 'France',
    customer: 'Maison Lumen',
    items: 11,
    amount: 388,
  },
  {
    id: 'ORD-3109',
    region: 'Americas',
    country: 'Canada',
    customer: 'Northbound Books',
    items: 2,
    amount: 64,
  },
  {
    id: 'ORD-3110',
    region: 'Asia Pacific',
    country: 'Japan',
    customer: 'Sora Tea House',
    items: 6,
    amount: 142,
  },
];

const euro = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

/** Code shown under the example. */
export const groupingCode = `<el-table
  [data]="orders()"
  [groupBy]="['region', 'country']"
  [(collapsedGroups)]="collapsed"
  [(sort)]="sort"
  [hiddenColumns]="['region', 'country']"
  selectable
  #table
>
  <el-table-column name="customer" label="Customer" />
  <!-- Hidden columns still name the group rows: "Region", "Country" -->
  <el-table-column name="region" label="Region" />
  <el-table-column name="country" label="Country" />
  <el-table-column name="id" label="Order" />
  <el-table-column name="items" label="Items" align="end" aggregate="sum" />
  <el-table-column name="amount" label="Amount" align="end" sortable [aggregate]="euroSum">
    <ng-template elTableCell let-order>{{ order.amount | currency: 'EUR' }}</ng-template>
  </el-table-column>
</el-table>

<el-button (click)="table.collapseAllGroups()">Collapse all</el-button>

// Totals can be your own: rows of the group in, text out.
euroSum: ElTableAggregateFn = (rows) =>
  euro.format(rows.reduce((sum, row) => sum + (row as Order).amount, 0));`;

/** The live example of row groups with totals, for the table page. */
@Component({
  selector: 'app-table-grouping-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton, ElTable, ElTableCell, ElTableColumn],
  template: `
    <div class="bar">
      <el-button variant="outline" size="sm" (click)="nested.set(!nested())">
        {{
          nested() ? 'Group by region only' : 'Group by region, then country'
        }}
      </el-button>
      <el-button variant="ghost" size="sm" (click)="table.expandAllGroups()"
        >Expand all</el-button
      >
      <el-button variant="ghost" size="sm" (click)="table.collapseAllGroups()"
        >Collapse all</el-button
      >
    </div>
    <el-table
      #table
      [data]="orders()"
      [groupBy]="nested() ? ['region', 'country'] : 'region'"
      [(collapsedGroups)]="collapsed"
      [(sort)]="sort"
      [hiddenColumns]="['region', 'country']"
      selectable
      caption="Orders this week by region"
    >
      <el-table-column name="customer" label="Customer" />
      <el-table-column name="region" label="Region" />
      <el-table-column name="country" label="Country" />
      <el-table-column name="id" label="Order" />
      <el-table-column name="items" label="Items" align="end" aggregate="sum" />
      <el-table-column
        name="amount"
        label="Amount"
        align="end"
        sortable
        [aggregate]="euroSum"
      >
        <ng-template elTableCell let-order>{{
          money(order.amount)
        }}</ng-template>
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
      flex-wrap: wrap;
      gap: var(--el-space-2);
    }
  `,
})
export class TableGroupingExample {
  protected readonly nested = signal(false);
  protected readonly collapsed = signal<readonly string[]>([]);
  protected readonly sort = signal<ElTableSort>(null);
  protected readonly orders = computed(() =>
    tableApplyQuery(ORDERS, { sort: this.sort(), filters: {} }, {}),
  );

  protected readonly euroSum: ElTableAggregateFn = (rows) =>
    euro.format(rows.reduce((sum, row) => sum + (row as Order).amount, 0));

  protected money(amount: number): string {
    return euro.format(amount);
  }
}
