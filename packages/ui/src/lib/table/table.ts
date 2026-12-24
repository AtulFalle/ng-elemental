import { NgTemplateOutlet } from '@angular/common';
import {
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
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { ElButton } from '../button/button';
import { ElCheckbox } from '../checkbox/checkbox';
import { ElEmptyState } from '../empty-state/empty-state';
import { ElIcon, type ElIconSource } from '../icon/icon';
import {
  elIconChevronDown,
  elIconChevronUp,
  elIconInbox,
  elIconSort,
} from '../icon/icons';
import { ElProgress } from '../progress/progress';
import { ElTableColumn } from './table-column';
import { ElTableExpand } from './table-expand';
import {
  EL_TABLE,
  type ElTableAppearance,
  type ElTableContext,
  type ElTableExpanded,
  type ElTableExpandVariant,
  type ElTableSize,
  type ElTableSort,
} from './table.token';
import {
  tableCellText,
  tableRowId,
  tableSelectRange,
  tableVirtualWindow,
} from './table-virtual';

export type {
  ElTableAlign,
  ElTableAppearance,
  ElTableContext,
  ElTableExpanded,
  ElTableExpandVariant,
  ElTableSize,
  ElTableSort,
  ElTableSortDirection,
} from './table.token';
export { EL_TABLE } from './table.token';
export { ElTableColumn } from './table-column';
export { ElTableHeader } from './table-header';
export { ElTableCell } from './table-cell-def';
export { ElTableExpand } from './table-expand';

@Component({
  selector: 'el-table',
  imports: [NgTemplateOutlet, ElButton, ElCheckbox, ElIcon, ElEmptyState, ElProgress],
  templateUrl: './table.html',
  styleUrls: ['./table.scss', './table-select.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_TABLE, useExisting: ElTable }],
  host: {
    class: 'el-table-host',
    '[class.el-table-host--virtual]': 'virtual()',
  },
})
export class ElTable implements ElTableContext {
  protected readonly chevronDownIcon = elIconChevronDown;
  protected readonly inboxIcon = elIconInbox;

  private static nextId = 0;

  readonly data = input<readonly object[]>([]);
  readonly track = input('id');
  readonly size = input<ElTableSize>('md');
  readonly appearance = input<ElTableAppearance>('outlined');
  readonly striped = input(false, { transform: booleanAttribute });
  readonly stickyHeader = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly empty = input(false, { transform: booleanAttribute });
  readonly expandVariant = input<ElTableExpandVariant>('single');
  readonly virtual = input(false, { transform: booleanAttribute });
  readonly itemHeight = input(44, { transform: numberAttribute });
  readonly overscan = input(5, { transform: numberAttribute });
  readonly caption = input('');
  readonly ariaLabel = input<string>();
  /** Column names to leave out of the header and rows (see `el-column-selector`). */
  readonly hiddenColumns = input<readonly string[]>([]);

  /** Adds a checkbox column. Selected row ids are in `selection`. */
  readonly selectable = input(false, { transform: booleanAttribute });
  /**
   * Rows in every page, when `data` holds one page of them. Once the whole page is selected,
   * the bulk bar offers to select all of them and sets `allSelected`.
   */
  readonly selectionTotal = input<number | null>(null);
  /** Names a row's checkbox: "Select Ada Lovelace". Defaults to the text of the first column. */
  readonly rowLabel = input<((row: object) => string) | null>(null);

  readonly sort = model<ElTableSort>(null);
  readonly expanded = model<ElTableExpanded>('');
  /** Ids (from the `track` field) of the selected rows. Two-way with `[(selection)]`. */
  readonly selection = model<readonly string[]>([]);
  /** Every row in `selectionTotal` is selected, also those on other pages. */
  readonly allSelected = model(false);

  private readonly destroyRef = inject(DestroyRef);
  private readonly uid = ElTable.nextId++;
  private readonly columnsQuery = contentChildren(ElTableColumn);
  private readonly expandDef = contentChild(ElTableExpand);
  private readonly viewportRef =
    viewChild<ElementRef<HTMLElement>>('viewport');

  private readonly scrollTop = signal(0);
  private readonly viewportHeight = signal(0);
  private resizeObserver: ResizeObserver | null = null;
  private watchedViewport: HTMLElement | null = null;
  /** The rows are wider or taller than the viewport, so the keyboard has to be able to scroll it. */
  protected readonly scrollable = signal(false);

  protected readonly columns = computed(() => {
    const hidden = this.hiddenColumns();
    const all = this.columnsQuery();
    if (hidden.length === 0) {
      return all;
    }
    return all.filter((column) => !hidden.includes(column.name()));
  });
  protected readonly expandTemplate = computed(
    () => this.expandDef()?.template,
  );

  protected readonly canExpand = computed(
    () => !!this.expandTemplate() && !this.virtual(),
  );

  protected readonly colSpan = computed(
    () =>
      this.columns().length +
      (this.canExpand() ? 1 : 0) +
      (this.selectable() ? 1 : 0),
  );

  private readonly selectedIds = computed(() => new Set(this.selection()));

  /** Ids of the rows in `data`, which is the current page when the table is paged. */
  private readonly pageIds = computed(() => {
    const track = this.track();
    return this.data().map((row, index) => tableRowId(row, index, track));
  });

  private readonly pageSelected = computed(() => {
    if (this.allSelected()) {
      return this.pageIds().length;
    }
    const selected = this.selectedIds();
    return this.pageIds().filter((id) => selected.has(id)).length;
  });

  protected readonly pageAllSelected = computed(
    () => this.pageIds().length > 0 && this.pageSelected() === this.pageIds().length,
  );

  protected readonly pageSomeSelected = computed(
    () => this.pageSelected() > 0 && !this.pageAllSelected(),
  );

  protected readonly selectedCount = computed(() =>
    this.allSelected()
      ? (this.selectionTotal() ?? this.data().length)
      : this.selection().length,
  );

  protected readonly showBulkBar = computed(
    () => this.selectable() && this.selectedCount() > 0,
  );

  /** "Select all 1,240": shown once the whole page is selected and more rows exist. */
  protected readonly canSelectTotal = computed(() => {
    const total = this.selectionTotal();
    return (
      total != null &&
      total > this.selection().length &&
      !this.allSelected() &&
      this.pageAllSelected()
    );
  });

  protected readonly selectionMessage = computed(() => {
    const count = this.selectedCount();
    if (this.allSelected()) {
      return `All ${this.formatCount(count)} rows selected`;
    }
    if (count === 0) {
      return this.selectionTouched() ? 'No rows selected' : '';
    }
    return count === 1 ? '1 row selected' : `${this.formatCount(count)} rows selected`;
  });

  private readonly selectionTouched = signal(false);
  private rangeAnchor: number | null = null;
  private shiftPressed = false;

  protected readonly hasWidths = computed(() =>
    this.columns().some((column) => !!column.width()),
  );

  protected readonly showEmpty = computed(
    () => !this.loading() && (this.empty() || this.data().length === 0),
  );

  protected readonly showStatus = computed(
    () => this.loading() || this.showEmpty(),
  );

  protected readonly virtualWindow = computed(() =>
    tableVirtualWindow({
      scrollTop: this.scrollTop(),
      viewportHeight: this.viewportHeight(),
      itemCount: this.data().length,
      itemHeight: this.itemHeight(),
      overscan: this.overscan(),
    }),
  );

  protected readonly visibleRows = computed(() => {
    const rows = this.data();
    const track = this.track();
    if (this.showStatus()) {
      return [];
    }
    const toItem = (row: object, index: number) => ({
      row,
      index,
      id: tableRowId(row, index, track),
    });
    if (!this.virtual()) {
      return rows.map(toItem);
    }
    const win = this.virtualWindow();
    return rows.slice(win.start, win.end).map((row, offset) =>
      toItem(row, win.start + offset),
    );
  });

  protected readonly rootClass = computed(() => ({
    'el-table': true,
    [`el-table--${this.appearance()}`]: true,
    [`el-table--${this.size()}`]: true,
    'el-table--striped': this.striped(),
    'el-table--sticky': this.stickyHeader(),
    'el-table--virtual': this.virtual(),
    'el-table--fixed': this.hasWidths(),
  }));

  constructor() {
    this.destroyRef.onDestroy(() => this.disconnectViewport());

    afterRenderEffect((onCleanup) => {
      const el = this.viewportRef()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') {
        return;
      }
      const measure = () =>
        this.scrollable.set(
          el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight,
        );
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      if (el.firstElementChild) {
        observer.observe(el.firstElementChild);
      }
      onCleanup(() => observer.disconnect());
    });

    afterRenderEffect(() => {
      if (!this.virtual()) {
        this.disconnectViewport();
        return;
      }
      const el = this.viewportRef()?.nativeElement;
      if (!el) {
        return;
      }
      this.attachViewport(el);
      this.viewportHeight.set(el.clientHeight);
      this.scrollTop.set(el.scrollTop);
    });
  }

  toggleSort(name: string): void {
    const current = this.sort();
    if (!current || current.name !== name) {
      this.sort.set({ name, direction: 'asc' });
      return;
    }
    if (current.direction === 'asc') {
      this.sort.set({ name, direction: 'desc' });
      return;
    }
    this.sort.set(null);
  }

  isExpanded(rowId: string): boolean {
    const current = this.expanded();
    if (Array.isArray(current)) {
      return current.includes(rowId);
    }
    return current === rowId;
  }

  toggleExpand(rowId: string): void {
    if (!this.canExpand()) {
      return;
    }
    if (this.expandVariant() === 'single') {
      this.expanded.set(this.isExpanded(rowId) ? '' : rowId);
      return;
    }
    const current = this.expanded();
    const open = Array.isArray(current)
      ? [...current]
      : current
        ? [current]
        : [];
    const index = open.indexOf(rowId);
    if (index >= 0) {
      open.splice(index, 1);
    } else {
      open.push(rowId);
    }
    this.expanded.set(open);
  }

  isSelected(rowId: string): boolean {
    return this.allSelected() || this.selectedIds().has(rowId);
  }

  /** Header checkbox: selects or clears every row in `data`. */
  toggleAll(checked: boolean): void {
    const page = this.pageIds();
    this.selectionTouched.set(true);
    this.allSelected.set(false);
    this.rangeAnchor = null;
    if (checked) {
      const next = [...this.selection()];
      for (const id of page) {
        if (!this.selectedIds().has(id)) {
          next.push(id);
        }
      }
      this.selection.set(next);
      return;
    }
    const remove = new Set(page);
    this.selection.set(this.selection().filter((id) => !remove.has(id)));
  }

  /** Selects or clears one row; with Shift held, every row since the last one clicked. */
  toggleRow(index: number, rowId: string, checked: boolean): void {
    const shift = this.shiftPressed;
    this.shiftPressed = false;
    this.selectionTouched.set(true);
    if (this.allSelected()) {
      this.allSelected.set(false);
      this.selection.set(this.pageIds().filter((id) => id !== rowId || checked));
      this.rangeAnchor = index;
      return;
    }
    if (shift && this.rangeAnchor !== null) {
      this.selection.set(
        tableSelectRange({
          ids: this.pageIds(),
          selection: this.selection(),
          anchor: this.rangeAnchor,
          index,
          checked,
        }),
      );
    } else if (checked) {
      if (!this.selectedIds().has(rowId)) {
        this.selection.set([...this.selection(), rowId]);
      }
    } else {
      this.selection.set(this.selection().filter((id) => id !== rowId));
    }
    this.rangeAnchor = index;
  }

  selectTotal(): void {
    this.selectionTouched.set(true);
    this.selection.set(this.pageIds());
    this.allSelected.set(true);
  }

  clearSelection(): void {
    this.selectionTouched.set(true);
    this.selection.set([]);
    this.allSelected.set(false);
    this.rangeAnchor = null;
  }

  /** The click reaches the cell before the checkbox reports its change, so Shift is read here. */
  protected onSelectCellClick(event: MouseEvent): void {
    this.shiftPressed = event.shiftKey;
  }

  protected selectLabel(row: object): string {
    const custom = this.rowLabel();
    if (custom) {
      return `Select ${custom(row)}`;
    }
    const first = this.columns()[0];
    const text = first ? tableCellText(row, first.name()) : '';
    return text ? `Select ${text}` : 'Select row';
  }

  protected formatCount(count: number): string {
    return count.toLocaleString();
  }

  protected cellText(row: object, name: string): string {
    return tableCellText(row, name);
  }

  protected sortIcon(name: string): ElIconSource {
    const current = this.sort();
    if (!current || current.name !== name) {
      return elIconSort;
    }
    return current.direction === 'asc' ? elIconChevronUp : elIconChevronDown;
  }

  /** Only the sorted column carries `aria-sort`, as in the ARIA sortable table example. */
  protected ariaSort(name: string): string | null {
    const current = this.sort();
    if (!current || current.name !== name) {
      return null;
    }
    return current.direction === 'asc' ? 'ascending' : 'descending';
  }

  protected rowExpandId(rowId: string): string {
    return `el-table-${this.uid}-expand-${rowId}`;
  }

  protected readonly bulkLabelId = computed(() => `el-table-${this.uid}-bulk`);

  /** The first cell of a row names its expand button: "Expand row Ada Lovelace". */
  protected rowCellId(rowId: string): string {
    return `el-table-${this.uid}-cell-${rowId}`;
  }

  /** Names the scroll container when it takes focus. */
  protected readonly regionLabel = computed(
    () => this.ariaLabel() || this.caption() || 'Table',
  );

  /** Read out by screen readers when loading starts and when it ends with no rows. */
  protected readonly statusMessage = computed(() => {
    if (this.loading()) {
      return 'Loading rows';
    }
    return this.showEmpty() ? 'No rows' : '';
  });

  protected onViewportScroll(event: Event): void {
    const el = event.target;
    if (!(el instanceof HTMLElement)) {
      return;
    }
    this.scrollTop.set(el.scrollTop);
  }

  private attachViewport(el: HTMLElement): void {
    if (this.watchedViewport === el) {
      return;
    }
    this.disconnectViewport();
    this.watchedViewport = el;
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
    this.watchedViewport = null;
  }
}
