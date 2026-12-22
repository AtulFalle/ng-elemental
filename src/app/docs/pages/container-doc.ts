import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElContainer } from '@ng-elemental/ui/container/container';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-container-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElContainer,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './container-doc.html',
  styleUrl: './page.scss',
  styles: `
    .page {
      width: 100%;
      border-radius: var(--el-radius-sm);
      background: var(--el-color-surface-container);
      font-size: 0.875rem;
    }

    .page p {
      margin: var(--el-space-2) 0 0;
    }

    .page:has(.page__band) {
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      background: none;
    }

    .page__body {
      padding-block: var(--el-space-6);
    }

    .page__sheet {
      padding: var(--el-space-6);
      background: var(--el-color-surface);
    }

    .page__band {
      padding-block: var(--el-space-3);
      background: var(--el-color-surface-container);
    }
  `,
})
export class ContainerDocPage {
  protected readonly installTab = signal('cli');

  protected readonly addCode = `npx @ng-elemental/cli add container`;

  protected readonly manualFilesCode = `ui/container/container.ts
ui/container/container.html
ui/container/container.scss`;

  protected readonly importSnippet = `import { ElContainer } from './ui/container/container';`;

  protected readonly usageSnippet = `<main>
  <el-container size="md">
    <h1>Invoices</h1>
    …
  </el-container>
</main>`;

  protected readonly heroCode = `<el-container size="sm">
  <article>
    <strong>Payment terms</strong>
    <p>Invoices are due 30 days after they are sent. …</p>
  </article>
</el-container>`;

  protected readonly bandCode = `<header class="band">
  <el-container size="sm"><strong>Northfield Billing</strong></el-container>
</header>
<el-container size="sm">
  <p>3 invoices are overdue.</p>
</el-container>
<footer class="band">
  <el-container size="sm">Support: Monday to Friday, 9 to 17</el-container>
</footer>

/* styles */
.band {
  padding-block: var(--el-space-3);
  background: var(--el-color-surface-container);
}`;

  protected readonly scopedTokensCode = `.report-pages {
  --el-space-4: 1.5rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg' | 'xl' | 'full'",
      default: "'lg'",
      description: 'Largest width: 40, 48, 64 or 80rem, or no limit.',
    },
    {
      name: 'padded',
      type: 'boolean',
      default: 'true',
      description: 'Keeps --el-space-4 free at both sides.',
    },
  ];
}
