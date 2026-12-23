import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import {
  ElNav,
  ElNavHeading,
  ElNavItem,
  ElNavLabelSlot,
} from '@ng-elemental/ui/navigation/navigation';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-navigation-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElBadge,
    ElNav,
    ElNavHeading,
    ElNavItem,
    ElNavLabelSlot,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './navigation-doc.html',
  styleUrl: './page.scss',
  styles: `
    .nav-box {
      width: 15rem;
      max-width: 100%;
    }
  `,
})
export class NavigationDocPage {
  protected readonly installTab = signal('cli');

  protected readonly page = signal('invoices');
  protected readonly setting = signal('members');
  protected readonly groups = signal<string[]>([]);
  protected readonly box = signal('inbox');

  protected readonly addCode = `npx @ng-elemental/cli add navigation`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon motion`;

  protected readonly manualFilesCode = `ui/navigation/navigation.ts
ui/navigation/navigation.html
ui/navigation/navigation.scss
ui/navigation/navigation-item.ts
ui/navigation/navigation-item.html
ui/navigation/navigation-item.scss
ui/navigation/navigation-item-body.ts
ui/navigation/navigation-item-body.html
ui/navigation/navigation-item-body.scss
ui/navigation/navigation-heading.ts
ui/navigation/navigation-heading.html
ui/navigation/navigation-heading.scss
ui/navigation/navigation.token.ts`;

  protected readonly importSnippet = `import { ElNav, ElNavItem } from './ui/navigation/navigation';`;

  protected readonly usageSnippet = `<el-nav [(value)]="page" ariaLabel="Main">
  <el-nav-item value="invoices" label="Invoices" />
  <el-nav-item value="help" label="Help" href="https://help.example" />
</el-nav>`;

  protected readonly heroCode = `<el-nav appearance="soft" [(value)]="page" ariaLabel="Main">
  <el-nav-item value="invoices" icon="receipt" label="Invoices" />
  <el-nav-item value="customers" icon="users" label="Customers" />
  <el-nav-item value="reports" icon="chart-line" label="Reports" />
</el-nav>`;

  protected readonly nestCode = `<el-nav [(value)]="setting" [(expanded)]="groups" ariaLabel="Settings">
  <el-nav-item value="workspace" label="Workspace">
    <el-nav-item value="general" label="General" />
    <el-nav-item value="members" label="Members" />
  </el-nav-item>
  <el-nav-item value="billing" label="Billing">
    <el-nav-item value="plan" label="Plan" />
    <el-nav-item value="history" label="Payment history" />
  </el-nav-item>
</el-nav>

// component
setting = signal('members');
groups = signal<string[]>([]);`;

  protected readonly richCode = `<el-nav appearance="soft" [(value)]="box" ariaLabel="Mailboxes">
  <el-nav-heading>Mailboxes</el-nav-heading>
  <el-nav-item value="inbox" icon="inbox">
    <span elNavLabel>Inbox <el-badge content="12" color="neutral" size="sm" /></span>
  </el-nav-item>
  <el-nav-item value="sent" icon="send" label="Sent" />
  <el-nav-heading>Shared</el-nav-heading>
  <el-nav-item value="billing" icon="folder" label="Billing" sublabel="billing@northfield.example" />
</el-nav>`;

  protected readonly scopedTokensCode = `.settings-nav {
  --el-color-secondary-container: var(--el-color-info-container);
  --el-color-on-secondary-container: var(--el-color-on-info-container);
}`;

  protected readonly navProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: "''",
      description: 'The current item. Bind [(value)].',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the navigation.',
    },
    {
      name: 'appearance',
      type: "'rail' | 'soft'",
      default: "'rail'",
      description: 'A line at the side, or a filled row.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Row padding and text size.',
    },
    {
      name: 'expanded',
      type: 'string[]',
      default: '[]',
      description: 'The open groups. Bind [(expanded)].',
    },
    {
      name: 'expandMode',
      type: "'multiple' | 'single'",
      default: "'multiple'",
      description: 'single closes the other groups on the same level.',
    },
    {
      name: 'autoExpand',
      type: 'boolean',
      default: 'true',
      description: 'Opens the group around the current item.',
    },
    {
      name: 'indicator',
      type: "'slide' | 'instant'",
      default: "'slide'",
      description: 'Whether the highlight slides or jumps.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off every item.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: 'required',
      description: 'Identifies the item in value and expanded.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Text of the item.',
    },
    {
      name: 'sublabel',
      type: 'string',
      default: "''",
      description: 'Second line.',
    },
    {
      name: 'icon',
      type: 'string | ElIconData',
      default: "''",
      description: 'Icon object or name in front of the text.',
    },
    {
      name: 'href',
      type: 'string',
      default: '—',
      description: 'Makes the item a link.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off this item.',
    },
  ];
}
