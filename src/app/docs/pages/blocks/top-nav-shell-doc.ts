import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ElDashboardBlock } from '@ng-elemental/ui/block/dashboard/dashboard';
import {
  ElTopNavShellBlock,
  type ElTopNavLink,
} from '@ng-elemental/ui/block/top-nav-shell/top-nav-shell';
import template from '@ng-elemental/ui/block/top-nav-shell/top-nav-shell.html' with { loader: 'text' };
import type { PropDefinition } from '../../nav';
import { CodeBlock } from '../../ui/code-block';
import { DocsBlockPreview } from '../../ui/docs-block-preview';
import { DocsPager } from '../../ui/docs-pager';
import { DocsSnippet } from '../../ui/docs-snippet';
import { PropsTable } from '../../ui/props-table';

@Component({
  selector: 'app-top-nav-shell-block-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElDashboardBlock, ElTopNavShellBlock, CodeBlock, DocsBlockPreview, DocsPager, DocsSnippet, PropsTable],
  templateUrl: './top-nav-shell-doc.html',
  styleUrls: ['../page.scss', '../page-demos.scss'],
})
export class TopNavShellBlockDocPage {
  protected readonly template = template;

  /** Real pages of this site, so the links in the preview work. */
  protected readonly links: readonly ElTopNavLink[] = [
    { label: 'Top navigation', link: '/docs/blocks/top-nav-shell' },
    { label: 'Sidebar shell', link: '/docs/blocks/sidebar-shell' },
    { label: 'Dashboard', link: '/docs/blocks/dashboard' },
    { label: 'Sign in', link: '/docs/blocks/sign-in' },
  ];

  protected readonly addCode = 'npx @ng-elemental/cli add block/top-nav-shell';

  protected readonly filesCode = `src/app/ui/block/top-nav-shell/top-nav-shell.ts
src/app/ui/block/top-nav-shell/top-nav-shell.html
src/app/ui/block/top-nav-shell/top-nav-shell.scss
+ icon, if missing`;

  protected readonly shellCode = `// app-shell.ts: the parent route of every signed-in page.
@Component({
  imports: [RouterOutlet, ElTopNavShellBlock, ElButton],
  template: \`
    <el-top-nav-shell-block [links]="links">
      <el-button elShellActions variant="outline" size="sm">Invite</el-button>
      <router-outlet />
    </el-top-nav-shell-block>\`,
})
export class AppShell {
  protected readonly links: ElTopNavLink[] = [
    { label: 'Overview', link: '/dashboard' },
    { label: 'Invoices', link: '/invoices' },
    { label: 'Customers', link: '/customers' },
  ];
}`;

  protected readonly props: PropDefinition[] = [
    { name: 'links', type: 'ElTopNavLink[]', default: 'five examples', description: 'The pages in the bar, { label, link }. The current page gets aria-current="page".' },
    { name: 'appName', type: 'string', default: "'Northfield'", description: 'At the start of the bar, next to its first letter. Links to /.' },
    { name: 'user', type: '{ name, email }', default: 'an example', description: 'The signed-in person, shown as initials at the end of the bar.' },
    { name: 'accountLink', type: 'string', default: "'/settings'", description: 'Where the initials link to.' },
  ];
}
