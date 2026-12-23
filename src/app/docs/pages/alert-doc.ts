import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAlert } from '@ng-elemental/ui/alert/alert';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-alert-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAlert,
    ElButton,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './alert-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
})
export class AlertDocPage {
  protected readonly installTab = signal('cli');
  protected readonly showNotice = signal(true);

  protected readonly addCode = `npx @ng-elemental/cli add alert`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon button`;

  protected readonly manualFilesCode = `ui/alert/alert.ts
ui/alert/alert.html
ui/alert/alert.scss`;

  protected readonly importSnippet = `import { ElAlert } from './ui/alert/alert';`;

  protected readonly usageSnippet = `<el-alert color="success" title="Invoice INV-2041 sent">
  A copy went to billing@northpeak.io.
</el-alert>`;

  protected readonly heroCode = `<el-alert color="success" title="Invoice INV-2041 sent">
  A copy went to billing@northpeak.io. You'll see it under Sent once they open it.
</el-alert>`;

  protected readonly colorsCode = `<el-alert color="success">Payment of €1,240.00 received for INV-2038.</el-alert>
<el-alert color="error">The card ending 4242 was declined. Update it to retry the charge.</el-alert>
<el-alert color="warning">Your trial ends in 3 days. Exports stop working after that.</el-alert>
<el-alert color="info">Billing is read-only on Sunday 02:00–03:00 UTC for maintenance.</el-alert>
<el-alert color="neutral">Draft saved at 14:32.</el-alert>`;

  protected readonly titleCode = `<el-alert color="error" title="2 rows were not imported">
  Rows 14 and 37 have no customer email. Fix them in the CSV and upload it again.
</el-alert>`;

  protected readonly dismissCode = `@if (showNotice()) {
  <el-alert
    color="info"
    title="Tax rates changed on 1 January"
    dismissible
    (dismissed)="showNotice.set(false)"
  >
    New invoices use the 2027 VAT table. Drafts keep the rate they were created with.
  </el-alert>
} @else {
  <el-button variant="secondary" size="sm" (click)="showNotice.set(true)">
    Show the notice again
  </el-button>
}`;

  protected readonly iconCode = `<el-alert color="warning" icon="credit-card" title="Card expires in March">
  Add a new card before 1 March to keep the Pro plan.
</el-alert>
<el-alert color="neutral" icon="">
  Prices exclude VAT.
</el-alert>`;

  protected readonly actionCode = `<el-alert color="error" title="Payout paused">
  <p>Your bank rejected the last transfer. We'll retry once the account details are confirmed.</p>
  <el-button size="sm" variant="secondary">Check bank details</el-button>
</el-alert>`;

  protected readonly scopedTokensCode = `.billing-settings {
  --el-color-warning-container: #fff1c2;
  --el-color-on-warning-container: #3d2e00;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'color',
      type: "'neutral' | 'success' | 'error' | 'warning' | 'info'",
      default: "'info'",
      description:
        'Tone, default icon and live-region role. error and warning get role="alert"; the others get role="status".',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Bold first line above the message. Left out when empty.',
    },
    {
      name: 'icon',
      type: 'string | undefined',
      default: 'undefined',
      description:
        "Icon object or name. Undefined uses the tone's icon, an empty string hides it.",
    },
    {
      name: 'dismissible',
      type: 'boolean',
      default: 'false',
      description:
        'Adds a close button. It emits dismissed; the alert stays until you remove it.',
    },
  ];
}
