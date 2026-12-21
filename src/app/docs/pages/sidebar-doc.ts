import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElAvatar } from '@ng-elemental/ui/avatar/avatar';
import {
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuTrigger,
} from '@ng-elemental/ui/menu/menu';
import {
  ElSidebar,
  ElSidebarGroup,
  ElSidebarItem,
  ElSidebarLayout,
  ElSidebarLeading,
  ElSidebarSection,
  ElSidebarTrigger,
} from '@ng-elemental/ui/sidebar/sidebar';
import { ElTable, ElTableColumn } from '@ng-elemental/ui/table/table';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-sidebar-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElAvatar,
    ElMenu,
    ElMenuItem,
    ElMenuPanel,
    ElMenuTrigger,
    ElSidebar,
    ElSidebarGroup,
    ElSidebarItem,
    ElSidebarLayout,
    ElSidebarLeading,
    ElSidebarSection,
    ElSidebarTrigger,
    ElTab,
    ElTabContent,
    ElTable,
    ElTableColumn,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './sidebar-doc.html',
  styleUrl: './page.scss',
  styles: `
    .docs-sidebar-demo {
      --el-sidebar-height: 29rem;
      --el-sidebar-width: 15rem;

      width: 100%;
      overflow: hidden;
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-md);
    }

    .docs-sidebar-demo--short {
      --el-sidebar-height: 15rem;
    }

    .docs-sidebar-demo__body {
      display: block;
      margin: var(--el-space-4);
    }

    .docs-sidebar-demo__logo {
      display: grid;
      place-items: center;
      width: 2rem;
      height: 2rem;
      border-radius: var(--el-radius-sm);
      background: var(--el-color-primary);
      color: var(--el-color-on-primary);
      font-weight: 600;
    }

    .docs-sidebar-demo__page {
      display: flex;
      align-items: center;
      gap: var(--el-space-2);
      min-height: 3.25rem;
      padding-inline: var(--el-space-3);
      border-block-end: var(--el-border-width) solid
        var(--el-color-outline-variant);
    }

    .docs-sidebar-demo__end {
      margin-inline-start: auto;
    }
  `,
})
export class SidebarDocPage {
  protected readonly installTab = signal('cli');
  protected readonly page = signal('Invoices');
  protected readonly folder = signal('Inbox');

  protected readonly billing = [
    { label: 'Invoices', icon: 'file-invoice', count: 12 },
    { label: 'Customers', icon: 'users', count: '' },
    { label: 'Payouts', icon: 'building-columns', count: '' },
  ];
  protected readonly invoices = [
    { id: 'INV-2038', customer: 'Northfield Dental', amount: '€1,840.00' },
    { id: 'INV-2039', customer: 'Harbour & Pike Legal', amount: '€4,250.00' },
    { id: 'INV-2040', customer: 'Oak Street Bakery', amount: '€290.00' },
    { id: 'INV-2041', customer: 'Lumen Physio', amount: '€960.00' },
    { id: 'INV-2042', customer: 'Kestrel Cycles', amount: '€615.50' },
  ];
  protected readonly reports = ['Revenue', 'Tax by country', 'Late payments'];
  protected readonly workspace = [
    { label: 'Members', icon: 'user-plus' },
    { label: 'Settings', icon: 'gear' },
  ];
  protected readonly mail = [
    { label: 'Inbox', icon: 'inbox', count: 24 },
    { label: 'Starred', icon: 'star', count: '' },
    { label: 'Sent', icon: 'paper-plane', count: '' },
    { label: 'Drafts', icon: 'file-lines', count: 3 },
  ];
  protected readonly documentLinks = [
    { label: 'Comments', icon: 'comment' },
    { label: 'Versions', icon: 'clock-rotate-left' },
    { label: 'Signatures', icon: 'pen' },
  ];

