import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn } from 'storybook/test';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElBadge } from '../badge/badge';
import { ElButton } from '../button/button';
import { ElIcon } from '../icon/icon';
import { ElMenu } from '../menu/menu';
import { ElMenuItem } from '../menu/menu-item';
import { ElMenuPanel } from '../menu/menu-panel';
import { ElMenuSeparator } from '../menu/menu-separator';
import { ElMenuTrigger } from '../menu/menu-trigger';
import { ElTree, ElTreeNodeDef, type ElTreeNode } from './tree';
import { ElTreeItem } from './tree-item';

const TREE_IMPORTS = [ElTree, ElTreeItem, ElIcon, ElButton];
const SLOT_IMPORTS = [...TREE_IMPORTS, ElBadge];
const MENU_IMPORTS = [
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuSeparator,
  ElMenuTrigger,
];

const meta: Meta<ElTree> = {
  title: 'Components/Tree',
  component: ElTree,
  argTypes: {
    appearance: {
      control: 'select',
      options: ['outlined', 'plain'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    checkbox: { control: 'boolean' },
  },
  args: {
    appearance: 'plain',
    size: 'md',
    checkbox: false,
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: TREE_IMPORTS },
    template: `
      <el-tree
        [appearance]="appearance"
        [size]="size"
        [checkbox]="checkbox"
        ariaLabel="Project files"
        style="max-width: 22rem"
      >
        <el-tree-item value="src" label="src">
          <el-icon elTreeLeading name="folder" />
          <el-tree-item value="app" label="app">
            <el-icon elTreeLeading name="folder" />
            <el-tree-item value="app-ts" label="app.ts">
              <el-icon elTreeLeading name="file-code" />
            </el-tree-item>
            <el-tree-item value="app-html" label="app.html">
              <el-icon elTreeLeading name="file-code" />
            </el-tree-item>
          </el-tree-item>
        </el-tree-item>
        <el-tree-item value="readme" label="README.md">
          <el-icon elTreeLeading name="file-text" />
        </el-tree-item>
      </el-tree>
    `,
  }),
};

export default meta;
type Story = StoryObj<ElTree>;

export const Default: Story = {};

const activated = fn();
const removed = fn();

