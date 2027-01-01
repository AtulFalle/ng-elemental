import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { ElButton } from '../button/button';
import { ElTreeItem } from './tree-item';
import { ElTreeNodeDef, type ElTreeNodeContext } from './tree-node-def';
import {
  EL_TREE,
  type ElTreeAppearance,
  type ElTreeContext,
  type ElTreeSize,
} from './tree.token';
import {
  buildTreeIndex,
  checkState as nodeCheckState,
  findNode,
  flattenVisible,
  nodeHasChildren,
  toggleChecked as toggleCheckedIds,
  toggleExpanded as toggleExpandedIds,
  type ElTreeCheckState,
  type ElTreeNode,
  type ElTreeVisibleRow,
} from './tree-utils';
import { treeVirtualWindow } from './tree-virtual';

export type { ElTreeAppearance, ElTreeSize } from './tree.token';
export type { ElTreeCheckState, ElTreeNode, ElTreeVisibleRow } from './tree-utils';
export { ElTreeItem } from './tree-item';
export { ElTreeNodeDef, type ElTreeNodeContext } from './tree-node-def';

@Component({
  selector: 'el-tree',
  imports: [ElButton, ElTreeItem],
  templateUrl: './tree.html',
  styleUrl: './tree.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_TREE, useExisting: ElTree }],
  host: {
    class: 'el-tree-host',
    role: 'tree',
    '[class.el-tree-host--virtual]': 'virtual()',
    '[class.el-tree-host--disabled]': 'disabled()',
    '[attr.aria-label]': 'ariaLabel() || null',
    '[attr.aria-multiselectable]': 'checkbox() ? true : null',
    '[attr.aria-disabled]': 'disabled() ? true : null',
    '(scroll)': 'onHostScroll($event)',
  },
})
export class ElTree implements ElTreeContext {
  readonly appearance = input<ElTreeAppearance>('plain');
  readonly size = input<ElTreeSize>('md');
  readonly ariaLabel = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly checkbox = input(false, { transform: booleanAttribute });
  readonly virtual = input(false, { transform: booleanAttribute });
  readonly hasMore = input(false, { transform: booleanAttribute });
  readonly nodes = input<readonly ElTreeNode[]>([]);
  readonly loadingIds = input<readonly string[]>([]);
  /**
   * The whole tree that check states are worked out against, when `nodes` shows only part
   * of it (a filtered tree, as in `el-tree-select`). Without it, `nodes` is used.
   */
  readonly checkNodes = input<readonly ElTreeNode[] | null>(null);
  /**
   * The selected node ids, for a tree that picks a value (`el-tree-select`). When set,
   * `aria-selected` follows it instead of the focused node.
   */
  readonly selected = input<readonly string[] | null>(null);
  readonly itemHeight = input(36, { transform: numberAttribute });
  readonly overscan = input(5, { transform: numberAttribute });

  readonly expanded = model<string[]>([]);
  readonly checked = model<string[]>([]);

  readonly loadChildren = output<ElTreeNode>();
  readonly loadMore = output<ElTreeNode | null>();
  readonly activated = output<string>();

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly itemDef = contentChild(ElTreeNodeDef);
  private readonly rootItems = contentChildren(ElTreeItem);
  private readonly projectedItems = contentChildren(ElTreeItem, {
    descendants: true,
  });
  private readonly viewItems = viewChildren(ElTreeItem);

  private readonly scrollTop = signal(0);
  private readonly viewportHeight = signal(0);
  private readonly activeId = signal('');
  private resizeObserver: ResizeObserver | null = null;
  private typeahead = '';
  private typeaheadTimer: ReturnType<typeof setTimeout> | null = null;
  private watchedHost: HTMLElement | null = null;

  protected readonly dataMode = computed(
    () => this.virtual() || this.nodes().length > 0,
  );

