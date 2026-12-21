import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElTab, ElTabContent, ElTabLabel, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-tabs-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElIcon,
    ElTabs,
    ElTab,
    ElTabContent,
    ElTabLabel,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './tabs-doc.html',
  styleUrl: './page.scss',
})
export class TabsDocPage {
  protected readonly installTab = signal('cli');

  protected readonly selected = signal('overview');
  protected readonly iconDemo = signal('profile');
  protected readonly disabledTabDemo = signal('overview');
  protected readonly overflowDemo = signal('overview');

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon
npx @ng-elemental/cli add tabs`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/motion/          (the motion base, for the sliding indicator)
ui/tabs/tabs.ts
ui/tabs/tabs.html
ui/tabs/tabs.scss
ui/tabs/tab.ts
ui/tabs/tab.html
ui/tabs/tab.scss
ui/tabs/tab-content.ts
ui/tabs/tab-label.ts`;

  protected readonly importSnippet = `import {
  ElTabs,
  ElTab,
  ElTabContent,
} from './ui/tabs/tabs'`;

  protected readonly usageSnippet = `<el-tabs [(value)]="selected" ariaLabel="Account">
  <el-tab value="overview" label="Overview">
    <ng-template elTabContent>
      <p>Any HTML goes here.</p>
    </ng-template>
  </el-tab>
  <el-tab value="billing" label="Billing">
    <ng-template elTabContent>
      <p>Billing details.</p>
    </ng-template>
  </el-tab>
</el-tabs>`;

  protected readonly heroCode = `<div class="docs-tabs-demo">
  <el-tabs
    [value]="selected()"
    (valueChange)="selected.set($event)"
    ariaLabel="Account"
  >
    <el-tab value="overview" label="Overview">
      <ng-template elTabContent>
        <p>Project overview, status, and recent activity.</p>
      </ng-template>
    </el-tab>
    <el-tab value="billing" label="Billing">
      <ng-template elTabContent>
        <p>Invoices, payment methods, and billing contacts.</p>
      </ng-template>
    </el-tab>
    <el-tab value="team" label="Team">
      <ng-template elTabContent>
        <p>Members, roles, and pending invitations.</p>
      </ng-template>
    </el-tab>
  </el-tabs>
</div>`;

  protected readonly usageCode = `<el-tabs [(value)]="selected" ariaLabel="Account">
  <el-tab value="overview" label="Overview">
    <ng-template elTabContent>
      <p>Any HTML, components, or forms.</p>
    </ng-template>
  </el-tab>
  <el-tab value="billing" label="Billing">
    <ng-template elTabContent>
      <p>Billing details.</p>
    </ng-template>
  </el-tab>
</el-tabs>`;

  protected readonly labelTemplateCode = `<el-tabs [(value)]="selected" ariaLabel="Settings">
  <el-tab value="profile">
    <ng-template elTabLabel>
      <el-icon name="user" size="sm" />
      Profile
    </ng-template>
    <ng-template elTabContent>
      <p>Profile settings.</p>
    </ng-template>
  </el-tab>
</el-tabs>`;

  protected readonly overflowCode = `<div style="max-width: 16rem">
  <el-tabs [(value)]="selected" ariaLabel="Many sections">
    <!-- many el-tab children -->
  </el-tabs>
</div>`;

  protected readonly scopedTokensCode = `.settings-panel {
  --el-color-primary: #059669;
  --el-color-on-primary: #ffffff;
}`;

  protected readonly tabsProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description:
        'Active tab value. Supports two-way binding. Falls back to the first enabled tab when empty or invalid.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables every tab.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: 'undefined',
      description: 'Accessible name for the tablist when no visible label exists.',
    },
    {
      name: 'indicator',
      type: "'slide' | 'instant'",
      default: "'slide'",
      description:
        'slide moves the underline to the new tab. instant jumps, as it does under reduced motion.',
    },
  ];

  protected readonly tabProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: '(required)',
      description: 'Unique value for this tab.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description:
        'Tab header text. Falls back to value when omitted. Ignored when elTabLabel is provided.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables this tab only.',
    },
  ];
}