/** An event in a nested item is about that item, not about the ones around it. */
export const NestedEvents: Story = {
  render: () => ({
    props: { open: ['src'], activated, removed },
    moduleMetadata: { imports: TREE_IMPORTS },
    template: `
      <el-tree [(expanded)]="open" (activated)="activated($event)" ariaLabel="Files" style="max-width: 20rem">
        <el-tree-item value="src" label="src">
          <el-tree-item value="app" label="app.ts" />
          <el-tree-item value="main" label="main.ts">
            <el-button elTreeActions size="sm" variant="ghost" (click)="removed()">Delete</el-button>
          </el-tree-item>
        </el-tree-item>
        <el-tree-item value="readme" label="README.md" />
      </el-tree>
    `,
  }),
  play: async ({ canvas, userEvent }) => {
    activated.mockClear();
    removed.mockClear();
    await userEvent.click(canvas.getByText('app.ts'));
    await expect(activated.mock.calls).toEqual([['app']]);

    const item = (name: RegExp) => canvas.getByRole('treeitem', { name });
    item(/^app\.ts/).focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(item(/^main\.ts/)).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(activated.mock.calls).toEqual([['app'], ['main']]);

    canvas.getByRole('button', { name: 'Delete' }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(removed).toHaveBeenCalledOnce();
    await expect(activated).toHaveBeenCalledTimes(2);
  },
};

export const WithActions: Story = {
  render: () => ({
    moduleMetadata: { imports: [...TREE_IMPORTS, ...MENU_IMPORTS] },
    template: `
      <el-tree ariaLabel="Workspace files" style="max-width: 24rem">
        <el-tree-item value="src" label="src">
          <el-icon elTreeLeading name="folder" />
          <el-menu elTreeActions ariaLabel="src actions">
            <el-button
              elMenuTrigger
              variant="ghost"
              size="sm"
              iconStart="more-vertical"
              ariaLabel="src actions"
            />
            <el-menu-panel>
              <el-menu-item icon="file">New file</el-menu-item>
              <el-menu-item icon="folder-plus">New folder</el-menu-item>
              <el-menu-separator />
              <el-menu-item variant="danger" icon="trash">Delete</el-menu-item>
            </el-menu-panel>
          </el-menu>
          <el-tree-item value="app-ts" label="app.ts">
            <el-icon elTreeLeading name="file-code" />
            <el-menu elTreeActions ariaLabel="app.ts actions">
              <el-button
                elMenuTrigger
                variant="ghost"
                size="sm"
                iconStart="more-vertical"
                ariaLabel="app.ts actions"
              />
              <el-menu-panel>
                <el-menu-item icon="folder-open">Open</el-menu-item>
                <el-menu-item icon="download">Download</el-menu-item>
                <el-menu-separator />
                <el-menu-item variant="danger" icon="trash">Delete</el-menu-item>
              </el-menu-panel>
            </el-menu>
          </el-tree-item>
        </el-tree-item>
      </el-tree>
    `,
  }),
};

export const WithSlots: Story = {
  render: () => ({
    moduleMetadata: { imports: SLOT_IMPORTS },
    template: `
      <el-tree ariaLabel="Service health" style="max-width: 28rem">
        <el-tree-item value="prod" label="production">
          <el-icon elTreeLeading name="folder-open" />
          <el-badge
            elTreeMeta
            [count]="2"
            size="sm"
            color="error"
            ariaLabel="2 unhealthy services"
          />
          <el-tree-item value="api" label="api-gateway">
            <el-badge
              elTreeLeading
              [count]="3"
              size="sm"
              color="error"
              ariaLabel="3 failing checks"
            >
              <el-icon name="server" />
            </el-badge>
            <el-badge elTreeMeta content="Disconnected" size="sm" color="error" />
            <el-icon
              elTreeMeta
              name="unlink"
              size="sm"
              [decorative]="false"
              label="No network"
            />
          </el-tree-item>
          <el-tree-item value="checkout" label="checkout-api">
            <el-icon elTreeLeading name="server" />
            <el-icon elTreeLeading name="lock" />
            <el-badge elTreeMeta content="Broken" size="sm" color="warning" />
            <el-icon
              elTreeMeta
              name="warning"
              size="sm"
              [decorative]="false"
              label="Broken upstream"
            />
          </el-tree-item>
          <el-tree-item value="workers" label="workers">
            <el-icon elTreeLeading name="settings" />
            <el-badge
              elTreeMeta
              [count]="12"
              size="sm"
              color="neutral"
              ariaLabel="12 jobs"
            />
            <el-badge elTreeMeta content="Live" size="sm" color="success" />
            <el-icon
              elTreeMeta
              name="circle-check"
              size="sm"
              [decorative]="false"
              label="Healthy"
            />
          </el-tree-item>
        </el-tree-item>
      </el-tree>
    `,
  }),
};

@Component({
  selector: 'el-tree-checkbox-story-host',
  imports: [ElTree, ElTreeItem, ElIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-tree
      checkbox
      [(expanded)]="expanded"
      [(checked)]="checked"
      ariaLabel="Files to share"
      style="max-width: 22rem"
    >
      <el-tree-item value="docs" label="Documents">
        <el-icon elTreeLeading name="folder" />
        <el-tree-item value="q3" label="Q3-report.pdf">
          <el-icon elTreeLeading name="file" />
        </el-tree-item>
        <el-tree-item value="contract" label="Contract.pdf">
          <el-icon elTreeLeading name="file" />
        </el-tree-item>
      </el-tree-item>
      <el-tree-item value="photos" label="Photos">
        <el-icon elTreeLeading name="folder" />
        <el-tree-item value="headshot" label="headshot.jpg">
          <el-icon elTreeLeading name="image" />
        </el-tree-item>
      </el-tree-item>
    </el-tree>
  `,
})
class TreeCheckboxStoryHost {
  protected readonly expanded = signal(['docs']);
  protected readonly checked = signal<string[]>([]);
}

export const Checkbox: Story = {
  render: () => ({
    moduleMetadata: { imports: [TreeCheckboxStoryHost] },
    template: `<el-tree-checkbox-story-host />`,
  }),
};

function photoLibrary(): ElTreeNode[] {
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return Array.from({ length: 18 }, (_, i) => ({
    id: `album-${i}`,
    label: `${months[i % 12]} ${i < 12 ? 2025 : 2026}`,
    icon: 'folder',
    children: Array.from({ length: 8 }, (__, j) => ({
      id: `img-${i}-${j}`,
      label: `IMG_${String(i * 8 + j + 1).padStart(4, '0')}.jpg`,
      icon: 'image',
    })),
  }));
}

@Component({
  selector: 'el-tree-virtual-story-host',
  imports: [ElTree, ElTreeNodeDef, ElIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-tree
      virtual
      [nodes]="nodes"
      [(expanded)]="expanded"
      [itemHeight]="36"
      ariaLabel="Photo library"
      style="max-height: 16rem; max-width: 24rem"
    >
      <ng-template elTreeNodeDef let-node>
        <el-icon [name]="node.icon ?? 'file'" size="sm" />
        {{ node.label }}
      </ng-template>
    </el-tree>
  `,
})
class TreeVirtualStoryHost {
  protected readonly nodes = photoLibrary();
  protected readonly expanded = signal(['album-0']);
}

export const Virtual: Story = {
  render: () => ({
    moduleMetadata: { imports: [TreeVirtualStoryHost] },
    template: `<el-tree-virtual-story-host />`,
  }),
};

@Component({
  selector: 'el-tree-lazy-story-host',
  imports: [ElTree, ElTreeNodeDef, ElIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <el-tree
      [nodes]="nodes()"
      [loadingIds]="loadingIds()"
      [(expanded)]="expanded"
      (loadChildren)="onLoadChildren($event)"
      (loadMore)="onLoadMore($event)"
      ariaLabel="Team Drive"
      style="max-width: 22rem"
    >
      <ng-template elTreeNodeDef let-node>
        <el-icon [name]="node.icon ?? 'folder'" size="sm" />
        {{ node.label }}
      </ng-template>
    </el-tree>
  `,
})
class TreeLazyStoryHost {
  protected readonly expanded = signal<string[]>(['archive']);
  protected readonly loadingIds = signal<string[]>([]);
  protected readonly nodes = signal<ElTreeNode[]>([
    { id: 'eng', label: 'Engineering', icon: 'folder', hasChildren: true },
    { id: 'design', label: 'Design', icon: 'folder', hasChildren: true },
    {
      id: 'archive',
      label: 'Archive',
      icon: 'folder',
      hasMore: true,
      children: [
        { id: 'q4', label: 'Q4-2025.zip', icon: 'file-archive' },
        { id: 'q3', label: 'Q3-2025.zip', icon: 'file-archive' },
      ],
    },
  ]);

  protected onLoadChildren(node: ElTreeNode): void {
    this.loadingIds.update((ids) => [...ids, node.id]);
    window.setTimeout(() => {
      this.nodes.update((list) =>
        list.map((item) =>
          item.id === node.id
            ? {
                ...item,
                children: [
                  { id: `${node.id}-src`, label: 'src', icon: 'folder' },
                  { id: `${node.id}-readme`, label: 'README.md', icon: 'file-text' },
                ],
              }
            : item,
        ),
      );
      this.loadingIds.update((ids) => ids.filter((id) => id !== node.id));
    }, 600);
  }

  protected onLoadMore(parent: ElTreeNode | null): void {
    if (!parent) {
      return;
    }
    this.loadingIds.update((ids) => [...ids, parent.id]);
    window.setTimeout(() => {
      this.nodes.update((list) =>
        list.map((item) =>
          item.id === parent.id
            ? {
                ...item,
                hasMore: false,
                children: [
                  ...(item.children ?? []),
                  { id: 'q2', label: 'Q2-2025.zip', icon: 'file-archive' },
                ],
              }
            : item,
        ),
      );
      this.loadingIds.update((ids) => ids.filter((id) => id !== parent.id));
    }, 500);
  }
}

export const LazyLoad: Story = {
  render: () => ({
    moduleMetadata: { imports: [TreeLazyStoryHost] },
    template: `<el-tree-lazy-story-host />`,
  }),
};

export const Interactions: Story = {
  name: 'Interactions',
  tags: ['!test'],
  render: () => ({
    moduleMetadata: { imports: [TreeCheckboxStoryHost, TREE_IMPORTS] },
    template: `
      <div style="display:grid;gap:1.5rem;max-width:24rem">
        <el-tree-checkbox-story-host />
        <el-tree ariaLabel="Keyboard tree" style="max-width:22rem">
          <el-tree-item value="src" label="src">
            <el-icon elTreeLeading name="folder" />
            <el-tree-item value="app-ts" label="app.ts">
              <el-icon elTreeLeading name="file-code" />
            </el-tree-item>
          </el-tree-item>
        </el-tree>
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const tree = canvas.getByRole('tree', { name: 'Keyboard tree' });
    const checkboxTree = canvas.getByRole('tree', { name: 'Files to share' });
    const src = canvas.getAllByRole('treeitem', { name: /^src$/i })[0];

    await step('Tree exposes treeitem roles and expands with keyboard', async () => {
      src.focus();
      await expect(src).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(src).toHaveAttribute('aria-expanded', 'true');
    });

    await step('Checkbox tree toggles with Space', async () => {
      const report = canvas.getByRole('treeitem', { name: /Q3-report\.pdf/i });
      report.focus();
      await userEvent.keyboard(' ');
      const checkbox = report.querySelector('input[type="checkbox"]');
      await expect(checkbox).toBeChecked();
      await expect(checkboxTree).toHaveAttribute('aria-multiselectable', 'true');
    });

    await step('Tree region is labelled', async () => {
      await expect(tree).toHaveAttribute('aria-label', 'Keyboard tree');
    });
  },
};

/** ARIA tree pattern checks: Tab stop, type-ahead, `*`, set size and focus in a virtual tree. */
export const KeyboardPattern: Story = {
  name: 'Keyboard pattern',
  render: () => ({
    moduleMetadata: { imports: [TREE_IMPORTS, TreeVirtualStoryHost] },
    template: `
      <div style="display:grid;gap:1.5rem;max-width:24rem">
        <el-tree ariaLabel="Release notes">
          <el-tree-item value="archived" label="Archived" disabled />
          <el-tree-item value="v2" label="Version 2">
            <el-tree-item value="v2-0" label="2.0.0" />
            <el-tree-item value="v2-1" label="2.1.0" />
          </el-tree-item>
          <el-tree-item value="v1" label="Version 1">
            <el-tree-item value="v1-0" label="1.0.0" />
          </el-tree-item>
          <el-tree-item value="drafts" label="Drafts" />
        </el-tree>
        <el-tree-virtual-story-host />
      </div>
    `,
  }),
  play: async ({ canvas, userEvent, step }) => {
    const archived = canvas.getByRole('treeitem', { name: 'Archived' });
    const v2 = canvas.getByRole('treeitem', { name: /^Version 2/ });
    const v1 = canvas.getByRole('treeitem', { name: /^Version 1/ });
    const drafts = canvas.getByRole('treeitem', { name: 'Drafts' });

    await step('Tab skips a disabled first node', async () => {
      await expect(archived).toHaveAttribute('tabindex', '-1');
      await expect(v2).toHaveAttribute('tabindex', '0');
      await userEvent.tab();
      await expect(v2).toHaveFocus();
    });

    await step('Typing a letter moves to the next match', async () => {
      const pause = () => new Promise((done) => setTimeout(done, 600));
      await userEvent.keyboard('d');
      await expect(drafts).toHaveFocus();
      await pause();
      await userEvent.keyboard('v');
      await expect(v2).toHaveFocus();
      await userEvent.keyboard('v');
      await expect(v1).toHaveFocus();
    });

    await step('* expands every sibling', async () => {
      await userEvent.keyboard('*');
      await expect(v2).toHaveAttribute('aria-expanded', 'true');
      await expect(v1).toHaveAttribute('aria-expanded', 'true');
      await expect(v1).toHaveFocus();
    });

    const photos = canvas.getByRole('tree', { name: 'Photo library' });
    await step('Rows from data carry level, size and position', async () => {
      const first = canvas.getByRole('treeitem', { name: /January 2025/ });
      await expect(first).toHaveAttribute('aria-level', '1');
      await expect(first).toHaveAttribute('aria-setsize', '18');
      await expect(first).toHaveAttribute('aria-posinset', '1');
    });

    await step('End reaches the last row of a virtual tree', async () => {
      canvas.getByRole('treeitem', { name: /January 2025/ }).focus();
      await userEvent.keyboard('{End}');
      const last = await canvas.findByRole('treeitem', { name: /June 2026/ });
      await expect(last).toHaveFocus();
      await expect(last).toHaveAttribute('aria-posinset', '18');
      await expect(photos.scrollTop).toBeGreaterThan(0);
      await userEvent.keyboard('{Home}');
      await expect(
        await canvas.findByRole('treeitem', { name: /January 2025/ }),
      ).toHaveFocus();
    });
  },
};
