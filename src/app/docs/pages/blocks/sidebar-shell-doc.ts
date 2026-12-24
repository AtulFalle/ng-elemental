import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ElDashboardBlock } from '@ng-elemental/ui/block/dashboard/dashboard';
import {
  ElSidebarShellBlock,
  type ElShellNavGroup,
} from '@ng-elemental/ui/block/sidebar-shell/sidebar-shell';
import template from '@ng-elemental/ui/block/sidebar-shell/sidebar-shell.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

@Component({
  selector: 'app-sidebar-shell-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElDashboardBlock, ElSidebarShellBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './sidebar-shell-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
  // The shell fills a window; in the preview it gets a fixed height instead.
  styles: '.docs-shell-frame { --el-shell-height: 44rem; height: 44rem; overflow: auto; }',
})
export class SidebarShellBlockDocPage {
  protected readonly template = template;

  /** Real pages of this site, so the links in the preview work. */
  protected readonly nav: readonly ElShellNavGroup[] = [
    {
      label: 'App',
      links: [
        { label: 'Sidebar shell', link: '/docs/blocks/sidebar-shell', icon: 'panel-left' },
        { label: 'Top navigation', link: '/docs/blocks/top-nav-shell', icon: 'menu' },
        { label: 'Dashboard', link: '/docs/blocks/dashboard', icon: 'chart-line' },
      ],
    },
    {
      label: 'Account',
      links: [
        { label: 'Sign in', link: '/docs/blocks/sign-in', icon: 'log-in' },
        { label: 'Two-factor', link: '/docs/blocks/two-factor', icon: 'shield' },
      ],
    },
  ];

  protected readonly addCode = 'npx @ng-elemental/cli add block/sidebar-shell';

  protected readonly filesCode = `src/app/ui/block/sidebar-shell/sidebar-shell.ts
src/app/ui/block/sidebar-shell/sidebar-shell.html
src/app/ui/block/sidebar-shell/sidebar-shell.scss
+ sidebar and icon, if missing`;

  protected readonly routesCode = `// app.routes.ts: the shell wraps every page that is signed in.
export const routes: Routes = [
  { path: 'sign-in', component: SignInPage },
  {
    path: '',
    component: AppShell,
    children: [
      { path: 'dashboard', component: OverviewPage, title: 'Overview' },
      { path: 'invoices', component: InvoicesPage, title: 'Invoices' },
    ],
  },
];

// app-shell.ts
@Component({
  imports: [RouterOutlet, ElSidebarShellBlock],
  template: \`
    <el-sidebar-shell-block [nav]="nav" [pageTitle]="title()">
      <router-outlet />
    </el-sidebar-shell-block>\`,
})
export class AppShell {
  /** Read the title from the active route, or set it per page. */
  protected readonly title = signal('Overview');
  protected readonly nav: ElShellNavGroup[] = [
    {
      label: 'Billing',
      links: [
        { label: 'Overview', link: '/dashboard', icon: 'home' },
        { label: 'Invoices', link: '/invoices', icon: 'receipt' },
      ],
    },
  ];
}`;

  protected readonly props: PropDefinition[] = [
    { name: 'nav', type: 'ElShellNavGroup[]', default: 'Billing, Workspace', description: 'Groups of { label, link, icon }. The link is a router path; the current page gets aria-current="page".' },
    { name: 'appName', type: 'string', default: "'Northfield'", description: 'At the top of the menu, next to its first letter.' },
    { name: 'appDetail', type: 'string', default: "'Team plan'", description: 'A second line under the name.' },
    { name: 'user', type: 'ElShellUser', default: 'an example', description: 'The signed-in person at the foot of the menu: name and email.' },
    { name: 'accountLink', type: 'string', default: "'/settings'", description: 'Where the person at the foot links to.' },
    { name: 'pageTitle', type: 'string', default: "'Overview'", description: 'The page name in the bar above the page.' },
    { name: 'sheetBelow', type: 'number', default: '768', description: 'Below this width of the block, in px, the menu is a sheet.' },
  ];
}
