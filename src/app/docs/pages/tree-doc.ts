import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElBadge } from '@ng-elemental/ui/badge/badge';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElIcon } from '@ng-elemental/ui/icon/icon';
import { ElTab, ElTabContent, ElTabs } from '@ng-elemental/ui/tabs/tabs';
import { ElTree, ElTreeItem, type ElTreeNode, ElTreeNodeDef } from '@ng-elemental/ui/tree/tree';
import type { PropDefinition } from '../nav';
import { CodeBlock } from '../ui/code-block';
import { DocsExample } from '../ui/docs-example';
import { DocsPager } from '../ui/docs-pager';
import { DocsSnippet } from '../ui/docs-snippet';
import { PropsTable } from '../ui/props-table';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June'];

@Component({
  selector: 'app-tree-doc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ElBadge,
    ElButton,
    ElIcon,
    ElTab,
    ElTabContent,
    ElTabs,
    ElTree,
    ElTreeItem,
    ElTreeNodeDef,
    CodeBlock,
    DocsExample,
    DocsPager,
    DocsSnippet,
    PropsTable,
  ],
  templateUrl: './tree-doc.html',
  styleUrl: './page.scss',
  styles: `
    .tree-scroll {
      max-height: 16rem;
    }
  `,
})
export class TreeDocPage {
  protected readonly installTab = signal('cli');

  protected readonly open = signal<string[]>(['src', 'src/ui']);
  protected readonly file = signal('nothing yet');
  protected readonly shareOpen = signal<string[]>(['contracts']);
  protected readonly shared = signal<string[]>(['harbour']);
  protected readonly actionOpen = signal<string[]>(['uploads']);
  protected readonly last = signal('none');

  protected readonly drive = signal<ElTreeNode[]>([
    { id: 'billing', label: 'Billing', icon: 'folder', hasChildren: true },
    { id: 'support', label: 'Support', icon: 'folder', hasChildren: true },
  ]);
  protected readonly driveOpen = signal<string[]>([]);
  protected readonly loading = signal<string[]>([]);

  /** 24 months with 200 invoices each. */
  protected readonly years: ElTreeNode[] = Array.from({ length: 24 }, (_, m) => ({
    id: `month-${m}`,
    label: `${MONTHS[m % 6]} ${2023 + Math.floor(m / 6)}`,
    children: Array.from({ length: 200 }, (_, i) => ({
      id: `invoice-${m}-${i}`,
      label: `INV-${10_000 + m * 200 + i}`,
    })),
  }));
  protected readonly yearsOpen = signal<string[]>(['month-0']);

  protected readonly addCode = `npx @ng-elemental/cli add tree`;

  protected readonly manualDepsCode = `npx @ng-elemental/cli add icon checkbox button`;

  protected readonly manualFilesCode = `ui/tree/tree.ts
ui/tree/tree.html
ui/tree/tree.scss
ui/tree/tree-item.ts
ui/tree/tree-item.html
ui/tree/tree-item.scss
ui/tree/tree-node-def.ts
ui/tree/tree-utils.ts
ui/tree/tree-virtual.ts
ui/tree/tree.token.ts`;

  protected readonly importSnippet = `import { ElTree, ElTreeItem } from './ui/tree/tree';`;

  protected readonly usageSnippet = `<el-tree [(expanded)]="open" (activated)="show($event)" ariaLabel="Project files">
  <el-tree-item value="src" label="src">
    <el-tree-item value="src/app.ts" label="app.ts" />
  </el-tree-item>
  <el-tree-item value="README.md" label="README.md" />
</el-tree>

// component
open = signal<string[]>(['src']);`;

  protected readonly heroCode = `<el-tree [(expanded)]="open" (activated)="file.set($event)" ariaLabel="Project files">
  <el-tree-item value="src" label="src">
    <el-icon elTreeLeading name="folder" />
    <el-tree-item value="src/app.ts" label="app.ts">
      <el-icon elTreeLeading name="file-code" />
    </el-tree-item>
    <el-tree-item value="src/ui" label="ui">
      <el-icon elTreeLeading name="folder" />
      <el-tree-item value="src/ui/button.ts" label="button.ts">
        <el-icon elTreeLeading name="file-code" />
      </el-tree-item>
    </el-tree-item>
  </el-tree-item>
  <el-tree-item value="README.md" label="README.md">
    <el-icon elTreeLeading name="file" />
  </el-tree-item>
</el-tree>`;

  protected readonly checkCode = `<el-tree checkbox [(expanded)]="shareOpen" [(checked)]="shared" ariaLabel="Files to share">
  <el-tree-item value="contracts" label="Contracts">
    <el-icon elTreeLeading name="folder" />
    <el-tree-item value="harbour" label="harbour-pike.pdf"><el-icon elTreeLeading name="file" /></el-tree-item>
    <el-tree-item value="lumen" label="lumen-physio.pdf"><el-icon elTreeLeading name="file" /></el-tree-item>
  </el-tree-item>
  <el-tree-item value="prices" label="prices-2027.xlsx"><el-icon elTreeLeading name="file" /></el-tree-item>
</el-tree>`;

