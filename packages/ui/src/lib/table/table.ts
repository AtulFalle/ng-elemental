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
  output,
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
  elIconMore,
  elIconSort,
} from '../icon/icons';
import {
  ElMenu,
  ElMenuItem,
  ElMenuPanel,
  ElMenuSeparator,
  ElMenuTrigger,
} from '../menu/menu';
import { ElProgress } from '../progress/progress';
import { ElTableColumn } from './table-column';
import { ElTableExpand } from './table-expand';
import { ElTableFilter } from './table-filter';
import {
  TABLE_DEFAULT_COLUMN_WIDTH,
  tableClampWidth,
  tableLayoutOrder,
  tableMoveColumn,
  tableSameList,
  type ElTableLayout,
} from './table-layout';
import {
  tableGroupChecked,
  tableToggleIds,
  type ElTableBodyItem,
  type ElTableGroup,
} from './table-group';
import { tableGrouping } from './table-grouping';
import { tableEditing } from './table-edit';
import { tableTree } from './table-tree';
import type { ElTableChildrenLoader, ElTableTreeInfo } from './table-tree-data';
import type { ElTableCellEdit } from './table-edit-value';
import { ElTableCellEditor } from './table-cell-editor';
import { tableCsv, tableCsvFileName, tableSaveCsv, type ElTableCsvOptions } from './table-csv';
import {
  tableDescribeFilter,
  tableSetFilter,
  type ElTableFilters,
  type ElTableFilterValue,
  type ElTableQuery,
} from './table-query';
import {
  EL_TABLE,
  type ElTableAppearance,
  type ElTableContext,
  type ElTableExpanded,
  type ElTableExpandVariant,
  type ElTablePin,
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
  ElTablePin,
  ElTableSize,
  ElTableSort,
  ElTableSortDirection,
} from './table.token';
export type {
  ElTableDateRangeFilter,
  ElTableFilterOption,
  ElTableFilters,
  ElTableFilterType,
  ElTableFilterValue,
  ElTableQuery,
  ElTableRangeFilter,
} from './table-query';
export {
  tableApplyQuery,
  tableFilterIsEmpty,
  tableSetFilter,
} from './table-query';
export { ElTableFilter } from './table-filter';
export type {
  ElTableAggregate,
  ElTableAggregateFn,
  ElTableBodyItem,
  ElTableGroup,
  ElTableLeaf,
} from './table-group';
export { tableAggregate, tableGroupKey, tableGroupRows } from './table-group';
export type { ElTableCsvColumn, ElTableCsvOptions } from './table-csv';
export { tableCsv, tableCsvCell } from './table-csv';
export { ElTableCsvButton } from './table-csv-button';
export type { ElTableLayout } from './table-layout';
export { tableLayoutOrder, tableMoveColumn } from './table-layout';
export { EL_TABLE } from './table.token';
export { ElTableColumn } from './table-column';
export { ElTableHeader } from './table-header';
export { ElTableCell } from './table-cell-def';
export { ElTableEditor } from './table-cell-def';
export type { ElTableEditorContext } from './table-cell-def';
export type { ElTableCellEdit, ElTableEditorType, ElTableValidator } from './table-edit-value';
export { tableParseEdit } from './table-edit-value';
export type { ElTableChildrenLoader, ElTableTreeInfo } from './table-tree-data';
export { tableApplyTreeQuery } from './table-tree-data';
export { ElTableExpand } from './table-expand';

