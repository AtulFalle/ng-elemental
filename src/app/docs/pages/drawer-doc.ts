import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElDrawer, ElDrawerClose } from '@ng-elemental/ui/drawer/drawer';
import { ElDrawerRef } from '@ng-elemental/ui/drawer/drawer-ref';
import { ElDrawerService } from '@ng-elemental/ui/drawer/drawer.service';
import { EL_DRAWER_DATA } from '@ng-elemental/ui/drawer/drawer.token';
import { ElNav, ElNavItem } from '@ng-elemental/ui/navigation/navigation';
import { ElSlideToggle } from '@ng-elemental/ui/slide-toggle/slide-toggle';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

interface WorkspaceData {
  current: string;
}

@Component({
  selector: 'app-workspace-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElButton],
  template: `
    @for (name of workspaces; track name) {
      <el-button
        [variant]="name === data.current ? 'secondary' : 'ghost'"
        [iconEnd]="name === data.current ? 'check' : ''"
        (click)="drawerRef.close(name)"
        >{{ name }}</el-button
      >
    }
  `,
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: var(--el-space-2);
    }
  `,
})
export class WorkspaceDrawer {
  protected readonly data = inject<WorkspaceData>(EL_DRAWER_DATA);
  protected readonly drawerRef = inject<ElDrawerRef<string>>(ElDrawerRef);
  protected readonly workspaces = ['Northfield Dental', 'Harbour & Pike', 'Lumen Physio'];
}

@Component({
  selector: 'app-drawer-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElDrawer,
    ElDrawerClose,
    ElNav,
    ElNavItem,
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
  templateUrl: './drawer-doc.html',
  styleUrl: './page.scss',
})
export class DrawerDocPage {
  private readonly drawer = inject(ElDrawerService);

  protected readonly installTab = signal('cli');
  protected readonly menuOpen = signal(false);
  protected readonly page = signal('invoices');
  protected readonly pages = [
    { value: 'invoices', label: 'Invoices', icon: 'file-invoice' },
    { value: 'customers', label: 'Customers', icon: 'users' },
    { value: 'payouts', label: 'Payouts', icon: 'building-columns' },
    { value: 'settings', label: 'Settings', icon: 'gear' },
  ];
  protected readonly pageLabel = computed(
    () => this.pages.find((item) => item.value === this.page())?.label,
  );

  protected readonly accountOpen = signal(false);
  protected readonly dailySummary = signal(true);
  protected readonly mentions = signal(false);

  protected readonly workspace = signal('Northfield Dental');

  protected readonly addCode = `npx @ng-elemental/cli add drawer`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add button icon motion`;

  protected readonly manualFilesCode = `ui/drawer/drawer.ts
ui/drawer/drawer.html
ui/drawer/drawer.scss
ui/drawer/drawer-close.ts
ui/drawer/drawer-ref.ts
ui/drawer/drawer-outlet.ts
ui/drawer/drawer.service.ts
ui/drawer/drawer.token.ts`;

  protected readonly importSnippet = `import { ElDrawer, ElDrawerClose } from './ui/drawer/drawer';`;

  protected readonly usageSnippet = `<el-button iconStart="bars" (click)="open.set(true)">Menu</el-button>
<el-drawer [(open)]="open" title="Menu">
  <div elDrawerContent>…</div>
</el-drawer>

// component
open = signal(false);`;

  protected readonly heroCode = `<el-button variant="secondary" iconStart="bars" (click)="open.set(true)">Menu</el-button>

<el-drawer [(open)]="open" title="Northfield Billing" size="sm">
  <div elDrawerContent>
    <el-nav appearance="soft" ariaLabel="Main" [value]="page()" (valueChange)="goTo($event)">
      @for (item of pages; track item.value) {
        <el-nav-item [value]="item.value" [icon]="item.icon" [label]="item.label" />
      }
    </el-nav>
  </div>
</el-drawer>

// component
goTo(page: string): void {
  this.page.set(page);
  this.open.set(false);
}`;

  protected readonly sideCode = `<el-drawer [(open)]="open" title="Priya Nair" side="right">
  <div elDrawerContent>
    <span>priya@northfield.example</span>
    <el-slide-toggle [(checked)]="dailySummary">Email me a daily summary</el-slide-toggle>
    <el-slide-toggle [(checked)]="mentions">Notify me when I am mentioned</el-slide-toggle>
  </div>
  <div elDrawerFooter>
    <el-button variant="outline" (click)="signOut()">Sign out</el-button>
  </div>
</el-drawer>`;

  protected readonly serviceCode = `import { inject } from '@angular/core';
import { ElDrawerRef } from './ui/drawer/drawer-ref';
import { ElDrawerService } from './ui/drawer/drawer.service';
import { EL_DRAWER_DATA } from './ui/drawer/drawer.token';

// The page
private readonly drawer = inject(ElDrawerService);

async switchWorkspace(): Promise<void> {
  const ref = this.drawer.open<WorkspaceDrawer, WorkspaceData, string>(WorkspaceDrawer, {
    title: 'Switch workspace',
    data: { current: this.workspace() },
  });
  const name = await ref.afterClosed; // undefined when dismissed
  if (name) this.workspace.set(name);
}

// The content of the drawer
@Component({
  selector: 'app-workspace-drawer',
  imports: [ElButton],
  template: \`
    @for (name of workspaces; track name) {
      <el-button
        [variant]="name === data.current ? 'secondary' : 'ghost'"
        (click)="drawerRef.close(name)"
      >
        {{ name }}
      </el-button>
    }
  \`,
})
export class WorkspaceDrawer {
  readonly data = inject<WorkspaceData>(EL_DRAWER_DATA);
  readonly drawerRef = inject<ElDrawerRef<string>>(ElDrawerRef);
  readonly workspaces = ['Northfield Dental', 'Harbour & Pike', 'Lumen Physio'];
}`;

  protected readonly scopedTokensCode = `// Drawers in the header's template take the header's colours.
.app-header {
  --el-color-surface: var(--el-color-surface-container-low);
}`;

  protected readonly drawerProps: PropDefinition[] = [
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description: 'Shows the drawer. Bind [(open)].',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description:
        'Heading in the header. Names the drawer.',
    },
    {
      name: 'side',
      type: "'left' | 'right'",
      default: "'left'",
      description: 'Edge the panel slides in from.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Width: 16, 20 or 28rem.',
    },
    {
      name: 'closable',
      type: 'boolean',
      default: 'true',
      description: 'Shows the close button.',
    },
    {
      name: 'closeOnBackdrop',
      type: 'boolean',
      default: 'true',
      description: 'Closes on a click outside the panel.',
    },
    {
      name: 'closeOnEscape',
      type: 'boolean',
      default: 'true',
      description: 'Closes on Escape.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name when there is no title.',
    },
    {
      name: 'ariaDescribedBy',
      type: 'string',
      default: '—',
      description: 'Ids of the text that describes the drawer.',
    },
    {
      name: 'zIndex',
      type: 'number',
      default: '1100',
      description: 'Stacking order of the backdrop. The panel is one above it.',
    },
    {
      name: 'animated',
      type: 'boolean',
      default: 'true',
      description:
        'Slides in and out. false shows and hides at once.',
    },
  ];

  protected readonly serviceProps: PropDefinition[] = [
    {
      name: 'data',
      type: 'D',
      default: '—',
      description: 'Injected as EL_DRAWER_DATA in the opened component.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Heading text.',
    },
    {
      name: 'side',
      type: "'left' | 'right'",
      default: "'left'",
      description: 'Same sides as el-drawer.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Same sizes as el-drawer.',
    },
    {
      name: 'closable',
      type: 'boolean',
      default: 'true',
      description: 'Shows the close button.',
    },
    {
      name: 'closeOnBackdrop',
      type: 'boolean',
      default: 'true',
      description: 'Closes on a click outside the panel.',
    },
    {
      name: 'closeOnEscape',
      type: 'boolean',
      default: 'true',
      description: 'Closes on Escape. Only the top drawer reacts.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name when there is no title.',
    },
    {
      name: 'ariaDescribedBy',
      type: 'string',
      default: '—',
      description: 'Ids of the text that describes the drawer.',
    },
    {
      name: 'animated',
      type: 'boolean',
      default: 'true',
      description:
        'Same as the animated input.',
    },
  ];

  protected goTo(page: string): void {
    this.page.set(page);
    this.menuOpen.set(false);
  }

  protected async switchWorkspace(): Promise<void> {
    const ref = this.drawer.open<WorkspaceDrawer, WorkspaceData, string>(
      WorkspaceDrawer,
      {
        title: 'Switch workspace',
        data: { current: this.workspace() },
      },
    );
    const name = await ref.afterClosed;
    if (name) {
      this.workspace.set(name);
    }
  }
}