  protected readonly sourceNodes = computed((): readonly ElTreeNode[] => {
    if (this.dataMode()) {
      return this.nodes();
    }
    return this.rootItems()
      .map((item) => item.toNode())
      .filter((node) => node.id);
  });

  protected readonly treeIndex = computed(() =>
    buildTreeIndex(this.sourceNodes()),
  );

  private readonly checkSource = computed(
    (): readonly ElTreeNode[] => this.checkNodes() ?? this.sourceNodes(),
  );

  private readonly checkIndex = computed(() =>
    this.checkNodes() ? buildTreeIndex(this.checkSource()) : this.treeIndex(),
  );

  private readonly selectedSet = computed(() => {
    const ids = this.selected();
    return ids ? new Set(ids) : null;
  });

  protected readonly flattened = computed(() =>
    flattenVisible(this.sourceNodes(), this.expanded(), {
      rootHasMore: this.hasMore() && this.dataMode(),
    }),
  );

  protected readonly virtualWindow = computed(() =>
    treeVirtualWindow({
      scrollTop: this.scrollTop(),
      viewportHeight: this.viewportHeight(),
      itemCount: this.flattened().length,
      itemHeight: this.itemHeight(),
      overscan: this.overscan(),
    }),
  );

  protected readonly visibleRows = computed((): ElTreeVisibleRow[] => {
    const rows = this.flattened();
    if (!this.virtual() || !this.dataMode()) {
      return rows;
    }
    const win = this.virtualWindow();
    return rows.slice(win.start, win.end);
  });

  protected readonly visibleNodeIds = computed(() =>
    this.flattened()
      .filter((row) => row.kind === 'node')
      .map((row) => row.id),
  );

  readonly nodeTemplate = computed(
    () => this.itemDef()?.template ?? null,
  );

  protected readonly loadingSet = computed(() => new Set(this.loadingIds()));

