import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ElChip } from '../chip/chip';
import { ElIcon, type ElIconSize } from '../icon/icon';
import { elIconChevronDown, elIconSearch } from '../icon/icons';
import { ElTree, type ElTreeNode } from '../tree/tree';
import {
  filterTreeNodes,
  indexLabels,
  withLoadedChildren,
} from './tree-select-utils';

export type ElTreeSelectSize = 'sm' | 'md' | 'lg';
export type ElTreeSelectValue = string | string[];

/** Loads the children of a node the first time it opens. */
export type ElTreeSelectLoader = (
  node: ElTreeNode,
) => Promise<readonly ElTreeNode[]>;

/** A validation error as Angular signal forms pass it to a control. */
export interface ElTreeSelectError {
  readonly kind: string;
  readonly message?: string;
}

export type { ElTreeNode } from '../tree/tree';
export {
  filterTreeNodes,
  withLoadedChildren,
  type ElTreeSelectFilterResult,
} from './tree-select-utils';

@Component({
  selector: 'el-tree-select',
  imports: [ElChip, ElIcon, ElTree],
  templateUrl: './tree-select.html',
  styleUrl: './tree-select.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-tree-select',
    '[class.el-tree-select--sm]': 'size() === "sm"',
    '[class.el-tree-select--md]': 'size() === "md"',
    '[class.el-tree-select--lg]': 'size() === "lg"',
    '[class.el-tree-select--open]': 'open()',
    '[class.el-tree-select--disabled]': 'disabled()',
    '[class.el-tree-select--error]': 'showError()',
    '[class.el-tree-select--multiple]': 'multiple()',
    '(document:click)': 'onDocumentClick($event)',
    '(keydown.escape)': 'onEscape($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElTreeSelect {
  private static nextId = 0;

  protected readonly chevronIcon = elIconChevronDown;
  protected readonly searchIcon = elIconSearch;

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);

  /**
   * The selected node id, or the list of checked ids with `multiple`. In a list, a parent
   * id stands for all of its children once every one of them is checked. Two-way with
   * `[(value)]`, and the value Angular forms bind to: the tree select is a signal forms
   * `FormValueControl`. `null` (as `reset()` writes it) means nothing is selected.
   */
  readonly value = model<ElTreeSelectValue>('');
  /** Open parents. Two-way with `[(expanded)]`. */
  readonly expanded = model<string[]>([]);
  readonly nodes = input<readonly ElTreeNode[]>([]);
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Shows a search field at the top of the list. On by default. */
  readonly searchable = input(true, { transform: booleanAttribute });
  /** Called the first time a node with `hasChildren` and no `children` opens. */
  readonly loader = input<ElTreeSelectLoader | null>(null);
  readonly size = input<ElTreeSelectSize>('md');
  readonly placeholder = input('Select');
  readonly searchPlaceholder = input('Search');
  /** Shown in the list when the search finds nothing. */
  readonly emptyText = input('No matches');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms. */
  readonly errors = input<readonly ElTreeSelectError[]>([]);
  readonly required = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');

  /** Fires when the list closes, or focus leaves the closed control, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly triggerRef =
    viewChild<ElementRef<HTMLButtonElement>>('trigger');
  private readonly searchRef =
    viewChild<ElementRef<HTMLInputElement>>('search');
  private readonly treeRef = viewChild(ElTree);

  protected readonly open = signal(false);
  protected readonly query = signal('');
  private readonly loaded = signal<ReadonlyMap<string, readonly ElTreeNode[]>>(
    new Map(),
  );
  protected readonly loadingIds = signal<string[]>([]);

  private readonly uid = ElTreeSelect.nextId++;
  protected readonly panelId = `el-tree-select-panel-${this.uid}`;
  protected readonly treeId = `el-tree-select-tree-${this.uid}`;
  protected readonly statusId = `el-tree-select-status-${this.uid}`;

  readonly showError = computed(
    () => this.error() || (this.invalid() && this.touched()),
  );

  /** `nodes` with the children the loader returned. */
  protected readonly allNodes = computed(() =>
    withLoadedChildren(this.nodes(), this.loaded()),
  );

  private readonly byId = computed(() => indexLabels(this.allNodes()));

  protected readonly searching = computed(
    () => this.query().trim().length > 0,
  );

  protected readonly filtered = computed(() =>
    filterTreeNodes(this.allNodes(), this.query()),
  );

  /** While searching, the parents of the matches open; the user can still close them. */
  private readonly searchExpanded = linkedSignal(() => this.filtered().expand);

  protected readonly treeNodes = computed(() =>
    this.searching() ? this.filtered().nodes : this.allNodes(),
  );

  protected readonly treeExpanded = computed(() =>
    this.searching() ? this.searchExpanded() : this.expanded(),
  );

  protected readonly selectedIds = computed((): string[] => {
    const value = this.value() as ElTreeSelectValue | null | undefined;
    if (Array.isArray(value)) {
      return value;
    }
    return value === '' || value == null ? [] : [value];
  });

  protected readonly selectedNodes = computed(() =>
    this.selectedIds().map((id) => ({
      id,
      label: this.byId().get(id)?.label ?? id,
    })),
  );

  protected readonly singleLabel = computed(
    () => this.selectedNodes()[0]?.label ?? '',
  );

  protected readonly treeChecked = computed(() =>
    this.multiple() ? this.selectedIds() : [],
  );

  protected readonly treeSelected = computed(() =>
    this.multiple() ? null : this.selectedIds(),
  );

  protected readonly triggerText = computed(() => {
    if (this.multiple()) {
      const count = this.selectedIds().length;
      return count === 0 ? this.placeholder() : `${count} selected`;
    }
    return this.singleLabel() || this.placeholder();
  });

  protected readonly isPlaceholder = computed(
    () => this.selectedIds().length === 0,
  );

  protected readonly statusText = computed(() => {
    if (!this.searching()) {
      return '';
    }
    const count = this.filtered().matches;
    if (count === 0) {
      return this.emptyText();
    }
    return count === 1 ? '1 match' : `${count} matches`;
  });

  protected readonly iconSize = computed((): ElIconSize => this.size());

  protected readonly treeSize = computed(() => this.size());

  /** Focuses the trigger. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.triggerRef()?.nativeElement.focus(options);
  }

  protected toggleOpen(event: Event): void {
    event.stopPropagation();
    if (this.disabled()) {
      return;
    }
    if (this.open()) {
      this.close(true);
      return;
    }
    this.openPanel();
  }

  /** A press on the empty part of the field (beside the chips) acts like the trigger. */
  protected onFieldPointerDown(event: PointerEvent): void {
    const target = event.target;
    if (target instanceof Element && target.closest('el-chip, button')) {
      return;
    }
    event.preventDefault();
    this.toggleOpen(event);
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      (!this.open() && (event.key === 'Enter' || event.key === ' '))
    ) {
      event.preventDefault();
      this.openPanel();
    }
  }

  protected onSearchInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected onSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.focusTree();
    }
  }

  protected onTreeExpanded(next: string[]): void {
    if (this.searching()) {
      this.searchExpanded.set(next);
      return;
    }
    this.expanded.set(next);
  }

  protected onTreeChecked(next: string[]): void {
    if (this.multiple()) {
      this.value.set(next);
    }
  }

  protected onActivated(id: string): void {
    if (this.disabled()) {
      return;
    }
    if (this.multiple()) {
      this.treeRef()?.toggleChecked(id);
      return;
    }
    this.value.set(id);
    this.close(true);
  }

  protected removeChip(id: string): void {
    if (this.disabled()) {
      return;
    }
    if (this.multiple()) {
      this.value.set(this.selectedIds().filter((value) => value !== id));
    } else {
      this.value.set('');
    }
    this.focus();
  }

  protected removeLabel(label: string): string {
    return `Remove ${label}`;
  }

  protected async onLoadChildren(node: ElTreeNode): Promise<void> {
    const loader = this.loader();
    if (!loader || this.loadingIds().includes(node.id)) {
      return;
    }
    this.loadingIds.update((ids) => [...ids, node.id]);
    try {
      const children = await loader(node);
      this.loaded.update((map) => new Map(map).set(node.id, children));
    } catch {
      // Close the node again so opening it retries the loader.
      this.expanded.update((ids) => ids.filter((id) => id !== node.id));
    } finally {
      this.loadingIds.update((ids) => ids.filter((id) => id !== node.id));
    }
  }

  onDocumentClick(event: Event): void {
    if (!this.open()) {
      return;
    }
    const target = event.target as Node | null;
    if (target && this.host.nativeElement.contains(target)) {
      return;
    }
    this.close(false);
  }

  protected onEscape(event: Event): void {
    if (!this.open()) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.close(true);
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.host.nativeElement.contains(next)) {
      return;
    }
    if (this.open()) {
      // No next target: a row button inside went disabled while loading, or the click
      // landed on something that cannot take focus. Outside clicks close via the document.
      if (next) {
        this.close(false);
      }
      return;
    }
    this.touch.emit();
  }

  private openPanel(): void {
    if (this.open()) {
      return;
    }
    this.open.set(true);
    this.expandToSelection();
    afterNextRender(
      () => {
        if (this.searchable()) {
          this.searchRef()?.nativeElement.focus();
          return;
        }
        this.focusTree();
      },
      { injector: this.injector },
    );
  }

  private close(returnFocus: boolean): void {
    if (!this.open()) {
      return;
    }
    this.open.set(false);
    this.query.set('');
    this.touch.emit();
    if (returnFocus) {
      this.focus();
    }
  }

  /** Opens the parents of the selected node, so the list shows it. */
  private expandToSelection(): void {
    if (this.multiple()) {
      return;
    }
    const id = this.selectedIds()[0];
    if (!id) {
      return;
    }
    const parents: string[] = [];
    const walk = (list: readonly ElTreeNode[], path: string[]): boolean => {
      for (const node of list) {
        if (node.id === id) {
          parents.push(...path);
          return true;
        }
        if (node.children?.length && walk(node.children, [...path, node.id])) {
          return true;
        }
      }
      return false;
    };
    walk(this.allNodes(), []);
    const missing = parents.filter((parent) => !this.expanded().includes(parent));
    if (missing.length) {
      this.expanded.set([...this.expanded(), ...missing]);
    }
  }

  private focusTree(): void {
    const tree = this.treeRef();
    if (!tree) {
      return;
    }
    const selected = this.multiple() ? undefined : this.selectedIds()[0];
    const first = this.firstFocusable(this.treeNodes());
    const target = selected ?? first;
    if (target) {
      tree.focusNode(target);
      // The selected node can sit inside a closed parent: fall back to the first row.
      if (
        selected &&
        first &&
        !this.host.nativeElement.querySelector('[role="treeitem"]:focus')
      ) {
        tree.focusNode(first);
      }
    }
  }

  private firstFocusable(list: readonly ElTreeNode[]): string | undefined {
    return list.find((node) => !node.disabled)?.id ?? list[0]?.id;
  }
}
