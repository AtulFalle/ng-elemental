import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  EL_NAVIGATION_MENU_DELAYS,
  ElNavigationMenu,
  ElNavigationMenuDescription,
  ElNavigationMenuGroup,
  ElNavigationMenuItem,
  ElNavigationMenuLink,
} from '@ng-elemental/ui/navigation-menu/navigation-menu';
import { ElTabContent, ElTab, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-navigation-menu-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElNavigationMenu,
    ElNavigationMenuItem,
    ElNavigationMenuGroup,
    ElNavigationMenuLink,
    ElNavigationMenuDescription,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './navigation-menu-doc.html',
  styleUrls: ['./page.scss', './page-demos.scss'],
  // Room under the bar, so the open panel stays inside the preview.
  styles: `
    .docs-navigation-menu-demo {
      width: 100%;
      min-height: 17rem;
      align-self: flex-start;
    }

    .docs-navigation-menu-demo__bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--el-space-4);
      padding-block-end: var(--el-space-2);
      border-block-end: var(--el-border-width) solid var(--el-color-outline-variant);
    }

    .docs-navigation-menu-demo__brand {
      font-weight: 700;
    }

    .docs-navigation-menu-demo__menu {
      flex: 1;
      min-width: 0;
    }

    /* The page underlines its own links; the menu's links are styled by the menu. */
    .docs-page .docs-navigation-menu-demo a {
      color: var(--el-color-on-surface);
      text-decoration: none;
    }

    .docs-navigation-menu-demo--narrow {
      max-width: 20rem;
      min-height: 26rem;
    }
  `,
})
export class NavigationMenuDocPage {
  protected readonly installTab = signal('cli');
  protected readonly openDelay = EL_NAVIGATION_MENU_DELAYS.open;
  protected readonly closeDelay = EL_NAVIGATION_MENU_DELAYS.close;

  protected readonly heroCode = `<header class="bar">
  <span class="brand">Northpeak</span>
  <el-navigation-menu ariaLabel="Main">
    <el-navigation-menu-item label="Products">
      <el-navigation-menu-group heading="Track">
        <a elNavigationMenuLink href="/shipments">
          Shipments
          <span elNavigationMenuDescription>Live position and ETA for every order</span>
        </a>
        <a elNavigationMenuLink href="/fleet">
          Fleet
          <span elNavigationMenuDescription>Vehicles, drivers and maintenance</span>
        </a>
      </el-navigation-menu-group>
      <el-navigation-menu-group heading="Plan">
        <a elNavigationMenuLink href="/routes">
          Routes
          <span elNavigationMenuDescription>Optimise stops across a day</span>
        </a>
        <a elNavigationMenuLink href="/warehouses">
          Warehouses
          <span elNavigationMenuDescription>Stock levels and dock slots</span>
        </a>
      </el-navigation-menu-group>
    </el-navigation-menu-item>
    <el-navigation-menu-item label="Solutions" [columns]="1">
      <el-navigation-menu-group heading="By industry">
        <a elNavigationMenuLink href="/retail">Retail</a>
        <a elNavigationMenuLink href="/grocery">Grocery</a>
        <a elNavigationMenuLink href="/pharmacy">Pharmacy</a>
      </el-navigation-menu-group>
    </el-navigation-menu-item>
    <el-navigation-menu-item>
      <a elNavigationMenuLink href="/pricing">Pricing</a>
    </el-navigation-menu-item>
  </el-navigation-menu>
  <el-button>Start free</el-button>
</header>`;

  protected readonly addCode = `npx @ng-elemental/cli add navigation-menu`;

  protected readonly manualFilesCode = `ui/navigation-menu/navigation-menu.ts
ui/navigation-menu/navigation-menu.html
ui/navigation-menu/navigation-menu.scss
ui/navigation-menu/navigation-menu-item.ts
ui/navigation-menu/navigation-menu-item.html
ui/navigation-menu/navigation-menu-item.scss
ui/navigation-menu/navigation-menu-group.ts
ui/navigation-menu/navigation-menu-group.html
ui/navigation-menu/navigation-menu-group.scss
ui/navigation-menu/navigation-menu-link.ts
ui/navigation-menu/navigation-menu.token.ts`;

  protected readonly importSnippet = `import {
  ElNavigationMenu,
  ElNavigationMenuDescription,
  ElNavigationMenuGroup,
  ElNavigationMenuItem,
  ElNavigationMenuLink,
} from './ui/navigation-menu/navigation-menu';`;

  protected readonly usageSnippet = `<el-navigation-menu ariaLabel="Main">
  <el-navigation-menu-item label="Docs">
    <el-navigation-menu-group heading="Start">
      <a elNavigationMenuLink routerLink="/docs/install">Install</a>
    </el-navigation-menu-group>
  </el-navigation-menu-item>
  <el-navigation-menu-item>
    <a elNavigationMenuLink routerLink="/blog" routerLinkActive ariaCurrentWhenActive="page">Blog</a>
  </el-navigation-menu-item>
</el-navigation-menu>`;

  protected readonly narrowCode = `<!-- The menu is 20rem wide here, under collapseAt (400 px) -->
<el-navigation-menu ariaLabel="Main" [collapseAt]="400">
  …the same items…
</el-navigation-menu>`;

  protected readonly menuProps: PropDefinition[] = [
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Main'",
      description: 'Name of the nav landmark.',
    },
    {
      name: 'collapseAt',
      type: 'number',
      default: '0',
      description:
        'Below this width of the menu itself, in pixels, the items stack and panels open in place. They also stack whenever they do not fit on one row. It measures the menu, not the window.',
    },
    {
      name: 'openDelay',
      type: 'number',
      default: String(EL_NAVIGATION_MENU_DELAYS.open),
      description: 'Milliseconds the pointer rests on a button before its panel opens.',
    },
    {
      name: 'closeDelay',
      type: 'number',
      default: String(EL_NAVIGATION_MENU_DELAYS.close),
      description:
        'Milliseconds a panel opened by hover stays open after the pointer leaves the menu.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'label',
      type: 'string',
      default: "''",
      description:
        'Text of the button that opens the panel of the content inside. Leave it out for an item that holds a top-level link.',
    },
    {
      name: 'columns',
      type: 'number',
      default: '2',
      description: 'Columns of groups in the panel. Narrow menus use one.',
    },
  ];

  protected readonly groupProps: PropDefinition[] = [
    {
      name: 'heading',
      type: 'string',
      default: "''",
      description: 'Title above the links. It also names the group for screen readers.',
    },
  ];
}
