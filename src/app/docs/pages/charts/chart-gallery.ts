import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElChart,
  type ElChartDatum,
  type ElChartReference,
  type ElChartSeries,
} from '@ng-elemental/ui/charts/chart/chart';
import {
  ElDonutChart,
  type ElDonutSlice,
} from '@ng-elemental/ui/charts/donut/donut-chart';
import {
  ElRadarChart,
  type ElRadarSeries,
} from '@ng-elemental/ui/charts/radar/radar-chart';
import {
  ElRadialBarChart,
  type ElRadialBar,
} from '@ng-elemental/ui/charts/radial-bar/radial-bar-chart';
import {
  ElScatterChart,
  type ElScatterSeries,
} from '@ng-elemental/ui/charts/scatter/scatter-chart';
import { ElIcon } from '@ng-elemental/ui/icon/icon';

/** One tile of the gallery: a chart set up one way, with the markup to copy. */
export interface ChartVariant {
  readonly id: string;
  readonly title: string;
  /** Docs page of the chart, whose API table lists every input used. */
  readonly api: string;
  readonly code: string;
}

export interface ChartFamily {
  readonly id: string;
  readonly label: string;
  readonly variants: readonly ChartVariant[];
}

const CHART = '/docs/charts/chart';
const DONUT = '/docs/charts/donut';

