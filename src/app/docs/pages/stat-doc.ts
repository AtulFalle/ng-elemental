import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElStat } from '@ng-elemental/ui/stat/stat';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-stat-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElStat,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './stat-doc.html',
  styleUrl: './page.scss',
})
export class StatDocPage {
  protected readonly installTab = signal('cli');
  protected readonly loading = signal(true);

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon stat`;

  protected readonly manualFilesCode = `ui/stat/stat.ts
ui/stat/stat.html
ui/stat/stat.scss`;

  protected readonly importSnippet = `import { ElStat } from './ui/stat/stat';`;

  protected readonly usageSnippet = `<el-stat label="Monthly revenue" [value]="revenue()" delta="+12.4%" />`;

  protected readonly heroCode = `<el-stat
  label="Monthly revenue"
  value="$48,210"
  delta="+12.4%"
  deltaLabel="vs November"
/>`;

  protected readonly trendCode = `<el-stat label="Active users" value="3,904" delta="-4.1%" deltaLabel="vs last week" />
<el-stat label="Open incidents" value="2" delta="0" deltaLabel="vs yesterday" />
<el-stat label="Deploys" value="27" delta="5" trend="up" deltaLabel="this week" />`;

  protected readonly invertCode = `<el-stat
  label="p95 latency"
  value="182 ms"
  delta="-38 ms"
  deltaLabel="since the cache change"
  invertTrend
/>`;

  protected readonly rowCode = `<div class="kpis">
  <el-stat appearance="outlined" label="Revenue" value="$48,210" delta="+12.4%" deltaLabel="vs Nov" />
  <el-stat appearance="outlined" label="Refunds" value="$1,930" delta="+2.1%" deltaLabel="vs Nov" invertTrend />
  <el-stat appearance="outlined" label="Churn" value="1.8%" delta="-0.3 pp" deltaLabel="vs Nov" invertTrend />
  <el-stat appearance="outlined" label="NPS" value="47" delta="0" deltaLabel="vs Nov" />
</div>

/* .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 1rem; } */`;

  protected readonly slotsCode = `<el-stat label="Signups" value="642" delta="+18%" deltaLabel="last 7 days" appearance="outlined">
  <el-button elStatAction variant="icon" size="sm" iconStart="ellipsis" ariaLabel="Signups options" />
  <svg elStatChart viewBox="0 0 100 24" height="32" preserveAspectRatio="none"
       role="img" aria-label="Daily signups, rising from 61 to 112">
    <polyline fill="none" stroke="currentColor" stroke-width="2"
              vector-effect="non-scaling-stroke"
              points="0,20 16,18 33,19 50,14 66,12 83,8 100,4" />
  </svg>
</el-stat>`;

  protected readonly loadingCode = `<el-stat label="Monthly revenue" [loading]="loading()" [value]="revenue()" appearance="outlined" />`;

  protected readonly sizesCode = `<el-stat size="sm" label="Orders" value="318" delta="+6" />
<el-stat size="md" label="Orders" value="318" delta="+6" />
<el-stat size="lg" label="Orders" value="318" delta="+6" />`;

  protected readonly scopedTokensCode = `.billing-dashboard {
  --el-color-success-container: #d1fae5; /* good change */
  --el-color-on-success-container: #065f46;
  --el-color-error-container: #fee2e2; /* bad change */
  --el-color-on-error-container: #991b1b;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description: 'What is measured. Also the accessible name of the group.',
    },
    {
      name: 'value',
      type: 'string | number',
      default: "''",
      description:
        'Shown as given. Format numbers and currency before passing them in.',
    },
    {
      name: 'delta',
      type: 'string',
      default: "''",
      description: 'Formatted change such as "+12.4%". Hidden when empty.',
    },
    {
      name: 'trend',
      type: "'' | 'up' | 'down' | 'neutral'",
      default: "''",
      description:
        'Direction of the change. Empty reads it from the sign of delta: leading minus is down, zero is neutral, anything else is up.',
    },
    {
      name: 'deltaLabel',
      type: 'string',
      default: "''",
      description: 'Comparison period, e.g. "vs November".',
    },
    {
      name: 'invertTrend',
      type: 'boolean',
      default: 'false',
      description:
        'For lower-is-better metrics: a decrease is shown in the success colour and an increase in the error colour.',
    },
    {
      name: 'appearance',
      type: "'plain' | 'outlined'",
      default: "'plain'",
      description: 'Outlined adds a border, radius, and padding.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Value, label, and delta font sizes.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description:
        'Placeholders instead of value and delta; sets aria-busy on the group.',
    },
  ];
}
