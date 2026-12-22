import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import {
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuSeparator,
  ElMenuTrigger,
} from '@ng-elemental/ui/menu/menu';
import { ElMenubar } from '@ng-elemental/ui/menubar/menubar';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

@Component({
  selector: 'app-menubar-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElButton,
    ElMenu,
    ElMenuItem,
    ElMenuPanel,
    ElMenuSeparator,
    ElMenuTrigger,
    ElMenubar,
    ElTabs,
    ElTab,
    ElTabContent,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './menubar-doc.html',
  styleUrl: './page.scss',
})
export class MenubarDocPage {
  protected readonly installTab = signal('cli');
  protected readonly last = signal('none');
  protected readonly showTax = signal(true);
  protected readonly showNotes = signal(false);
  protected readonly currencies = ['EUR', 'GBP', 'CHF'];
  protected readonly currency = signal('EUR');

  protected readonly addCode = `npx @ng-elemental/cli add menubar`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add menu button icon`;

  protected readonly manualFilesCode = `ui/menubar/menubar.ts
ui/menubar/menubar.html
ui/menubar/menubar.scss`;

  protected readonly importSnippet = `import { ElMenu, ElMenuItem, ElMenuPanel, ElMenuTrigger } from './ui/menu/menu';
import { ElMenubar } from './ui/menubar/menubar';`;

  protected readonly usageSnippet = `<el-menubar ariaLabel="Invoice editor">
  <el-menu>
    <el-button elMenuTrigger variant="ghost" size="sm">File</el-button>
    <el-menu-panel>
      <el-menu-item (selected)="create()">New invoice</el-menu-item>
      <el-menu-item (selected)="duplicate()">Duplicate</el-menu-item>
    </el-menu-panel>
  </el-menu>
</el-menubar>`;

  protected readonly heroCode = `<el-menubar ariaLabel="Invoice editor">
  <el-menu>
    <el-button elMenuTrigger variant="ghost" size="sm">File</el-button>
    <el-menu-panel>
      <el-menu-item icon="file" shortcut="Alt+N" (selected)="create()">New invoice</el-menu-item>
      <el-menu-item icon="copy" (selected)="duplicate()">Duplicate</el-menu-item>
      <el-menu>
        <el-menu-item elMenuTrigger icon="download">Export</el-menu-item>
        <el-menu-panel>
          <el-menu-item (selected)="export('pdf')">PDF</el-menu-item>
          <el-menu-item (selected)="export('csv')">CSV</el-menu-item>
        </el-menu-panel>
      </el-menu>
      <el-menu-separator />
      <el-menu-item icon="trash" variant="danger" (selected)="remove()">
        Delete draft
      </el-menu-item>
    </el-menu-panel>
  </el-menu>
  <el-menu>
    <el-button elMenuTrigger variant="ghost" size="sm">Edit</el-button>
    <el-menu-panel>
      <el-menu-item shortcut="Ctrl+Z" (selected)="undo()">Undo</el-menu-item>
      <el-menu-item shortcut="Ctrl+Y" (selected)="redo()">Redo</el-menu-item>
    </el-menu-panel>
  </el-menu>
</el-menubar>`;

  protected readonly checkCode = `<el-menu>
  <el-button elMenuTrigger variant="ghost" size="sm">View</el-button>
  <el-menu-panel>
    <el-menu-item
      type="checkbox"
      [checked]="showTax()"
      (selected)="showTax.set(!showTax())"
    >
      Tax per line
    </el-menu-item>
  </el-menu-panel>
</el-menu>
<el-menu>
  <el-button elMenuTrigger variant="ghost" size="sm">Currency</el-button>
  <el-menu-panel>
    @for (code of currencies; track code) {
      <el-menu-item
        type="radio"
        [checked]="currency() === code"
        (selected)="currency.set(code)"
      >
        {{ code }}
      </el-menu-item>
    }
  </el-menu-panel>
</el-menu>`;

  protected readonly sizesCode = `<el-menubar size="sm" ariaLabel="Invoice editor">
  <el-menu>
    <el-button elMenuTrigger variant="ghost" size="sm">File</el-button>
    …
  </el-menu>
</el-menubar>

<el-menubar size="lg" ariaLabel="Invoice editor">
  <el-menu>
    <el-button elMenuTrigger variant="ghost">File</el-button>
    …
  </el-menu>
</el-menubar>`;

  protected readonly scopedTokensCode = `// A bar that sits flush under the page header.
.editor-toolbar {
  --el-color-surface: var(--el-color-surface-container-low);
  --el-radius-xs: 0;
}`;

  protected readonly props: PropDefinition[] = [
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Smallest height of the bar: 2, 2.5 or 3rem.',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the bar for screen readers.',
    },
  ];
}
