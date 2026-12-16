import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElEmptyState } from '@ng-elemental/ui/empty-state/empty-state';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-empty-state-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElEmptyState,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './empty-state-doc.html',
  styleUrl: './page.scss',
})
export class EmptyStateDocPage {
  protected readonly installTab = signal('cli');

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add icon
npx @ng-elemental/cli add button
npx @ng-elemental/cli add empty-state`;

  protected readonly manualIconCode = `npx @ng-elemental/cli add icon`;

  protected readonly manualFilesCode = `ui/empty-state/empty-state.ts
ui/empty-state/empty-state.html
ui/empty-state/empty-state.scss`;

  protected readonly importSnippet = `import { ElEmptyState } from './ui/empty-state/empty-state';
import { ElButton } from './ui/button/button';`;

  protected readonly usageSnippet = `<el-empty-state
  icon="folder-open"
  title="No projects"
  description="Create a project to get started."
>
  <div elEmptyStateActions>
    <el-button>Create project</el-button>
    <el-button variant="ghost">Learn more</el-button>
  </div>
</el-empty-state>`;

  protected readonly heroCode = `<el-empty-state
  icon="folder-open"
  title="No projects"
  description="Create a project to get started."
>
  <div elEmptyStateActions>
    <el-button>Create project</el-button>
    <el-button variant="ghost">Learn more</el-button>
  </div>
</el-empty-state>`;

  protected readonly iconCode = `<el-empty-state
  icon="inbox"
  title="Inbox zero"
  description="You are all caught up."
/>`;

  protected readonly extraCode = `<el-empty-state
  icon="magnifying-glass"
  title="No results"
  description="Try a different search term."
>
  Filters are still applied.
  <div elEmptyStateActions>
    <el-button variant="secondary">Clear filters</el-button>
  </div>
</el-empty-state>`;

  protected readonly scopedTokensCode = `.checkout-panel {
  --el-color-on-surface-variant: #6b7280;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'icon',
      type: 'string',
      default: "''",
      description: 'Font Awesome name. Omit to hide the icon.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Heading under the media.',
    },
    {
      name: 'description',
      type: 'string',
      default: "''",
      description: 'Supporting copy under the title.',
    },
    {
      name: 'size',
      type: `'sm' | 'md' | 'lg'`,
      default: `'md'`,
      description: 'Padding and type size. Use sm inside dense surfaces such as Table.',
    },
  ];
}
