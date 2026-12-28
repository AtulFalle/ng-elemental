import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';
import { ElChart, type ElChartDatum, type ElChartSeries } from '../../charts/chart/chart';
import { ElSparkline } from '../../charts/sparkline/sparkline';
import { ElStat } from '../../stat/stat';
import { ElTable } from '../../table/table';
import { ElTableCell } from '../../table/table-cell-def';
import { ElTableColumn } from '../../table/table-column';

/** One figure in the row of statistics, with its trend over the period. */
export interface ElDashboardStat {
  label: string;
  value: string;
  /** Change against the previous period, such as "+12.4%". */
  delta: string;
  /** For figures where down is good, such as churn. */
  invertTrend?: boolean;
  /** One value per day or week of the period, for the small chart. */
  trend: readonly number[];
}

export type ElDashboardInvoiceStatus = 'paid' | 'pending' | 'overdue';

export interface ElDashboardInvoice {
  id: string;
  customer: string;
  plan: string;
  amount: string;
  status: ElDashboardInvoiceStatus;
  date: string;
}

const STATS: readonly ElDashboardStat[] = [
  { label: 'Revenue', value: '$48,210', delta: '+12.4%', trend: [31, 33, 32, 36, 35, 39, 41, 40, 44, 48] },
  { label: 'New customers', value: '184', delta: '+6.1%', trend: [14, 18, 15, 17, 21, 19, 16, 22, 20, 22] },
  { label: 'Active subscriptions', value: '2,431', delta: '+2.3%', trend: [2310, 2322, 2340, 2351, 2365, 2380, 2392, 2405, 2418, 2431] },
  { label: 'Churn', value: '1.8%', delta: '-0.4 pt', invertTrend: true, trend: [2.4, 2.3, 2.3, 2.2, 2.1, 2.1, 2.0, 1.9, 1.9, 1.8] },
];

const REVENUE: readonly ElChartDatum[] = [
  { month: 'Jan', new: 9.2, renewals: 21.4 },
  { month: 'Feb', new: 8.1, renewals: 22.0 },
  { month: 'Mar', new: 10.4, renewals: 22.9 },
  { month: 'Apr', new: 11.0, renewals: 23.5 },
  { month: 'May', new: 9.8, renewals: 24.6 },
  { month: 'Jun', new: 12.3, renewals: 25.1 },
  { month: 'Jul', new: 11.6, renewals: 26.0 },
  { month: 'Aug', new: 10.9, renewals: 27.2 },
  { month: 'Sep', new: 13.4, renewals: 27.9 },
  { month: 'Oct', new: 14.1, renewals: 28.8 },
  { month: 'Nov', new: 13.2, renewals: 30.1 },
  { month: 'Dec', new: 15.6, renewals: 32.6 },
];

const INVOICES: readonly ElDashboardInvoice[] = [
  { id: 'INV-2093', customer: 'Northfield Dental', plan: 'Team, yearly', amount: '$2,880.00', status: 'paid', date: 'Dec 22' },
  { id: 'INV-2092', customer: 'Okafor & Lind', plan: 'Business, monthly', amount: '$640.00', status: 'pending', date: 'Dec 21' },
  { id: 'INV-2091', customer: 'Brightwater Studio', plan: 'Team, monthly', amount: '$240.00', status: 'paid', date: 'Dec 20' },
  { id: 'INV-2090', customer: 'Harbor Logistics', plan: 'Business, yearly', amount: '$7,680.00', status: 'overdue', date: 'Dec 14' },
  { id: 'INV-2089', customer: 'Mesa Coffee Roasters', plan: 'Starter, monthly', amount: '$49.00', status: 'paid', date: 'Dec 12' },
];

let nextId = 0;

/**
 * An overview page: four statistics with a trend, revenue by month and the
 * latest invoices. Pass your own figures; the defaults are examples. It is a
 * block: change the copy and the layout in your own copy.
 */
@Component({
  selector: 'el-dashboard-block',
  imports: [ElChart, ElSparkline, ElStat, ElTable, ElTableCell, ElTableColumn],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-dashboard-block-host' },
})
export class ElDashboardBlock {
  protected readonly id = `el-dashboard-block-${nextId++}`;

  readonly heading = input('Overview');
  /** The period the figures cover, shown under the heading. */
  readonly period = input('Last 30 days, compared with the 30 days before');
  readonly stats = input<readonly ElDashboardStat[]>(STATS);
  /** Revenue by month, in thousands, with `new` and `renewals` per row. */
  readonly revenue = input<readonly ElChartDatum[]>(REVENUE);
  readonly revenueSeries = input<readonly ElChartSeries[]>([
    { key: 'renewals', label: 'Renewals' },
    { key: 'new', label: 'New customers' },
  ]);
  readonly invoices = input<readonly ElDashboardInvoice[]>(INVOICES);
  /** Placeholders in every card while the figures load. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly money = (value: number) => `$${value.toFixed(1)}k`;
  private readonly statusLabel: Record<ElDashboardInvoiceStatus, string> = {
    paid: 'Paid',
    pending: 'Pending',
    overdue: 'Overdue',
  };

  protected statusText(invoice: ElDashboardInvoice): string {
    return this.statusLabel[invoice.status];
  }
}
