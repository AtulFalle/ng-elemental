import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-slide-toggle-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElIcon,
    ElSlideToggle,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './slide-toggle-doc.html',
  styleUrl: './page.scss',
})
export class SlideToggleDocPage {
  protected readonly installTab = signal('cli');

  protected readonly autoReceipts = signal(true);
  protected readonly lateFees = signal(false);
  protected readonly portalAccess = signal(true);
  protected readonly weeklySummary = signal(true);
  protected readonly failedPayments = signal(false);

  protected readonly heroCode = `<el-slide-toggle [(checked)]="autoReceipts" inputId="auto-receipts">
  Email a receipt when a payment arrives
</el-slide-toggle>`;

  protected readonly addCode = `npx @ng-elemental/cli add slide-toggle`;

  protected readonly manualFilesCode = `ui/slide-toggle/slide-toggle.ts
ui/slide-toggle/slide-toggle.html
ui/slide-toggle/slide-toggle.scss`;

  protected readonly importSnippet = `import { ElSlideToggle } from './ui/slide-toggle/slide-toggle';`;

  protected readonly usageSnippet = `<el-slide-toggle [(checked)]="autoReceipts" (checkedChange)="saveSetting($event)">
  Email a receipt when a payment arrives
</el-slide-toggle>`;

  protected readonly sizeCode = `<el-slide-toggle size="sm" [checked]="true" inputId="size-sm">Small</el-slide-toggle>
<el-slide-toggle size="md" [checked]="true" inputId="size-md">Medium</el-slide-toggle>
<el-slide-toggle size="lg" [checked]="true" inputId="size-lg">Large</el-slide-toggle>`;

  protected readonly iconsCode = `<el-slide-toggle [(checked)]="lateFees" inputId="late-fees">
  <el-icon elSlideToggleTrackOnIcon name="check" size="sm" />
  <el-icon elSlideToggleTrackOffIcon name="xmark" size="sm" />
  Add a late fee after 30 days
</el-slide-toggle>
<el-slide-toggle [(checked)]="portalAccess" inputId="portal-access">
  <el-icon elSlideToggleThumbOnIcon name="check" size="sm" />
  <el-icon elSlideToggleThumbOffIcon name="xmark" size="sm" />
  Let customers download past invoices
</el-slide-toggle>`;

  protected readonly settingsCode = `<div class="notification-settings">
  <el-slide-toggle labelPosition="left" [(checked)]="weeklySummary" inputId="weekly-summary">
    Weekly revenue summary
  </el-slide-toggle>
  <el-slide-toggle labelPosition="left" [(checked)]="failedPayments" inputId="failed-payments">
    Failed payment alerts
  </el-slide-toggle>
  <el-slide-toggle labelPosition="left" [checked]="true" [disabled]="true" inputId="security-alerts">
    Security alerts (always on)
  </el-slide-toggle>
</div>

/* styles */
.notification-settings {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 24rem;
}

.notification-settings .el-slide-toggle {
  display: flex;
  justify-content: space-between;
}`;

  protected readonly scopedTokensCode = `.billing-settings {
  --el-color-primary: #059669;
  --el-color-on-primary: #ffffff;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'checked',
      type: 'boolean',
      default: 'false',
      description: 'Whether the switch is on. Bind with [(checked)].',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Scales the track, thumb, icons and label.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Sets native disabled. The switch keeps its on/off state.',
    },
    {
      name: 'error',
      type: 'boolean',
      default: 'false',
      description: 'Error colour on the track and aria-invalid="true".',
    },
    {
      name: 'labelPosition',
      type: "'left' | 'right'",
      default: "'right'",
      description: 'Which side of the track the label sits on.',
    },
    {
      name: 'inputId',
      type: 'string',
      default: "''",
      description: 'id of the native input, for an external <label for> or tests.',
    },
    {
      name: 'name',
      type: 'string',
      default: "''",
      description: 'name submitted with a native <form>.',
    },
    {
      name: 'value',
      type: 'string',
      default: "''",
      description: 'value submitted with a native <form> when on.',
    },
  ];
}
