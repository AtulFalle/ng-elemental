import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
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
    ElBadge,
    ElIcon,
    ElTab,
    ElTabContent,
    ElTabLabel,
    ElTabs,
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

  protected readonly tab = signal('invoices');
  protected readonly box = signal('open');
  protected readonly month = signal('January');
  protected readonly months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
  ];

  protected readonly addCode = `npx @ng-elemental/cli add tabs`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon motion`;

  protected readonly manualFilesCode = `ui/tabs/tabs.ts
ui/tabs/tabs.html
ui/tabs/tabs.scss
ui/tabs/tab.ts
ui/tabs/tab.html
ui/tabs/tab.scss
ui/tabs/tab-content.ts
ui/tabs/tab-label.ts`;

  protected readonly importSnippet = `import { ElTab, ElTabContent, ElTabs } from './ui/tabs/tabs';`;

  protected readonly usageSnippet = `<el-tabs [(value)]="tab" ariaLabel="Customer">
  <el-tab value="invoices" label="Invoices">
    <ng-template elTabContent>…</ng-template>
  </el-tab>
  <el-tab value="contacts" label="Contacts">
    <ng-template elTabContent>…</ng-template>
  </el-tab>
</el-tabs>`;

  protected readonly heroCode = `<el-tabs [(value)]="tab" ariaLabel="Customer">
  <el-tab value="invoices" label="Invoices">
    <ng-template elTabContent>3 open invoices, €5,500.00 in total.</ng-template>
  </el-tab>
  <el-tab value="contacts" label="Contacts">
    <ng-template elTabContent>Marta Lindqvist gets the invoices.</ng-template>
  </el-tab>
  <el-tab value="notes" label="Notes">
    <ng-template elTabContent>Prefers bank transfer.</ng-template>
  </el-tab>
</el-tabs>`;

  protected readonly labelCode = `<el-tabs [(value)]="box" ariaLabel="Tickets">
  <el-tab value="open">
    <ng-template elTabLabel>
      <el-icon name="inbox" size="sm" /> Open <el-badge content="12" color="neutral" />
    </ng-template>
    <ng-template elTabContent>…</ng-template>
  </el-tab>
  <el-tab value="done">
    <ng-template elTabLabel><el-icon name="check" size="sm" /> Solved</ng-template>
    <ng-template elTabContent>…</ng-template>
  </el-tab>
  <el-tab value="spam" label="Spam" disabled />
</el-tabs>`;

  protected readonly overflowCode = `<el-tabs [(value)]="month" ariaLabel="Month">
  @for (name of months; track name) {
    <el-tab [value]="name" [label]="name">
      <ng-template elTabContent>Report for {{ name }} 2026</ng-template>
    </el-tab>
  }
</el-tabs>`;

  protected readonly scopedTokensCode = `.customer-page {
  --el-color-primary: var(--el-color-info);
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description: 'The open tab. Bind [(value)].',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the row of tabs.',
    },
    {
      name: 'indicator',
      type: "'slide' | 'instant'",
      default: "'slide'",
      description: 'Whether the line slides to the open tab or jumps.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off every tab.',
    },
  ];

  protected readonly tabProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: 'required',
      description: 'Identifies the tab in value of the tabs.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Text of the tab. Falls back to value.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off this tab.',
    },
  ];
}