/** Every family and variant. The markup is what the tile renders, minus the sample data arrays. */
export const CHART_FAMILIES: readonly ChartFamily[] = [
  {
    id: 'area',
    label: 'Area',
    variants: [
      {
        id: 'area-basic',
        title: 'Area',
        api: CHART,
        code: `<el-chart type="area" label="Visitors per month" [data]="visitors"
  [series]="[{ key: 'visitors', label: 'Visitors' }]" xKey="month" />`,
      },
      {
        id: 'area-gradient',
        title: 'Smooth, fading fill',
        api: CHART,
        code: `<el-chart type="area" curve="monotone" fill="gradient" label="Visitors per month"
  [data]="visitors" [series]="[{ key: 'visitors', label: 'Visitors' }]" xKey="month" />`,
      },
      {
        id: 'area-step',
        title: 'Step',
        api: CHART,
        code: `<el-chart type="area" curve="step" label="Paid seats per month" [data]="seats"
  [series]="[{ key: 'seats', label: 'Seats' }]" xKey="month" />`,
      },
      {
        id: 'area-stacked',
        title: 'Stacked',
        api: CHART,
        code: `<el-chart type="area" stacked label="Sign-ups per plan" [data]="signups"
  [series]="plans" xKey="month" />`,
      },
    ],
  },
  {
    id: 'bar',
    label: 'Bar',
    variants: [
      {
        id: 'bar-grouped',
        title: 'Side by side',
        api: CHART,
        code: `<el-chart label="Sign-ups per plan" [data]="signups" [series]="plans" xKey="month" />`,
      },
      {
        id: 'bar-stacked',
        title: 'Stacked',
        api: CHART,
        code: `<el-chart stacked label="Sign-ups per plan" [data]="signups" [series]="plans" xKey="month" />`,
      },
      {
        id: 'bar-horizontal',
        title: 'Horizontal, labelled',
        api: CHART,
        code: `<el-chart orientation="horizontal" valueLabels="outside" label="Orders per region"
  [data]="regions" [series]="[{ key: 'orders', label: 'Orders' }]" xKey="region" />`,
      },
      {
        id: 'bar-negative',
        title: 'Below zero',
        api: CHART,
        code: `<el-chart [barRadius]="4" label="Net cash flow per month" [data]="cashFlow"
  [series]="[{ key: 'net', label: 'Net' }]" xKey="month" />`,
      },
    ],
  },
  {
    id: 'line',
    label: 'Line',
    variants: [
      {
        id: 'line-two',
        title: 'Two lines',
        api: CHART,
        code: `<el-chart type="line" label="Sign-ups per plan" [data]="signups" [series]="plans" xKey="month" />`,
      },
      {
        id: 'line-dots',
        title: 'Smooth, with dots',
        api: CHART,
        code: `<el-chart type="line" curve="monotone" dots="all" label="Visitors per month"
  [data]="visitors" [series]="[{ key: 'visitors', label: 'Visitors' }]" xKey="month" />`,
      },
      {
        id: 'line-labels',
        title: 'Point labels',
        api: CHART,
        code: `<el-chart type="line" pointLabels dots="all" label="Paid seats per month" [data]="seats"
  [series]="[{ key: 'seats', label: 'Seats' }]" xKey="month" />`,
      },
      {
        id: 'line-target',
        title: 'With a target line',
        api: CHART,
        code: `<el-chart type="line" label="Visitors per month" [data]="visitors"
  [series]="[{ key: 'visitors', label: 'Visitors' }]" xKey="month"
  [references]="[{ kind: 'line', value: 4000, label: 'Target', color: 'warning' }]" />`,
      },
    ],
  },
  {
    id: 'pie',
    label: 'Pie',
    variants: [
      {
        id: 'pie-donut',
        title: 'Donut',
        api: DONUT,
        code: `<el-donut-chart label="Payments by method" totalLabel="payments" [data]="payments" />`,
      },
      {
        id: 'pie-outside',
        title: 'Pie, labels outside',
        api: DONUT,
        code: `<el-donut-chart [hole]="0" labels="outside" [legend]="false" label="Payments by method"
  [data]="payments" />`,
      },
      {
        id: 'pie-thin',
        title: 'Thin ring',
        api: DONUT,
        code: `<el-donut-chart [thickness]="0.14" label="Payments by method" totalLabel="payments"
  [data]="payments" />`,
      },
      {
        id: 'pie-other',
        title: 'Small slices as Other',
        api: DONUT,
        code: `<el-donut-chart [groupBelow]="0.05" label="Visitors by browser" totalLabel="visitors"
  [data]="browsers" />`,
      },
    ],
  },
  {
    id: 'radial',
    label: 'Radial',
    variants: [
      {
        id: 'radial-targets',
        title: 'Targets',
        api: '/docs/charts/radial-bar',
        code: `<el-radial-bar-chart label="Quarter targets" centreLabel="of goal" [data]="targets" />`,
      },
      {
        id: 'radial-one',
        title: 'One value, own centre',
        api: '/docs/charts/radial-bar',
        code: `<el-radial-bar-chart label="Seats used" centre="38" centreLabel="of 40" [max]="40" [legend]="false"
  [data]="[{ label: 'Seats used', value: 38 }]" />`,
      },
    ],
  },
  {
    id: 'radar',
    label: 'Radar',
    variants: [
      {
        id: 'radar-two',
        title: 'Two teams',
        api: '/docs/charts/radar',
        code: `<el-radar-chart label="Skills per team" [axes]="skillAxes" [series]="teams" [max]="5" />`,
      },
      {
        id: 'radar-outline',
        title: 'Outline only',
        api: '/docs/charts/radar',
        code: `<el-radar-chart [fill]="false" label="Skills per team" [axes]="skillAxes" [series]="teams"
  [max]="5" />`,
      },
    ],
  },
  {
    id: 'scatter',
    label: 'Scatter',
    variants: [
      {
        id: 'scatter-points',
        title: 'Points in two groups',
        api: '/docs/charts/scatter',
        code: `<el-scatter-chart label="Response time against load" xLabel="Requests/s"
  yLabel="Response time (ms)" [series]="latency" />`,
      },
      {
        id: 'scatter-bubbles',
        title: 'Bubbles',
        api: '/docs/charts/scatter',
        code: `<el-scatter-chart label="Price, rating and sales per product" xLabel="Price (€)"
  yLabel="Rating" sizeLabel="Units sold" [series]="products" />`,
      },
    ],
  },
  {
    id: 'tooltips',
    label: 'Tooltips',
    variants: [
      {
        id: 'tooltip-dot',
        title: 'Dot',
        api: CHART,
        code: `<el-chart tooltipIndicator="dot" label="Sign-ups per plan" [data]="signups" [series]="plans"
  xKey="month" />`,
      },
      {
        id: 'tooltip-line',
        title: 'Line',
        api: CHART,
        code: `<el-chart type="line" tooltipIndicator="line" label="Sign-ups per plan" [data]="signups"
  [series]="plans" xKey="month" />`,
      },
      {
        id: 'tooltip-dashed',
        title: 'Dashed, no heading',
        api: CHART,
        code: `<el-chart type="area" tooltipIndicator="dashed" tooltipHideLabel label="Sign-ups per plan"
  [data]="signups" [series]="plans" xKey="month" />`,
      },
      {
        id: 'tooltip-plain',
        title: 'No indicator',
        api: CHART,
        code: `<el-chart tooltipHideIndicator label="Sign-ups per plan" [data]="signups" [series]="plans"
  xKey="month" />`,
      },
    ],
  },
];

/**
 * The chart gallery on /docs/charts: pick a family, then copy any variant.
 * Tiles off screen skip rendering (`content-visibility: auto`).
 */
@Component({
  selector: 'app-chart-gallery',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElIcon,
    ElChart,
    ElDonutChart,
    ElRadarChart,
    ElRadialBarChart,
    ElScatterChart,
  ],
  templateUrl: './chart-gallery.html',
  styleUrl: './chart-gallery.scss',
})
export class ChartGallery {
  protected readonly families = CHART_FAMILIES;
  protected readonly familyId = signal(CHART_FAMILIES[0].id);
  protected readonly family = computed(
    () =>
      this.families.find((f) => f.id === this.familyId()) ?? this.families[0],
  );
  /** Id of the variant whose code was just copied, for the button's label. */
  protected readonly copied = signal<string | null>(null);
  protected readonly status = signal('');
  private copiedTimer: ReturnType<typeof setTimeout> | undefined;