  protected readonly rootClass = computed(() => ({
    'el-tree': true,
    [`el-tree--${this.appearance()}`]: true,
    [`el-tree--${this.size()}`]: true,
    'el-tree--virtual': this.virtual(),
    'el-tree--checkbox': this.checkbox(),
    'el-tree--disabled': this.disabled(),
  }));

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.disconnectViewport();
      if (this.typeaheadTimer) {
        clearTimeout(this.typeaheadTimer);
      }
    });

    afterRenderEffect(() => {
      if (!this.virtual() || !this.dataMode()) {
        this.disconnectViewport();
        return;
      }
      const el = this.host.nativeElement;
      this.attachViewport(el);
      this.viewportHeight.set(el.clientHeight);
      this.scrollTop.set(el.scrollTop);
    });
  }

  isExpanded(id: string): boolean {
    return this.expanded().includes(id);
  }

  isActive(id: string): boolean {
    const active = this.activeId();
    if (active && this.visibleNodeIds().includes(active)) {
      return active === id;
    }
    return this.firstEnabledId() === id;
  }

  /** Until a node gets focus, the Tab stop is the first node that is not disabled. */
  private readonly firstEnabledId = computed(() => {
    const ids = this.visibleNodeIds();
    const byId = this.treeIndex().byId;
    return ids.find((id) => !byId.get(id)?.disabled) ?? ids[0] ?? '';
  });

  isLoading(id: string): boolean {
    return this.loadingSet().has(id);
  }

  isItemDisabled(itemDisabled: boolean): boolean {
    return this.disabled() || itemDisabled;
  }

  checkState(id: string): ElTreeCheckState {
    if (!this.checkbox()) {
      return 'unchecked';
    }
    return nodeCheckState(id, this.checked(), this.checkIndex());
  }

  nodeContext(
    id: string,
    level: number,
    index: number,
    last: boolean,
  ): ElTreeNodeContext | null {
    const node = findNode(this.sourceNodes(), id);
    if (!node) {
      return null;
    }
    return { $implicit: node, node, level, index, last };
  }

  toggleExpanded(id: string): void {
    if (this.disabled()) {
      return;
    }
    const node = findNode(this.sourceNodes(), id);
    if (!node || node.disabled) {
      return;
    }
    const wasOpen = this.isExpanded(id);
    this.expanded.set(toggleExpandedIds(this.expanded(), id));
    if (
      !wasOpen &&
      nodeHasChildren(node) &&
      !(node.children?.length) &&
      !this.isLoading(id)
    ) {
      this.loadChildren.emit(node);
    }
  }

  toggleChecked(id: string): void {
    if (this.disabled() || !this.checkbox()) {
      return;
    }
    this.checked.set(toggleCheckedIds(this.checked(), id, this.checkSource()));
  }

  /** `true` or `false` when `selected` is set, otherwise `null`. */
  isSelected(id: string): boolean | null {
    const set = this.selectedSet();
    return set ? set.has(id) : null;
  }

  /** Moves focus to the node with this id, if it is visible. */
  focusNode(id: string): void {
    if (this.visibleNodeIds().includes(id)) {
      this.focusRow(id);
    }
  }

  activate(id: string): void {
    if (this.disabled()) {
      return;
    }
    const node = findNode(this.sourceNodes(), id);
    if (node?.disabled) {
      return;
    }
    this.setActive(id);
    this.activated.emit(id);
  }

  setActive(id: string): void {
    if (this.disabled()) {
      return;
    }
    this.activeId.set(id);
  }

  onItemKeydown(event: KeyboardEvent, id: string): void {
    if (this.disabled()) {
      return;
    }

    const ids = this.visibleNodeIds();
    const current = ids.indexOf(id);
    const node = findNode(this.sourceNodes(), id);
    const parentId = this.treeIndex().parentId.get(id) ?? null;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        this.focusAt(ids, current + 1);
        return;
      }
      case 'ArrowUp': {
        event.preventDefault();
        this.focusAt(ids, current - 1);
        return;
      }
      case 'Home': {
        event.preventDefault();
        this.focusAt(ids, 0);
        return;
      }
      case 'End': {
        event.preventDefault();
        this.focusAt(ids, ids.length - 1);
        return;
      }
      case 'ArrowRight': {
        event.preventDefault();
        if (node && nodeHasChildren(node) && !this.isExpanded(id)) {
          this.toggleExpanded(id);
          return;
        }
        const children = this.treeIndex().children.get(id) ?? [];
        const firstVisible = children.find((child) => ids.includes(child));
        if (firstVisible) {
          this.focusRow(firstVisible);
        }
        return;
      }
      case 'ArrowLeft': {
        event.preventDefault();
        if (node && nodeHasChildren(node) && this.isExpanded(id)) {
          this.toggleExpanded(id);
          return;
        }
        if (parentId) {
          this.focusRow(parentId);
        }
        return;
      }
      case 'Enter': {
        event.preventDefault();
        this.activate(id);
        return;
      }
      case ' ': {
        const target = event.target;
        if (target instanceof Element && target.closest('el-checkbox')) {
          return;
        }
        event.preventDefault();
        if (this.checkbox()) {
          this.toggleChecked(id);
          return;
        }
        this.activate(id);
        return;
      }
      case '*': {
        event.preventDefault();
        this.expandSiblings(id, parentId);
        return;
      }
      default:
        if (
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          this.typeAhead(event.key, ids, current);
        }
        return;
    }
  }

  requestLoadMore(parent: ElTreeNode | null): void {
    if (this.disabled()) {
      return;
    }
    this.loadMore.emit(parent);
  }

  protected isRowLoading(row: ElTreeVisibleRow): boolean {
    if (!row.parentId) {
      return this.loadingSet().has('__root');
    }
    return this.loadingSet().has(row.parentId);
  }

  protected onLoadMoreClick(row: ElTreeVisibleRow): void {
    this.requestLoadMore(row.node);
  }

  protected onHostScroll(event: Event): void {
    if (!this.virtual()) {
      return;
    }
    const el = event.target;
    if (!(el instanceof HTMLElement)) {
      return;
    }
    this.scrollTop.set(el.scrollTop);
  }

  private focusAt(ids: readonly string[], index: number): void {
    if (ids.length === 0) {
      return;
    }
    const next = Math.max(0, Math.min(ids.length - 1, index));
    this.focusRow(ids[next]);
  }

  private findItem(id: string): ElTreeItem | undefined {
    return (
      this.viewItems().find((item) => item.value() === id) ??
      this.projectedItems().find((item) => item.value() === id)
    );
  }

  private focusRow(id: string): void {
    this.setActive(id);
    const match = this.findItem(id);
    if (match) {
      match.focus();
      return;
    }
    // A virtual tree only renders the rows near the viewport: scroll to the row, then focus it.
    if (!this.virtual() || !this.dataMode()) {
      return;
    }
    const index = this.flattened().findIndex((row) => row.id === id);
    if (index < 0) {
      return;
    }
    const el = this.host.nativeElement;
    const height = this.itemHeight();
    const top = index * height;
    el.scrollTop =
      top < el.scrollTop ? top : Math.max(0, top - el.clientHeight + height);
    this.scrollTop.set(el.scrollTop);
    afterNextRender(() => this.findItem(id)?.focus(), {
      injector: this.injector,
    });
  }

  /** `*` expands every sibling of the focused node, as in the ARIA tree pattern. */
  private expandSiblings(id: string, parentId: string | null): void {
    const index = this.treeIndex();
    const siblings = parentId
      ? (index.children.get(parentId) ?? [])
      : index.roots;
    const closed = siblings.filter((sibling) => {
      const node = index.byId.get(sibling);
      return (
        !!node &&
        !node.disabled &&
        nodeHasChildren(node) &&
        !this.isExpanded(sibling)
      );
    });
    if (closed.length === 0 || this.disabled()) {
      return;
    }
    this.expanded.set([...this.expanded(), ...closed]);
    for (const sibling of closed) {
      const node = index.byId.get(sibling);
      if (node && !node.children?.length && !this.isLoading(sibling)) {
        this.loadChildren.emit(node);
      }
    }
    this.setActive(id);
  }

  /**
   * Typing moves focus to the next node whose name starts with the typed
   * text. Pressing one letter again moves on to the next match.
   */
  private typeAhead(key: string, ids: readonly string[], current: number): void {
    if (key === ' ' || ids.length === 0) {
      return;
    }
    if (this.typeaheadTimer) {
      clearTimeout(this.typeaheadTimer);
    }
    this.typeaheadTimer = setTimeout(() => {
      this.typeahead = '';
      this.typeaheadTimer = null;
    }, 500);
    this.typeahead += key.toLocaleLowerCase();
    const repeated = [...this.typeahead].every(
      (char) => char === this.typeahead[0],
    );
    const query = repeated ? this.typeahead[0] : this.typeahead;
    const start = repeated || this.typeahead.length === 1 ? current + 1 : current;
    for (let step = 0; step < ids.length; step++) {
      const candidate = ids[(start + step) % ids.length];
      if (this.nodeName(candidate).startsWith(query)) {
        this.focusRow(candidate);
        return;
      }
    }
  }

  private nodeName(id: string): string {
    const label =
      this.treeIndex().byId.get(id)?.label || this.findItem(id)?.text() || '';
    return label.trim().toLocaleLowerCase();
  }

  private attachViewport(el: HTMLElement): void {
    if (this.watchedHost === el) {
      return;
    }
    this.disconnectViewport();
    this.watchedHost = el;
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    this.resizeObserver = new ResizeObserver(() => {
      this.viewportHeight.set(el.clientHeight);
    });
    this.resizeObserver.observe(el);
  }

  private disconnectViewport(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.watchedHost = null;
  }
}
