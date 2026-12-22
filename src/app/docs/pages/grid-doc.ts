import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElCard } from '@ng-elemental/ui/card/card';
import { ElGrid } from '@ng-elemental/ui/grid/grid';
import { ElInput } from '@ng-elemental/ui/input/input';
import { ElLabel } from '@ng-elemental/ui/label/label';
import { ElStat } from '@ng-elemental/ui/stat/stat';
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
    ElCard,
    ElGrid,
    ElInput,
    ElLabel,
    ElStat,
    ElTab,
    ElTabContent,
    ElTabs,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './grid-doc.html',
  styleUrl: './page.scss',
  styles: `
    .tile {
      display: grid;
      gap: var(--el-space-1);
      align-content: start;
      padding: var(--el-space-3);
      border: var(--el-border-width) solid var(--el-color-outline-variant);
      border-radius: var(--el-radius-sm);
      font-size: 0.875rem;
    }

    .tile span {
      color: var(--el-color-on-surface-variant);
    }

    .wide {
      grid-column: 1 / -1;
    }
  `,
})
export class GridDocPage {
  protected readonly installTab = signal('cli');

  protected readonly teams = [
    { name: 'Billing', open: 12 },
    { name: 'Onboarding', open: 4 },
    { name: 'Platform', open: 21 },
    { name: 'Mobile', open: 7 },
    { name: 'Partners', open: 2 },
  ];

  protected readonly addCode = `npx @ng-elemental/cli add grid`;

  protected readonly manualFilesCode = `ui/grid/grid.ts
ui/grid/grid.html
ui/grid/grid.scss`;

  protected readonly importSnippet = `import { ElGrid } from './ui/grid/grid';`;

  protected readonly usageSnippet = `<el-grid [columns]="3" gap="4">
  <el-card>…</el-card>
  <el-card>…</el-card>
  <el-card>…</el-card>
</el-grid>`;

  protected readonly heroCode = `<el-grid minItemWidth="11rem" gap="4">
  <el-card>
    <div elCardContent><el-stat label="Outstanding" value="€38,410" /></div>
  </el-card>
  <el-card>
    <div elCardContent><el-stat label="Overdue" value="€9,120" /></div>
  </el-card>
  <el-card>
    <div elCardContent><el-stat label="Paid in December" value="€51,900" /></div>
  </el-card>
</el-grid>`;

  protected readonly autoCode = `<el-grid minItemWidth="min(100%, 9rem)" gap="3">
  @for (team of teams; track team.name) {
    <div class="tile">
      <strong>{{ team.name }}</strong>
      <span>{{ team.open }} open tickets</span>
    </div>
  }
</el-grid>`;

  protected readonly formCode = `<el-grid [columns]="2" gap="4">
  <div>
    <el-label htmlFor="first">First name</el-label>
    <el-input inputId="first" />
  </div>
  <div>
    <el-label htmlFor="last">Last name</el-label>
    <el-input inputId="last" />
  </div>
  <div style="grid-column: 1 / -1">
    <el-label htmlFor="email">Invoice email</el-label>
    <el-input inputId="email" type="email" />
  </div>
</el-grid>`;

  protected readonly templateCode = `<el-grid columnsTemplate="8rem minmax(0, 1fr)" gap="3">
  <nav>Folders</nav>
  <section>Message list, takes the rest</section>
</el-grid>`;

  protected readonly scopedTokensCode = `.dashboard {
  --el-space-4: 1.5rem;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'columns',
      type: 'number',
      default: '1',
      description: 'Number of equal columns.',
    },
    {
      name: 'minItemWidth',
      type: 'string',
      default: '—',
      description: 'Narrowest column, for example 16rem. Wins over columns.',
    },
    {
      name: 'columnsTemplate',
      type: 'string',
      default: "''",
      description: 'A grid-template-columns value. Wins over both.',
    },
    {
      name: 'gap',
      type: "'0' | '1' | '2' | '3' | '4' | '5' | '6' | '8'",
      default: "'4'",
      description: 'Step of the spacing scale between the cells.',
    },
  ];
}