  protected readonly heroCode = `<el-sidebar-layout>
  <el-sidebar>
    <button elSidebarHeader elSidebarItem sublabel="Team plan, 8 members">
      <img elSidebarLeading src="/logo.svg" alt="" width="32" height="32" />
      Northwind
    </button>

    <el-sidebar-group label="Billing">
      <a elSidebarItem icon="file-invoice" routerLink="/invoices" active>Invoices <span elSidebarBadge>12</span></a>
      <a elSidebarItem icon="users" routerLink="/customers">Customers</a>
      <a elSidebarItem icon="building-columns" routerLink="/payouts">Payouts</a>
      <el-sidebar-section label="Reports" icon="chart-line">
        <a elSidebarItem routerLink="/reports/revenue">Revenue</a>
        <a elSidebarItem routerLink="/reports/tax">Tax by country</a>
        <a elSidebarItem routerLink="/reports/late">Late payments</a>
      </el-sidebar-section>
    </el-sidebar-group>

    <el-sidebar-group label="Workspace" collapsible>
      <a elSidebarItem icon="user-plus" routerLink="/members">Members</a>
      <a elSidebarItem icon="gear" routerLink="/settings">Settings</a>
    </el-sidebar-group>

    <el-menu elSidebarFooter>
      <button elSidebarItem elMenuTrigger sublabel="priya@northwind.example">
        <el-avatar elSidebarLeading size="sm" initials="PR" alt="" />
        Priya Raman
      </button>
      <el-menu-panel>
        <el-menu-item icon="user">Profile</el-menu-item>
        <el-menu-item icon="right-from-bracket">Sign out</el-menu-item>
      </el-menu-panel>
    </el-menu>
  </el-sidebar>

  <header><el-sidebar-trigger /> Invoices</header>
  <router-outlet />
</el-sidebar-layout>`;

  protected readonly usageSnippet = `<el-sidebar-layout>
  <el-sidebar ariaLabel="Main menu">
    <a elSidebarItem icon="house" routerLink="/">Home</a>
    <a elSidebarItem icon="users" routerLink="/customers">Customers</a>
  </el-sidebar>

  <el-sidebar-trigger />
  <router-outlet />
</el-sidebar-layout>`;

  protected readonly activeCode = `<!-- The router marks the current page -->
<a
  elSidebarItem
  icon="users"
  routerLink="/customers"
  routerLinkActive
  ariaCurrentWhenActive="page"
>
  Customers
</a>

<!-- You mark it -->
<button elSidebarItem [active]="folder() === 'inbox'" (click)="folder.set('inbox')">
  Inbox
</button>`;

  protected readonly offcanvasCode = `<el-sidebar-layout>
  <el-sidebar ariaLabel="Mail" collapsible="offcanvas">
    @for (item of folders; track item.label) {
      <button
        elSidebarItem
        [icon]="item.icon"
        [active]="folder() === item.label"
        (click)="folder.set(item.label)"
      >
        {{ item.label }}
        <span elSidebarBadge>{{ item.count }}</span>
      </button>
    }
  </el-sidebar>
  <el-sidebar-trigger ariaLabel="Mail folders" />
</el-sidebar-layout>`;

  protected readonly floatingCode = `<el-sidebar-layout>
  <el-sidebar ariaLabel="Document" variant="floating" side="end">
    <button elSidebarItem icon="comment">Comments</button>
    <button elSidebarItem icon="clock-rotate-left">Versions</button>
    <button elSidebarItem icon="pen">Signatures</button>
  </el-sidebar>
  <el-sidebar-trigger ariaLabel="Document details" />
</el-sidebar-layout>`;

  protected readonly rememberCode = `// <el-sidebar-layout [open]="open()" (openChange)="remember($event)">
readonly open = signal(true);

constructor() {
  afterNextRender(() => this.open.set(localStorage.getItem('sidebar') !== 'closed'));
}

remember(open: boolean): void {
  this.open.set(open);
  localStorage.setItem('sidebar', open ? 'open' : 'closed');
}`;

