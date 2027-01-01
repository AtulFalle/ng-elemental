import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBreadcrumb, ElBreadcrumbItem } from '@ng-elemental/ui/breadcrumb/breadcrumb';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-breadcrumb-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElBreadcrumb,
    ElBreadcrumbItem,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './breadcrumb-doc.html',
  styleUrl: './page.scss',
})
export class BreadcrumbDocPage {
  protected readonly installTab = signal('cli');

  protected readonly addCode = `npx @ng-elemental/cli add breadcrumb`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/breadcrumb/breadcrumb.ts
ui/breadcrumb/breadcrumb.html
ui/breadcrumb/breadcrumb.scss
ui/breadcrumb/breadcrumb-item.ts
ui/breadcrumb/breadcrumb-item.html
ui/breadcrumb/breadcrumb-item.scss`;

  protected readonly importSnippet = `import { ElBreadcrumb, ElBreadcrumbItem } from './ui/breadcrumb/breadcrumb';`;

  protected readonly usageSnippet = `<el-breadcrumb>
  <el-breadcrumb-item href="/invoices">Invoices</el-breadcrumb-item>
  <el-breadcrumb-item current>INV-2041</el-breadcrumb-item>
</el-breadcrumb>`;

  protected readonly heroCode = `<el-breadcrumb>
  <el-breadcrumb-item href="/billing">Billing</el-breadcrumb-item>
  <el-breadcrumb-item href="/billing/invoices">Invoices</el-breadcrumb-item>
  <el-breadcrumb-item current>INV-2041 · Northpeak Logistics</el-breadcrumb-item>
</el-breadcrumb>`;

  protected readonly longCode = `<el-breadcrumb ariaLabel="Project breadcrumb">
  <el-breadcrumb-item href="/projects">Projects</el-breadcrumb-item>
  <el-breadcrumb-item href="/projects/website-relaunch-2027-emea-and-north-america">
    Website relaunch 2027 for EMEA and North America
  </el-breadcrumb-item>
  <el-breadcrumb-item href="/projects/website-relaunch/tasks">Tasks</el-breadcrumb-item>
  <el-breadcrumb-item current>
    Migrate the pricing page to the new CMS and redirect the old URLs
  </el-breadcrumb-item>
</el-breadcrumb>`;

  protected readonly labelCode = `<el-breadcrumb ariaLabel="Folder path">
  <el-breadcrumb-item href="/files">Shared drive</el-breadcrumb-item>
  <el-breadcrumb-item href="/files/finance">Finance</el-breadcrumb-item>
  <el-breadcrumb-item href="/files/finance/2026">2026</el-breadcrumb-item>
  <el-breadcrumb-item current>Q4 receipts</el-breadcrumb-item>
</el-breadcrumb>`;

  protected readonly scopedTokensCode = `.settings-header {
  --el-color-primary: #334155;
  --el-color-primary-hover: #0f172a;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'ariaLabel',
      type: 'string',
      default: "'Breadcrumb'",
      description:
        'Name of the nav landmark on el-breadcrumb. Change it when a page has two trails.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'href',
      type: 'string | undefined',
      default: 'undefined',
      description:
        'Link target. Rendered as a plain href, so following it reloads the page.',
    },
    {
      name: 'current',
      type: 'boolean',
      default: 'false',
      description:
        'Marks the page you are on: bold, no link, aria-current="page" (or the value of currentType). Set it on the last item.',
    },
    {
      name: 'button',
      type: 'boolean',
      default: 'false',
      description:
        'Renders a button instead of a link, for a trail that moves within the page, such as the drill path of el-chart-drill. Handle (click) on the item. The current item stays text.',
    },
    {
      name: 'currentType',
      type: "'page' | 'location' | 'step'",
      default: "'page'",
      description:
        'What aria-current says on the current item. Use location for a trail inside the page.',
    },
  ];
}