  protected readonly actionCode = `<el-tree-item value="uploads" label="Uploads">
  <el-icon elTreeLeading name="folder" />
  <el-badge elTreeMeta content="2 new" size="sm" color="neutral" />
  <el-tree-item value="scan-1" label="scan-1.pdf">
    <el-icon elTreeLeading name="file" />
    <el-button
      elTreeActions
      variant="ghost"
      size="sm"
      iconStart="trash"
      ariaLabel="Delete scan-1.pdf"
      (click)="remove('scan-1')"
    />
  </el-tree-item>
</el-tree-item>`;

  protected readonly lazyCode = `<el-tree
  [nodes]="drive()"
  [(expanded)]="driveOpen"
  [loadingIds]="loading()"
  (loadChildren)="load($event)"
  ariaLabel="Team drive"
/>

// component
drive = signal<ElTreeNode[]>([
  { id: 'billing', label: 'Billing', icon: 'folder', hasChildren: true },
  { id: 'support', label: 'Support', icon: 'folder', hasChildren: true },
]);
driveOpen = signal<string[]>([]);
loading = signal<string[]>([]);

async load(node: ElTreeNode): Promise<void> {
  this.loading.update((ids) => [...ids, node.id]);
  const children = await this.files.in(node.id);
  this.drive.update((nodes) =>
    nodes.map((item) => (item.id === node.id ? { ...item, children } : item)),
  );
  this.loading.update((ids) => ids.filter((id) => id !== node.id));
}`;

  protected readonly virtualCode = `<el-tree
  virtual
  style="max-height: 16rem"
  [nodes]="years"
  [(expanded)]="open"
  ariaLabel="Invoices by month"
>
  <ng-template elTreeNodeDef let-node>{{ node.label }}</ng-template>
</el-tree>`;

  protected readonly scopedTokensCode = `.file-panel {
  --el-color-hover: var(--el-color-surface-container);
}`;

  protected readonly treeProps: PropDefinition[] = [
    {
      name: 'expanded',
      type: 'string[]',
      default: '[]',
      description: 'Values of the open items. Bind [(expanded)].',
    },
    {
      name: 'ariaLabel',
      type: 'string',
      default: '—',
      description: 'Name of the tree for screen readers.',
    },
    {
      name: 'checkbox',
      type: 'boolean',
      default: 'false',
      description: 'A check box on every row.',
    },
    {
      name: 'checked',
      type: 'string[]',
      default: '[]',
      description: 'Checked values. A whole folder is one value. Bind [(checked)].',
    },
    {
      name: 'nodes',
      type: 'ElTreeNode[]',
      default: '[]',
      description:
        'Data instead of written items: id, label, icon, children, hasChildren, hasMore, disabled.',
    },
    {
      name: 'loadingIds',
      type: 'string[]',
      default: '[]',
      description: 'Ids whose children are being loaded. Use __root for the top level.',
    },
    {
      name: 'hasMore',
      type: 'boolean',
      default: 'false',
      description: 'A "Load more" button at the end of the top level, with nodes.',
    },
    {
      name: 'virtual',
      type: 'boolean',
      default: 'false',
      description: 'Draws only the rows in view. Needs nodes and a height.',
    },
    {
      name: 'itemHeight',
      type: 'number',
      default: '36',
      description: 'Row height in pixels, with virtual.',
    },
    {
      name: 'overscan',
      type: 'number',
      default: '5',
      description: 'Extra rows above and below the visible ones, with virtual.',
    },
    {
      name: 'appearance',
      type: "'plain' | 'outlined'",
      default: "'plain'",
      description: 'outlined draws a border around the tree.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Row padding and text size.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off every item.',
    },
  ];

  protected readonly itemProps: PropDefinition[] = [
    {
      name: 'value',
      type: 'string',
      default: 'required',
      description: 'Identifies the item in expanded and checked.',
    },
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Text of the row.',
    },
    {
      name: 'icon',
      type: 'string | ElIconData',
      default: "''",
      description: 'Icon object or name, when nothing is in elTreeLeading.',
    },
    {
      name: 'hasChildren',
      type: 'boolean',
      default: 'false',
      description: 'Shows the arrow before there are children.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Turns off this item.',
    },
  ];

  protected readonly outputs: PropDefinition[] = [
    {
      name: 'activated',
      type: 'string',
      default: '—',
      description: 'Value of the item that was clicked or entered.',
    },
    {
      name: 'loadChildren',
      type: 'ElTreeNode',
      default: '—',
      description: 'An item with hasChildren and no children was opened.',
    },
    {
      name: 'loadMore',
      type: 'ElTreeNode | null',
      default: '—',
      description: '"Load more" was pressed. null is the top level.',
    },
  ];

  /** Stands in for a request. */
  protected load(node: ElTreeNode): void {
    this.loading.update((ids) => [...ids, node.id]);
    setTimeout(() => {
      const children = ['January', 'February'].map((month) => ({
        id: `${node.id}-${month}`,
        label: `${node.label.toLowerCase()}-${month.toLowerCase()}.csv`,
        icon: 'file',
      }));
      this.drive.update((nodes) =>
        nodes.map((item) => (item.id === node.id ? { ...item, children } : item)),
      );
      this.loading.update((ids) => ids.filter((id) => id !== node.id));
    }, 700);
  }
}
