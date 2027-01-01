import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import { ElChart, type ElChartDatum, type ElChartSeries } from '../../charts/chart/chart';
import { ElSparkline } from '../../charts/sparkline/sparkline';
import { ElSegmentedButton } from '../../segmented-button/segmented-button';
import { ElSegmentedButtonItem } from '../../segmented-button/segmented-button-item';
import { ElStat } from '../../stat/stat';

/** One figure in the top row, with its trend for the small chart. */
export interface ElAnalyticsOverviewStat {
  label: string;
  value: string;
  /** Change against the previous period, such as "+11%". */
  delta: string;
  /** For figures where down is good, such as bounce rate. */
  invertTrend?: boolean;
  trend: readonly number[];
}

/** A choice of the time range control: how many of the latest rows the chart shows. */
export interface ElAnalyticsOverviewRange {
  value: string;
  label: string;
  /** The number of latest rows of `traffic` to show. */
  days: number;
}

const STATS: readonly ElAnalyticsOverviewStat[] = [
  { label: 'Visitors', value: '48,920', delta: '+11%', trend: [31, 34, 33, 36, 38, 37, 41, 43, 42, 46] },
  { label: 'Sign-ups', value: '1,284', delta: '+6%', trend: [102, 110, 98, 115, 121, 118, 126, 131, 128, 135] },
  { label: 'Conversion', value: '2.6%', delta: '-0.1 pt', trend: [2.8, 2.7, 2.7, 2.8, 2.6, 2.7, 2.6, 2.5, 2.6, 2.6] },
  { label: 'Bounce rate', value: '38%', delta: '-3 pt', invertTrend: true, trend: [42, 41, 41, 40, 40, 39, 39, 38, 38, 38] },
];

/** 90 days of sample traffic, from 30 September to 28 December 2026. */
const TRAFFIC: readonly ElChartDatum[] = Array.from({ length: 90 }, (_, i) => {
  const weekend = [0, 6].includes(new Date(2026, 8, 30 + i).getDay());
  const base = 640 + i * 6 + Math.round(Math.sin(i / 4) * 80);
  return {
    day: new Date(2026, 8, 30 + i),
    desktop: Math.round(base * (weekend ? 0.78 : 1)),
    mobile: Math.round(base * (weekend ? 0.7 : 0.6) + Math.cos(i / 3) * 30),
  };
});

const SOURCES: readonly ElChartDatum[] = [
  { source: 'Search', visitors: 18240 },
  { source: 'Direct', visitors: 12610 },
  { source: 'Referral', visitors: 8390 },
  { source: 'Social', visitors: 6020 },
  { source: 'Email', visitors: 3660 },
];

const RANGES: readonly ElAnalyticsOverviewRange[] = [
  { value: '7d', label: '7 days', days: 7 },
  { value: '30d', label: '30 days', days: 30 },
  { value: '90d', label: '90 days', days: 90 },
];

let nextId = 0;

/**
 * An analytics overview: four figures with a sparkline, daily visitors as an
 * area chart with a time range control, and a breakdown by source as bars.
 * The defaults are sample data. It is a block: change the copy and the
 * layout in your own copy.
 */
@Component({
  selector: 'el-analytics-overview-block',
  imports: [ElChart, ElSegmentedButton, ElSegmentedButtonItem, ElSparkline, ElStat],
  templateUrl: './analytics-overview.html',
  styleUrl: './analytics-overview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-analytics-overview-block-host' },
})
export class ElAnalyticsOverviewBlock {
  protected readonly id = `el-analytics-overview-block-${nextId++}`;

  readonly heading = input('Analytics');
  /** What the figures cover, shown under the heading. */
  readonly period = input('Last 30 days, compared with the 30 days before');
  readonly stats = input<readonly ElAnalyticsOverviewStat[]>(STATS);
  /** One row per day, oldest first, with `day` (a Date) and one number per series. */
  readonly traffic = input<readonly ElChartDatum[]>(TRAFFIC);
  readonly trafficSeries = input<readonly ElChartSeries[]>([
    { key: 'desktop', label: 'Desktop' },
    { key: 'mobile', label: 'Mobile' },
  ]);
  /** The choices of the time range control. */
  readonly ranges = input<readonly ElAnalyticsOverviewRange[]>(RANGES);
  /** The chosen range, by `value`. Two-way bindable. */
  readonly range = model('90d');
  /** One row per source, with `source` and `visitors`. */
  readonly sources = input<readonly ElChartDatum[]>(SOURCES);
  protected readonly sourceSeries: readonly ElChartSeries[] = [{ key: 'visitors', label: 'Visitors' }];

  /** Placeholders in the figures while the data loads. */
  readonly loading = input(false, { transform: booleanAttribute });

  /** The latest rows for the chosen range; every row when the range is unknown. */
  protected readonly visibleTraffic = computed(() => {
    const rows = this.traffic();
    const days = this.ranges().find((r) => r.value === this.range())?.days ?? rows.length;
    return rows.slice(Math.max(0, rows.length - days));
  });

  protected readonly rangeLabel = computed(
    () => this.ranges().find((r) => r.value === this.range())?.label ?? '',
  );

  protected readonly count = (value: number) => Math.round(value).toLocaleString('en-US');
}