  protected readonly tokensCode = `el-sidebar-layout {
  --el-sidebar-width: 18rem;                    /* 16rem by default */
  --el-sidebar-width-icon: 3.5rem;              /* closed to icons */
  --el-sidebar-item-height: 1.875rem;           /* 2.25rem by default */
  --el-sidebar-top: 3.5rem;                     /* below a fixed header */
  --el-sidebar-height: calc(100dvh - 3.5rem);   /* 100dvh by default */
}`;

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon button motion sheet tooltip sidebar`;

  protected readonly manualFilesCode = `ui/icon/  ui/button/  ui/motion/  ui/sheet/  ui/tooltip/   (if you don't have them yet)
ui/sidebar/sidebar.ts                (.html, .scss)
ui/sidebar/sidebar-layout.ts         (.html, .scss)
ui/sidebar/sidebar-group.ts          (.html, .scss)
ui/sidebar/sidebar-section.ts        (.html, .scss)
ui/sidebar/sidebar-item.ts           (.html, .scss)
ui/sidebar/sidebar-trigger.ts        (.html, .scss)
ui/sidebar/sidebar.token.ts`;

  protected readonly importSnippet = `import {
  ElSidebar,
  ElSidebarGroup,
  ElSidebarItem,
  ElSidebarLayout,
  ElSidebarLeading,
  ElSidebarSection,
  ElSidebarTrigger,
} from './ui/sidebar/sidebar';`;

  protected readonly props: PropDefinition[] = [
    {
      name: '[(open)]',
      type: 'boolean',
      default: 'true',
      description: 'el-sidebar-layout. Open on a wide screen.',
    },
    {
      name: '[(openMobile)]',
      type: 'boolean',
      default: 'false',
      description: 'el-sidebar-layout. Open as a sheet on a narrow screen.',
    },
    {
      name: 'breakpoint',
      type: 'number',
      default: '768',
      description:
        'el-sidebar-layout. Below this viewport width, in px, the sidebar is a sheet.',
    },
    {
      name: 'shortcut',
      type: 'string',
      default: "'b'",
      description:
        'el-sidebar-layout. Key that toggles it together with Ctrl or ⌘. Empty turns it off.',
    },
    {
      name: 'toggle()',
      type: 'method',
      default: '—',
      description:
        'el-sidebar-layout, exported as elSidebarLayout. Also expand(), and the signals mobile, collapsed and expanded.',
    },
    {
      name: 'collapsible',
      type: "'icon' | 'offcanvas' | 'none'",
      default: "'icon'",
      description:
        'el-sidebar. What is left when it is closed on a wide screen.',
    },
    {
      name: 'side',
      type: "'start' | 'end'",
      default: "'start'",
      description: 'el-sidebar. Edge it sits on. Swaps in right-to-left pages.',
    },
    {
      name: 'variant',
      type: "'docked' | 'floating'",
      default: "'docked'",
      description:
        'el-sidebar. Against the edge, or a panel with space around it.',
    },
    {
      name: 'indicator',
      type: "'slide' | 'instant'",
      default: "'slide'",
      description:
        'el-sidebar. Moves the highlight to the new current item, or jumps.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Main menu'",
      description:
        'el-sidebar. Names the navigation, and titles the sheet on phones. On el-sidebar-trigger it names the button.',
    },
    {
      name: '[elSidebarHeader], [elSidebarFooter]',
      type: 'content',
      default: '—',
      description: 'el-sidebar. Stay in place while the items scroll.',
    },
    {
      name: '[elSidebarBadge]',
      type: 'content',
      default: '—',
      description:
        'elSidebarItem. A count or badge at the end of the row. The rest of its content is the label.',
    },
    {
      name: 'label',
      type: 'string',
      default: 'required',
      description:
        'el-sidebar-section. On el-sidebar-group it is the optional heading.',
    },
    {
      name: 'icon',
      type: 'string | ElIconData',
      default: '—',
      description:
        'elSidebarItem and el-sidebar-section. Icon object or name. For your own, project [elSidebarLeading].',
    },
    {
      name: 'sublabel',
      type: 'string',
      default: '—',
      description:
        'elSidebarItem. Second line, for a workspace or account row.',
    },
    {
      name: 'active',
      type: 'boolean',
      default: 'false',
      description: 'elSidebarItem. Sets aria-current="page".',
    },
    {
      name: '[(open)]',
      type: 'boolean',
      default: 'false / true',
      description:
        'el-sidebar-section (closed at first) and el-sidebar-group (open at first).',
    },
    {
      name: 'collapsible',
      type: 'boolean',
      default: 'false',
      description: 'el-sidebar-group. The heading shows and hides the items.',
    },
    {
      name: '[elSidebarGroupAction]',
      type: 'content',
      default: '—',
      description: 'el-sidebar-group. A count or a button next to the heading.',
    },
  ];
}
