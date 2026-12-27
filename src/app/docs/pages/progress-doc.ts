import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElProgress } from '@ng-elemental/ui/progress/progress';
import { ElProgressCircle } from '@ng-elemental/ui/progress/progress-circle';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-progress-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ElButton,
    RouterLink,
    ElProgress,
    ElProgressCircle,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './progress-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class ProgressDocPage {
  protected readonly installTab = signal('cli');

  protected readonly addCode = `npx @ng-elemental/cli add progress`;

  protected readonly manualFilesCode = `ui/progress/progress.ts
ui/progress/progress.html
ui/progress/progress.scss
ui/progress/progress-circle.ts
ui/progress/progress-circle.html
ui/progress/progress-circle.scss
ui/progress/progress-utils.ts`;

  protected readonly importSnippet = `import { ElProgress } from './ui/progress/progress';
import { ElProgressCircle } from './ui/progress/progress-circle';`;

  protected readonly usageSnippet = `<el-progress aria-label="Uploading receipts.zip" [value]="uploaded()" showValue />`;

  protected readonly heroCode = `<span id="import-label">Importing customers.csv · 1,284 of 2,000 rows</span>
<el-progress aria-labelledby="import-label" [value]="1284" [max]="2000" showValue />`;

  protected readonly uploadsCode = `@for (file of uploads; track file.name) {
  <span>{{ file.name }}</span>
  <el-progress size="sm" [attr.aria-label]="'Uploading ' + file.name" [value]="file.percent" showValue />
}`;

  protected readonly stepsCode = `<span id="onboarding-label">Account setup · step 3 of 5</span>
<el-progress aria-labelledby="onboarding-label" [value]="3" [max]="5" />`;

  protected readonly sizesCode = `<el-progress size="sm" aria-label="Small" [value]="35" />
<el-progress size="md" aria-label="Medium" [value]="60" />
<el-progress size="lg" aria-label="Large" [value]="85" />

<el-progress-circle size="sm" aria-label="Small" [value]="35" showValue />
<el-progress-circle size="md" aria-label="Medium" [value]="60" showValue />
<el-progress-circle size="lg" aria-label="Large" [value]="85" showValue />`;

  protected readonly circleCode = `<el-progress-circle size="sm" aria-labelledby="storage-label" [value]="7.2" [max]="10" />
<span id="storage-label">Storage · 7.2 of 10 GB used</span>`;

  protected readonly backupGb = signal(38);
  protected addBackup(): void {
    this.backupGb.update((gb) => (gb >= 100 ? 0 : Math.min(gb + 21, 100)));
  }

  protected readonly liquidCode = `<el-progress-circle
  variant="liquid"
  size="lg"
  aria-labelledby="backup-label"
  [value]="backupGb()"
  showValue
/>
<span id="backup-label">Backup · {{ backupGb() }} of 100 GB</span>`;

  protected readonly indeterminateCode = `<span id="report-label">Building the Q4 revenue report</span>
<el-progress aria-labelledby="report-label" indeterminate />

<el-progress-circle aria-label="Loading invoices" indeterminate />`;

  protected readonly scopedTokensCode = `.storage-panel {
  --el-color-primary: #0f766e;
  --el-color-outline-variant: #cbd5e1;
}`;

  protected readonly uploads = [
    { name: 'receipt-0412.pdf', percent: 100 },
    { name: 'receipt-0413.pdf', percent: 64 },
    { name: 'receipt-0414.pdf', percent: 12 },
  ];

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'number',
      default: '0',
      description: 'How far along. Clamped to 0…max; NaN counts as 0.',
    },
    {
      name: 'max',
      type: 'number',
      default: '100',
      description: 'Value at 100%. Zero or less falls back to 100.',
    },
    {
      name: 'indeterminate',
      type: 'boolean',
      default: 'false',
      description:
        'Animates without a value. Drops aria-valuenow and the percent label.',
    },
    {
      name: 'showValue',
      type: 'boolean',
      default: 'false',
      description:
        'Shows the rounded percent: after the bar, or inside the circle.',
    },
    {
      name: 'variant',
      type: "'ring' | 'liquid'",
      default: "'ring'",
      description:
        'Circle only. liquid fills the circle from the bottom with a slow wave on the surface. With indeterminate the ring is shown.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description:
        'Bar thickness 0.25, 0.375 or 0.5rem; circle diameter 2.5, 3.5 or 4.5rem.',
    },
  ];
}