@Component({
  selector: 'el-table',
  imports: [
    NgTemplateOutlet,
    ElButton,
    ElCheckbox,
    ElIcon,
    ElEmptyState,
    ElProgress,
    ElTableFilter,
    ElTableCellEditor,
    ElMenu,
    ElMenuItem,
    ElMenuPanel,
    ElMenuSeparator,
    ElMenuTrigger,
  ],
  templateUrl: './table.html',
  styleUrls: [
    './table.scss',
    './table-select.scss',
    './table-pinned.scss',
    './table-layout.scss',
    './table-group.scss',
    './table-edit.scss',
    './table-tree.scss',
  ],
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
  protected readonly moreIcon = elIconMore;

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
  /**
   * Hovering or focusing a row sets `highlightedRow` to its id, and leaving
   * clears it. Use it to point a chart at the row, or the other way round.
   */
  readonly highlightRows = input(false, { transform: booleanAttribute });
  /**
   * Id (from the `track` field) of the row drawn as highlighted, or null.
   * Two-way with `[(highlightedRow)]`; set it from outside to mark a row,
   * such as the one under a chart's crosshair.
   */
  readonly highlightedRow = model<string | null>(null);
  /** Active filters by column name. Two-way with `[(filters)]`. */
  readonly filters = model<ElTableFilters>({});
  /** Drag the edge of a header, or focus it and press the arrow keys, to change a column's width. */
  readonly resizable = input(false, { transform: booleanAttribute });
  /** Drag a header to move its column, or use the column menu. Pinned columns move within their side. */
  readonly reorderable = input(false, { transform: booleanAttribute });
  /** Column order, widths and hidden columns as one object to save and load. Two-way with `[(layout)]`. */
  readonly layout = model<ElTableLayout>({});
  /**
   * Field names to group rows by, one level each: `groupBy="region"` or
   * `[groupBy]="['region', 'country']"`. Groups follow the order of `data`.
   */
  readonly groupBy = input<string | readonly string[]>([]);
  /** Keys (`tableGroupKey`) of the folded groups. Two-way with `[(collapsedGroups)]`. */
  readonly collapsedGroups = model<readonly string[]>([]);
  /**
   * Field holding each row's child rows, such as `children`: the table becomes a tree with a
   * toggle before the first cell. Not used together with `groupBy`.
   */
  readonly childrenKey = input('');
  /** Which rows can open, for rows whose children `loadChildren` fetches. Defaults to rows with children. */
  readonly hasChildren = input<((row: object) => boolean) | null>(null);
  /** Loads the children of a row when it first opens. They are kept until the table is destroyed. */
  readonly loadChildren = input<ElTableChildrenLoader | null>(null);
  /** Ids (from the `track` field) of the open tree rows. Two-way with `[(expandedRows)]`. */
  readonly expandedRows = model<readonly string[]>([]);
  /** Sort and filters together, each time either changes from the header. */
  readonly queryChange = output<ElTableQuery>();
  /** A cell of an `editable` column was saved with a new value. Update `data` with it. */
  readonly cellEdit = output<ElTableCellEdit>();

  /** Sort and filters as one object, to send to a server or pass to `tableApplyQuery`. */
  readonly query = computed<ElTableQuery>(() => ({
    sort: this.sort(),
    filters: this.filters(),
  }));

  protected onRowEnter(id: string): void {
    if (this.highlightRows() && this.highlightedRow() !== id) {
      this.highlightedRow.set(id);
    }
  }

  protected onRowLeave(id: string): void {
    if (this.highlightRows() && this.highlightedRow() === id) {
      this.highlightedRow.set(null);
    }
  }

  protected onRowFocusOut(event: FocusEvent, id: string): void {
    const row = event.currentTarget as HTMLElement;
    const next = event.relatedTarget;
    if (next instanceof Node && row.contains(next)) {
      return;
    }
    this.onRowLeave(id);
  }

  private readonly destroyRef = inject(DestroyRef);
  private readonly uid = ElTable.nextId++;
  private readonly columnsQuery = contentChildren(ElTableColumn);
  private readonly expandDef = contentChild(ElTableExpand);
  private readonly viewportRef =
    viewChild<ElementRef<HTMLElement>>('viewport');
  private readonly headRowRef = viewChild<ElementRef<HTMLElement>>('headRow');
  /** Sticky offsets of pinned cells, by key: `select`, `expand` or a column name. */
  private readonly pinOffsets = signal<Readonly<Record<string, number>>>({});
  /** Rendered width of each header cell, so a resize handle can report a value before any resize. */
  private readonly renderedWidths = signal<Readonly<Record<string, number>>>({});
  /** Height of the header row, so a sticky filter row sits under it. */
  protected readonly headHeight = signal(0);

  private readonly scrollTop = signal(0);
  private readonly viewportHeight = signal(0);
  private resizeObserver: ResizeObserver | null = null;
  private watchedViewport: HTMLElement | null = null;
  /** The rows are wider or taller than the viewport, so the keyboard has to be able to scroll it. */
  protected readonly scrollable = signal(false);

  // Order and hidden columns are read apart from the widths, so resizing a column never touches
  // the list the rows are rendered from.
  private readonly layoutOrder = computed(() => this.layout().order, {
    equal: tableSameList,
  });
  private readonly layoutHidden = computed(() => this.layout().hidden, {
    equal: tableSameList,
  });

  /** Every column name in display order, hidden ones included. */
  private readonly orderedNames = computed(
    () =>
      tableLayoutOrder(
        this.columnsQuery().map((column) => column.name()),
        this.layoutOrder(),
      ),
    { equal: tableSameList },
  );

  /** Visible columns: those pinned to the start first, those pinned to the end last. */
  protected readonly columns = computed(
    () => {
      const hidden = new Set([...this.hiddenColumns(), ...(this.layoutHidden() ?? [])]);
      const byName = new Map(this.columnsQuery().map((column) => [column.name(), column]));
      const visible = this.orderedNames()
        .map((name) => byName.get(name))
        .filter((column): column is ElTableColumn => !!column && !hidden.has(column.name()));
      return [
        ...visible.filter((column) => column.pinned() === 'start'),
        ...visible.filter((column) => !column.pinned()),
        ...visible.filter((column) => column.pinned() === 'end'),
      ];
    },
    { equal: (a, b) => a.length === b.length && a.every((column, i) => column === b[i]) },
  );

  /** Width being dragged, kept out of `layout` until the pointer is released. */
  private readonly draftWidth = signal<{ name: string; width: number } | null>(null);

  /** Widths by column name: saved ones, with the one being dragged on top. */
  protected readonly widths = computed<Readonly<Record<string, number>>>(() => {
    const draft = this.draftWidth();
    const saved = this.layout().widths ?? {};
    return draft ? { ...saved, [draft.name]: draft.width } : saved;
  });

  /** A column was resized, so every column gets a width and the table is as wide as their sum. */
  protected readonly sized = computed(
    () => this.resizable() && Object.keys(this.widths()).length > 0,
  );

  /** The last column that is not pinned takes the room that is left, so the table still fills its box. */
  private readonly fillColumn = computed(() => {
    const middle = this.columns().filter((column) => !column.pinned());
    return middle[middle.length - 1]?.name() ?? null;
  });

  /** Width of a `<col>` in pixels, or null to leave it to the table. */
  protected colWidth(name: string): number | null {
    if (!this.sized() || name === this.fillColumn()) {
      return null;
    }
    return this.widths()[name] ?? TABLE_DEFAULT_COLUMN_WIDTH;
  }

  protected readonly tableWidth = computed(() => {
    if (!this.sized()) {
      return null;
    }
    const widths = this.widths();
    const sum = this.columns().reduce(
      (total, column) => total + (widths[column.name()] ?? TABLE_DEFAULT_COLUMN_WIDTH),
      0,
    );
    const lead = (this.selectable() ? 1 : 0) + (this.canExpand() ? 1 : 0);
    return lead ? `calc(${sum}px + ${lead * 2.75}rem)` : `${sum}px`;
  });

  /** The column whose header is being dragged, and where it would land. */
  private readonly dragName = signal<string | null>(null);
  protected readonly dropTarget = signal<{ name: string; side: 'before' | 'after' } | null>(null);
  /** Read out after a column moves or the layout is reset. */
  protected readonly layoutMessage = signal('');
  /** Text direction of the table, so arrow keys and drag distances follow it. */
  protected readonly rtl = signal(false);
  private resizeStart: { name: string; x: number; width: number; min: number } | null = null;

  protected readonly hasFilters = computed(() =>
    this.columns().some((column) => !!column.filter()),
  );

  /** Name of the last column pinned to the start and of the first pinned to the end: they draw the edge. */
  protected readonly pinEdges = computed(() => {
    const columns = this.columns();
    const starts = columns.filter((column) => column.pinned() === 'start');
    const ends = columns.filter((column) => column.pinned() === 'end');
    return new Set([starts[starts.length - 1]?.name(), ends[0]?.name()].filter(Boolean));
  });

  /** The checkbox and expand columns stay with the first column when it is pinned. */
  protected readonly pinLeading = computed(
    () => this.columns()[0]?.pinned() === 'start',
  );

  protected readonly filterMessage = computed(() => {
    const filters = this.filters();
    const parts = this.columnsQuery()
      .filter((column) => filters[column.name()] !== undefined)
      .map((column) =>
        tableDescribeFilter(column.headerText(), filters[column.name()]),
      );
    if (parts.length === 0) {
      return this.filtersTouched() ? 'No filters' : '';
    }
    return `Filtered by ${parts.join(', ')}`;
  });

  private readonly filtersTouched = signal(false);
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
    const grouping = this.grouping();
    if (grouping) {
      return grouping.leaves.map((leaf) => leaf.id);
    }
    const treeRows = this.treeRows();
    if (treeRows) {
      return treeRows.map((entry) => entry.id);
    }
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

  /** How many rows are selected, counting `selectionTotal` when every page is. */
  readonly selectedCount = computed(() =>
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
      itemCount: this.bodyItems().length,
      itemHeight: this.itemHeight(),
      overscan: this.overscan(),
    }),
  );

  private readonly groups = tableGrouping(this, this.columnsQuery);
  /** The group tree, or null without `groupBy`. */
  protected readonly grouping = this.groups.grouping;
  protected readonly tree = tableTree({
    data: this.data,
    track: this.track,
    childrenKey: this.childrenKey,
    hasChildren: this.hasChildren,
    loadChildren: this.loadChildren,
    expandedRows: this.expandedRows,
    rowName: (row) => this.rowName(row),
  });
  /** The visible tree rows, or null without `childrenKey` or with `groupBy`. */
  protected readonly treeRows = computed(() => (this.grouping() ? null : this.tree.rows()));
  protected readonly bodyItems = computed<readonly ElTableBodyItem[]>(() => {
    const rows = this.treeRows();
    return rows
      ? rows.map((entry, index) => ({ kind: 'row' as const, index, ...entry }))
      : this.groups.bodyItems();
  });

  protected readonly visibleRows = computed(() => {
    if (this.showStatus()) {
      return [];
    }
    const items = this.bodyItems();
    if (!this.virtual()) {
      return items;
    }
    const win = this.virtualWindow();
    return items.slice(win.start, win.end);
  });

  /** Cell editing for `editable` columns. */
  protected readonly edit = tableEditing({
    columns: this.columns,
    bodyItems: this.bodyItems,
    viewport: this.viewportRef,
    cellEdit: this.cellEdit,
    idPrefix: `el-table-${this.uid}`,
  });

  protected readonly rootClass = computed(() => ({
    'el-table': true,
    [`el-table--${this.appearance()}`]: true,
    [`el-table--${this.size()}`]: true,
    'el-table--striped': this.striped(),
    'el-table--sticky': this.stickyHeader(),
    'el-table--virtual': this.virtual(),
    'el-table--fixed': this.hasWidths() || this.sized(),
    'el-table--sized': this.sized(),
    'el-table--filters': this.hasFilters(),
  }));

  constructor() {
    this.destroyRef.onDestroy(() => this.disconnectViewport());

    afterRenderEffect((onCleanup) => {
      const el = this.viewportRef()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') {
        return;
      }
      const measure = () => {
        this.rtl.set(getComputedStyle(el).direction === 'rtl');
        this.scrollable.set(
          el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight,
        );
        this.measurePins();
      };
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      if (el.firstElementChild) {
        observer.observe(el.firstElementChild);
      }
      onCleanup(() => observer.disconnect());
    });

    afterRenderEffect(() => {
      this.columns();
      this.selectable();
      this.widths();
      this.measurePins();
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
    } else if (current.direction === 'asc') {
      this.sort.set({ name, direction: 'desc' });
    } else {
      this.sort.set(null);
    }
    this.queryChange.emit(this.query());
  }

  /** Sets one column's filter; an empty value removes it. */
  setFilter(name: string, value: ElTableFilterValue | undefined): void {
    this.filtersTouched.set(true);
    this.filters.set(tableSetFilter(this.filters(), name, value));
    this.queryChange.emit(this.query());
  }

  clearFilters(): void {
    this.filtersTouched.set(true);
    this.filters.set({});
    this.queryChange.emit(this.query());
  }

  /** Moves a column one place back or forward, or to the start or end of its side. */
  moveColumn(name: string, to: 'back' | 'forward' | 'first' | 'last'): void {
    const group = this.pinGroup(name);
    const index = group.indexOf(name);
    if (index < 0) {
      return;
    }
    const targetIndex =
      to === 'back' ? index - 1 : to === 'forward' ? index + 1 : to === 'first' ? 0 : group.length - 1;
    const target = group[targetIndex];
    if (!target || target === name) {
      return;
    }
    this.placeColumn(name, target, targetIndex < index ? 'before' : 'after');
  }

  /** Changes a column's width by `delta` pixels and saves it in `layout`. */
  resizeColumn(name: string, delta: number): void {
    const column = this.columnsQuery().find((item) => item.name() === name);
    if (!column) {
      return;
    }
    const widths = this.seedWidths();
    const width = tableClampWidth((widths[name] ?? TABLE_DEFAULT_COLUMN_WIDTH) + delta, column.minWidth());
    this.layout.set({ ...this.layout(), widths: { ...widths, [name]: width } });
  }

  /** Clears order, widths and hidden columns. */
  resetLayout(): void {
    this.layout.set({});
    this.layoutMessage.set('Columns reset');
  }

  protected resetWidth(name: string): void {
    const widths = { ...(this.layout().widths ?? {}) };
    delete widths[name];
    const next = { ...this.layout(), widths };
    if (Object.keys(widths).length === 0) {
      delete (next as { widths?: unknown }).widths;
    }
    this.layout.set(next);
  }

  /** Names of the visible columns on the same side as `name`: pinned to the start, not pinned, or to the end. */
  protected pinGroup(name: string): string[] {
    const columns = this.columns();
    const pin = columns.find((column) => column.name() === name)?.pinned() ?? null;
    return columns.filter((column) => column.pinned() === pin).map((column) => column.name());
  }

  protected canMove(name: string, to: 'back' | 'forward'): boolean {
    const group = this.pinGroup(name);
    const index = group.indexOf(name);
    return to === 'back' ? index > 0 : index >= 0 && index < group.length - 1;
  }

  protected columnWidth(name: string): number {
    return this.widths()[name] ?? this.renderedWidths()[name] ?? 0;
  }

  protected onResizeKeydown(event: KeyboardEvent, name: string): void {
    const step = event.shiftKey ? 64 : 16;
    const rtl = this.readRtl(event.currentTarget);
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === forward) {
      this.resizeColumn(name, step);
    } else if (event.key === back) {
      this.resizeColumn(name, -step);
    } else if (event.key === 'Home') {
      this.resizeColumn(name, -Infinity);
    } else {
      return;
    }
    event.preventDefault();
  }

  protected onResizeStart(event: PointerEvent, name: string): void {
    const column = this.columnsQuery().find((item) => item.name() === name);
    if (!column || event.button !== 0) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    const widths = this.seedWidths();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.resizeStart = {
      name,
      x: event.clientX,
      width: widths[name] ?? TABLE_DEFAULT_COLUMN_WIDTH,
      min: column.minWidth(),
    };
  }

  protected onResizeMove(event: PointerEvent): void {
    const start = this.resizeStart;
    if (!start) {
      return;
    }
    const delta = (event.clientX - start.x) * (this.readRtl(event.currentTarget) ? -1 : 1);
    this.draftWidth.set({ name: start.name, width: tableClampWidth(start.width + delta, start.min) });
  }

  protected onResizeEnd(): void {
    const start = this.resizeStart;
    const draft = this.draftWidth();
    this.resizeStart = null;
    if (!start || !draft) {
      this.draftWidth.set(null);
      return;
    }
    this.layout.set({
      ...this.layout(),
      widths: { ...(this.layout().widths ?? {}), [draft.name]: draft.width },
    });
    this.draftWidth.set(null);
  }

  protected onHeaderDragStart(event: DragEvent, name: string): void {
    if (!this.reorderable() || this.resizeStart) {
      event.preventDefault();
      return;
    }
    this.dragName.set(name);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', name);
    }
  }

  protected onHeaderDragOver(event: DragEvent, name: string): void {
    const dragged = this.dragName();
    if (!dragged || dragged === name || !this.pinGroup(dragged).includes(name)) {
      return;
    }
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const firstHalf = event.clientX < box.left + box.width / 2;
    const side = firstHalf !== this.readRtl(event.currentTarget) ? 'before' : 'after';
    const current = this.dropTarget();
    if (current?.name !== name || current.side !== side) {
      this.dropTarget.set({ name, side });
    }
  }

  protected onHeaderDrop(event: DragEvent): void {
    const dragged = this.dragName();
    const target = this.dropTarget();
    event.preventDefault();
    this.onHeaderDragEnd();
    if (dragged && target) {
      this.placeColumn(dragged, target.name, target.side);
    }
  }

  protected onHeaderDragEnd(): void {
    this.dragName.set(null);
    this.dropTarget.set(null);
  }

  protected dropSide(name: string): 'before' | 'after' | null {
    const target = this.dropTarget();
    return target?.name === name ? target.side : null;
  }

  /**
   * Text direction where the event happened. Read on each event rather than from the
   * ResizeObserver, which may not have run yet when the first key is pressed.
   */
  private readRtl(target: EventTarget | null): boolean {
    const rtl = target instanceof Element && getComputedStyle(target).direction === 'rtl';
    if (rtl !== this.rtl()) {
      this.rtl.set(rtl);
    }
    return rtl;
  }

  private placeColumn(name: string, target: string, side: 'before' | 'after'): void {
    const order = tableMoveColumn(this.orderedNames(), name, target, side);
    this.layout.set({ ...this.layout(), order });
    const group = this.pinGroup(name);
    const label = this.columnsQuery().find((column) => column.name() === name)?.headerText() ?? name;
    this.layoutMessage.set(`${label} moved to position ${group.indexOf(name) + 1} of ${group.length}`);
  }

  /**
   * Before the first resize the browser lays the columns out. Their current widths are measured
   * once and saved, so sizing one column does not make the others jump.
   */
  private seedWidths(): Readonly<Record<string, number>> {
    const saved = this.layout().widths ?? {};
    const row = this.headRowRef()?.nativeElement;
    const missing = this.columns().filter((column) => saved[column.name()] === undefined);
    if (!row || missing.length === 0) {
      return saved;
    }
    const next: Record<string, number> = { ...saved };
    for (const column of missing) {
      const cell = row.querySelector<HTMLElement>(
        `:scope > th[data-el-pin-key="${CSS.escape(column.name())}"]`,
      );
      next[column.name()] = Math.round(cell?.offsetWidth || TABLE_DEFAULT_COLUMN_WIDTH);
    }
    this.layout.set({ ...this.layout(), widths: next });
    return next;
  }

  /** Inline offset of a pinned cell, or null for a cell that scrolls. */
  protected pinOffset(key: string, pin: ElTablePin): number | null {
    return pin ? (this.pinOffsets()[key] ?? 0) : null;
  }

  private measurePins(): void {
    const row = this.headRowRef()?.nativeElement;
    if (!row) {
      return;
    }
    const cells = Array.from(row.children) as HTMLElement[];
    const rendered: Record<string, number> = {};
    for (const cell of cells) {
      const key = cell.dataset['elPinKey'];
      if (key) {
        rendered[key] = Math.round(cell.offsetWidth);
      }
    }
    const shown = this.renderedWidths();
    if (
      Object.keys(rendered).length !== Object.keys(shown).length ||
      Object.keys(rendered).some((key) => shown[key] !== rendered[key])
    ) {
      this.renderedWidths.set(rendered);
    }
    const next: Record<string, number> = {};
    let start = 0;
    for (const cell of cells) {
      if (cell.dataset['elPin'] === 'start') {
        next[cell.dataset['elPinKey'] ?? ''] = start;
        start += cell.offsetWidth;
      }
    }
    let end = 0;
    for (const cell of [...cells].reverse()) {
      if (cell.dataset['elPin'] === 'end') {
        next[cell.dataset['elPinKey'] ?? ''] = end;
        end += cell.offsetWidth;
      }
    }
    const current = this.pinOffsets();
    const keys = Object.keys(next);
    if (
      keys.length !== Object.keys(current).length ||
      keys.some((key) => current[key] !== next[key])
    ) {
      this.pinOffsets.set(next);
    }
    if (this.headHeight() !== row.offsetHeight) {
      this.headHeight.set(row.offsetHeight);
    }
  }

  /**
   * The visible columns and the rows in `data` (in the order shown, or only the selected ones) as
   * CSV, saved as a file unless `download` is false. Returns the text.
   */
  exportCsv(options: ElTableCsvOptions = {}): string {
    const ids = this.pageIds();
    const rows =
      this.grouping()?.leaves.map((leaf) => leaf.row) ??
      this.treeRows()?.map((entry) => entry.row) ??
      this.data();
    const picked =
      options.rows === 'selected' && !this.allSelected()
        ? rows.filter((_, index) => this.selectedIds().has(ids[index]))
        : rows;
    const text = tableCsv(
      picked,
      this.columns().map((column) => ({
        name: column.name(),
        header: column.headerText(),
        value: column.exportValue(),
      })),
      options.separator,
    );
    if (options.download !== false) {
      tableSaveCsv(text, options.filename ?? tableCsvFileName(this.regionLabel()), options.bom);
    }
    return text;
  }

  isGroupCollapsed(key: string): boolean {
    return this.groups.isCollapsed(key);
  }

  /** Folds or unfolds one group (key from `tableGroupKey`); `open` forces a side. */
  toggleGroup(key: string, open?: boolean): void {
    this.groups.toggle(key, open);
  }

  expandAllGroups(): void {
    this.collapsedGroups.set([]);
  }

  collapseAllGroups(): void {
    this.groups.collapseAll();
  }

  protected onGroupKeydown(event: KeyboardEvent, key: string): void {
    const rtl = this.readRtl(event.currentTarget);
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
      this.toggleGroup(key, true);
    } else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
      this.toggleGroup(key, false);
    } else {
      return;
    }
    event.preventDefault();
  }

  protected groupChecked(group: ElTableGroup): 'all' | 'some' | 'none' {
    return this.allSelected() ? 'all' : tableGroupChecked(group.ids, this.selectedIds());
  }

  protected toggleGroupSelection(group: ElTableGroup, checked: boolean): void {
    this.selectionTouched.set(true);
    const selection = this.allSelected() ? this.pageIds() : this.selection();
    this.allSelected.set(false);
    this.rangeAnchor = null;
    this.selection.set(tableToggleIds(selection, group.ids, checked));
  }

  /** "Region: Europe, 12 rows", for the fold button and the group checkbox. */
  protected groupLabel(group: ElTableGroup): string {
    const count = group.ids.length;
    return `${this.groupFieldLabel(group.field)}: ${group.value || 'No value'}, ${this.formatCount(count)} ${count === 1 ? 'row' : 'rows'}`;
  }

  protected groupFieldLabel(field: string): string {
    return this.columnsQuery().find((column) => column.name() === field)?.headerText() ?? field;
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
    const name = this.rowName(row);
    return name ? `Select ${name}` : 'Select row';
  }

  /** `rowLabel`, or the text of the first column. */
  protected rowName(row: object): string {
    const custom = this.rowLabel();
    const first = this.columns()[0];
    return custom ? custom(row) : first ? tableCellText(row, first.name()) : '';
  }

  /** Opens or closes a tree row (id from `track`); `open` forces a side. */
  toggleTreeRow(id: string, open?: boolean): void {
    this.tree.toggle(id, open);
  }

  /** Opens every tree row whose children are in `data` or already loaded. */
  expandAllRows(): void {
    this.tree.expandAll();
  }

  collapseAllRows(): void {
    this.expandedRows.set([]);
  }

  protected retryTreeRow(id: string): void {
    this.tree.retry(id);
  }

  /** Right opens, Left closes or moves to the parent's toggle; mirrored right to left. */
  protected onTreeKeydown(event: KeyboardEvent, id: string, tree: ElTableTreeInfo): void {
    const rtl = this.readRtl(event.currentTarget);
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
      this.toggleTreeRow(id, true);
    } else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
      if (tree.expanded) {
        this.toggleTreeRow(id, false);
      } else if (tree.parentId !== null) {
        this.viewportRef()
          ?.nativeElement.querySelector<HTMLElement>(
            `[data-el-tree-id="${CSS.escape(tree.parentId)}"]`,
          )
          ?.focus();
      }
    } else {
      return;
    }
    event.preventDefault();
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