  protected async copy(variant: ChartVariant): Promise<void> {
    try {
      await navigator.clipboard.writeText(variant.code);
      this.status.set(`Copied the code for ${variant.title}.`);
    } catch {
      this.status.set(
        'Copying is blocked in this browser. Open the chart page to see the code.',
      );
      return;
    }
    this.copied.set(variant.id);
    clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => this.copied.set(null), 2000);
  }

  // Sample data for the tiles: one fictional shop, 2026.
  protected readonly visitors: ElChartDatum[] = [
    { month: 'Jan', visitors: 2100 },
    { month: 'Feb', visitors: 2600 },
    { month: 'Mar', visitors: 2400 },
    { month: 'Apr', visitors: 3200 },
    { month: 'May', visitors: 3000 },
    { month: 'Jun', visitors: 3900 },
  ];
  protected readonly visitorSeries: ElChartSeries[] = [
    { key: 'visitors', label: 'Visitors' },
  ];

  protected readonly seats: ElChartDatum[] = [
    { month: 'Jan', seats: 40 },
    { month: 'Feb', seats: 40 },
    { month: 'Mar', seats: 52 },
    { month: 'Apr', seats: 52 },
    { month: 'May', seats: 60 },
    { month: 'Jun', seats: 68 },
  ];
  protected readonly seatSeries: ElChartSeries[] = [
    { key: 'seats', label: 'Seats' },
  ];

  protected readonly signups: ElChartDatum[] = [
    { month: 'Jan', free: 120, pro: 40 },
    { month: 'Feb', free: 150, pro: 52 },
    { month: 'Mar', free: 140, pro: 61 },
    { month: 'Apr', free: 180, pro: 70 },
    { month: 'May', free: 170, pro: 84 },
    { month: 'Jun', free: 210, pro: 95 },
  ];
  protected readonly plans: ElChartSeries[] = [
    { key: 'free', label: 'Free' },
    { key: 'pro', label: 'Pro' },
  ];

  protected readonly regions: ElChartDatum[] = [
    { region: 'Germany', orders: 1240 },
    { region: 'France', orders: 860 },
    { region: 'Spain', orders: 610 },
    { region: 'Italy', orders: 420 },
  ];
  protected readonly orderSeries: ElChartSeries[] = [
    { key: 'orders', label: 'Orders' },
  ];

  protected readonly cashFlow: ElChartDatum[] = [
    { month: 'Jan', net: 1800 },
    { month: 'Feb', net: -600 },
    { month: 'Mar', net: 900 },
    { month: 'Apr', net: -1200 },
    { month: 'May', net: 400 },
    { month: 'Jun', net: 2100 },
  ];
  protected readonly netSeries: ElChartSeries[] = [
    { key: 'net', label: 'Net' },
  ];

  protected readonly target: ElChartReference[] = [
    { kind: 'line', value: 4000, label: 'Target', color: 'warning' },
  ];

  protected readonly payments: ElDonutSlice[] = [
    { label: 'Card', value: 1240 },
    { label: 'Transfer', value: 460 },
    { label: 'PayPal', value: 210 },
    { label: 'Invoice', value: 90 },
  ];

  protected readonly browsers: ElDonutSlice[] = [
    { label: 'Chrome', value: 6200 },
    { label: 'Safari', value: 2400 },
    { label: 'Firefox', value: 900 },
    { label: 'Edge', value: 300 },
    { label: 'Opera', value: 120 },
    { label: 'Vivaldi', value: 80 },
  ];

  protected readonly targets: ElRadialBar[] = [
    { label: 'Revenue', value: 82 },
    { label: 'New accounts', value: 64 },
    { label: 'Renewals', value: 41 },
  ];
  protected readonly seatsUsed: ElRadialBar[] = [
    { label: 'Seats used', value: 38 },
  ];

  protected readonly skillAxes = [
    'Frontend',
    'Backend',
    'Design',
    'Testing',
    'Ops',
  ];
  protected readonly teams: ElRadarSeries[] = [
    { label: 'Team North', values: [5, 3, 4, 3, 2] },
    { label: 'Team South', values: [3, 5, 2, 4, 4] },
  ];

  protected readonly latency: ElScatterSeries[] = [
    {
      label: 'EU servers',
      points: [
        { x: 120, y: 82 },
        { x: 240, y: 95 },
        { x: 360, y: 118 },
        { x: 480, y: 160 },
        { x: 600, y: 210 },
      ],
    },
    {
      label: 'US servers',
      points: [
        { x: 150, y: 70 },
        { x: 300, y: 84 },
        { x: 420, y: 102 },
        { x: 540, y: 131 },
        { x: 660, y: 175 },
      ],
    },
  ];

  protected readonly products: ElScatterSeries[] = [
    {
      label: 'Lamps',
      points: [
        { x: 39, y: 4.1, size: 820, label: 'Fold' },
        { x: 79, y: 4.6, size: 410, label: 'Arc' },
        { x: 129, y: 4.3, size: 150, label: 'Tall' },
      ],
    },
    {
      label: 'Chairs',
      points: [
        { x: 89, y: 3.8, size: 600, label: 'Stack' },
        { x: 189, y: 4.5, size: 260, label: 'Desk' },
        { x: 349, y: 4.8, size: 90, label: 'Lounge' },
      ],
    },
  ];
}
