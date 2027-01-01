import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import {
  ElChart,
  type ElChartDatum,
  type ElChartFormat,
  type ElChartSeries,
  type ElChartType,
} from '../../charts/chart/chart';
import { ElChartToolbar } from '../../charts/core/chart-toolbar';
import { ElSelect, type ElSelectValueModel } from '../../select/select';
import { ElSelectItem } from '../../select/select-item';

/** One choice of the period select, with the rows the chart shows for it. */
export interface ElReportChartPeriod {
  value: string;
  label: string;
  data: readonly ElChartDatum[];
}

/** Sample orders per week for one quarter: 13 weeks, online and in store. */
function quarter(seed: number, base: number): readonly ElChartDatum[] {
  return Array.from({ length: 13 }, (_, i) => ({
    week: `W${i + 1}`,
    online: Math.round(base + i * 9 + Math.sin(i / 2 + seed) * 40),
    store: Math.round(base * 0.6 + Math.cos(i / 3 + seed) * 25),
  }));
}

const PERIODS: readonly ElReportChartPeriod[] = [
  { value: 'q4', label: 'Q4 2026', data: quarter(0, 320) },
  { value: 'q3', label: 'Q3 2026', data: quarter(1.4, 290) },
  { value: 'q2', label: 'Q2 2026', data: quarter(2.1, 260) },
];

let nextId = 0;

/**
 * A report card: a title and a short description, a period select, a
 * toolbar to download the chart as PNG or SVG and copy its data, and a
 * total for the chosen period. The defaults are sample data. It is a block:
 * change the copy and the layout in your own copy.
 */
@Component({
  selector: 'el-report-chart-card-block',
  imports: [ElChart, ElChartToolbar, ElSelect, ElSelectItem],
  templateUrl: './report-chart-card.html',
  styleUrl: './report-chart-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-report-chart-card-block-host' },
})
export class ElReportChartCardBlock {
  protected readonly id = `el-report-chart-card-block-${nextId++}`;

  readonly heading = input('Orders per week');
  readonly description = input('Online and in-store orders, by week of the quarter.');
  /** The choices of the period select, each with its own rows. */
  readonly periods = input<readonly ElReportChartPeriod[]>(PERIODS);
  /** The chosen period, by `value`. Empty shows the first one. Two-way bindable. */
  readonly period = model('');
  readonly series = input<readonly ElChartSeries[]>([
    { key: 'online', label: 'Online' },
    { key: 'store', label: 'In store' },
  ]);
  /** The field of each row that names it on the x axis. */
  readonly xKey = input('week');
  readonly xLabel = input('Week');
  readonly type = input<ElChartType>('bar');
  /** Formats values in the tooltip, table and total. */
  readonly valueFormat = input<ElChartFormat>((value: number) =>
    Math.round(value).toLocaleString('en-US'),
  );
  /** The words after the total, such as "orders". */
  readonly unit = input('orders');

  protected readonly current = computed<ElReportChartPeriod | undefined>(() => {
    const periods = this.periods();
    return periods.find((p) => p.value === this.period()) ?? periods[0];
  });

  protected readonly rows = computed(() => this.current()?.data ?? []);

  /** Sum of every series over the chosen period. */
  protected readonly total = computed(() => {
    const keys = this.series().map((s) => s.key);
    let sum = 0;
    for (const row of this.rows()) {
      for (const key of keys) {
        const value = row[key];
        if (typeof value === 'number' && Number.isFinite(value)) {
          sum += value;
        }
      }
    }
    return sum;
  });

  protected choose(value: ElSelectValueModel): void {
    this.period.set(Array.isArray(value) ? (value[0] ?? '') : value);
  }
}
