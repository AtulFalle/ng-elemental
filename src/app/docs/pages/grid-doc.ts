import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElGrid } from '@ng-elemental/ui/grid/grid';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-grid-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElGrid,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './grid-doc.html',
  styleUrl: './page.scss',
})
export class GridDocPage {
  protected readonly installTab = signal('cli');

  protected readonly columnItems = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'];
  protected readonly autoFitItems = ['A', 'B', 'C', 'D'];

  protected readonly addCode = `npx @ng-elemental/cli add theme
npx @ng-elemental/cli add grid`;

  protected readonly manualFilesCode = `ui/grid/grid.ts
ui/grid/grid.html
ui/grid/grid.scss`;

  protected readonly importSnippet = `import { ElGrid } from './ui/grid/grid';`;

  protected readonly usageSnippet = `<el-grid [columns]="3" gap="4">
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
</el-grid>`;

  protected readonly columnsCode = `<el-grid [columns]="3" gap="3">
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
</el-grid>`;

  protected readonly autoFitCode = `<el-grid minItemWidth="8rem" gap="3">
  <div>Responsive tile</div>
</el-grid>`;

  protected readonly columnsTemplateCode = `<el-grid columnsTemplate="8rem minmax(0, 1fr) 8rem" gap="3">
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
</el-grid>`;

  protected readonly scopedTokensCode = `.checkout-panel {
  --el-space-4: 1.25rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'columns',
      type: 'number',
      default: '1',
      description: 'Column count when minItemWidth and columnsTemplate are unset.',
    },
    {
      name: 'gap',
      type: "'0' | '1' | '2' | '3' | '4' | '5' | '6' | '8'",
      default: "'4'",
      description: 'Maps to --el-space-* density tokens.',
    },
    {
      name: 'minItemWidth',
      type: 'string',
      default: '—',
      description:
        'When set, uses auto-fit minmax and ignores columns (responsive). Ignored when columnsTemplate is set.',
    },
    {
      name: 'columnsTemplate',
      type: 'string',
      default: "''",
      description:
        'Raw CSS grid-template-columns. Wins over columns and minItemWidth.',
    },
  ];
}
