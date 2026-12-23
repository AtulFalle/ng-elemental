import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import {
  ElSortableGroup,
  ElSortableItem,
  ElSortableList,
  type ElSortableListReorder,
  type ElSortableTransfer,
} from '../sortable-list/sortable-list';
import { ElKanbanCard } from './kanban-card-def';
import { ElKanbanColumnHeader } from './kanban-column-header';
import { ElKanbanLaneHeader } from './kanban-lane-header';

export { ElKanbanCard, type ElKanbanCardContext } from './kanban-card-def';

/** One column of the board. `cards` is replaced with a new array on every move. */
export interface ElKanbanColumn<T = unknown> {
  id: string;
  title: string;
  cards: readonly T[];
  /**
   * Work-in-progress limit. The count turns to the error colour above it.
   * With `enforceLimits`, a column at its limit takes no cards from others.
   */
  limit?: number;
  /** Cards cannot be moved into, out of, or within this column. */
  locked?: boolean;
  /** Shown as a narrow strip with only the title and count. Needs `collapsible`. */
  collapsed?: boolean;
}

/**
 * A horizontal row across every column. Cards join a lane through the
 * property named by `laneKey` (default `lane`).
 */
export interface ElKanbanSwimlane {
  id: string;
  title: string;
  /** Only the lane header shows. Needs `collapsible`. */
  collapsed?: boolean;
}

/** Emitted once per completed move, within a column or between two. */
export interface ElKanbanCardMove<T = unknown> {
  /** The card as it was before the move. */
  card: T;
  previousColumn: string;
  currentColumn: string;
  /** Index in the previous column, or in the previous column × lane cell with swimlanes. */
  previousIndex: number;
  /** Index in the current column, or in the current column × lane cell with swimlanes. */
  currentIndex: number;
  /** Lane ids, set only when the board has `swimlanes`. */
  previousLane?: string;
  currentLane?: string;
}

interface LaneCell<T> {
  column: string;
  lane: string;
  cards: readonly T[];
}

/** Emitted when a column header's move button changes the column order. */
export interface ElKanbanColumnMove {
  column: string;
  previousIndex: number;
  currentIndex: number;
}

/** Emitted when a column title is renamed from its header. */
export interface ElKanbanColumnRename {
  column: string;
  previousTitle: string;
  title: string;
}

/** Emitted when a column is removed from its header. */
export interface ElKanbanColumnRemove<T = unknown> {
  /** The removed column, with its cards, so the app can move them or undo. */
  column: ElKanbanColumn<T>;
  index: number;
}

/** Pixels the pointer must travel before a press on a column grip becomes a drag. */
const COLUMN_DRAG_THRESHOLD = 4;

interface ColumnDrag {
  id: string;
  pointerId: number;
  startX: number;
  startIndex: number;
  active: boolean;
  /** A reorder was applied and the DOM has not caught up yet. */
  pendingRender: boolean;
  stop: () => void;
}

let nextKanbanId = 0;

@Component({
  selector: 'el-kanban',
  imports: [
    NgTemplateOutlet,
    ElSortableGroup,
    ElSortableList,
    ElSortableItem,
    ElKanbanColumnHeader,
    ElKanbanLaneHeader,
  ],
  templateUrl: './kanban.html',
  styleUrl: './kanban.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-kanban',
  },
})
export class ElKanban<T = unknown> {
  /** Columns in display order, via `[(columns)]`. */
  readonly columns = model<readonly ElKanbanColumn<T>[]>([]);
  /** Accessible name of the board region. */
  readonly ariaLabel = input('Board');
  /** Card property used to track cards. */
  readonly track = input('id');
  /** Card property used for the handle name ("Move …") and announcements. */
  readonly labelKey = input('title');
  /** `aria-level` of the column headings. */
  readonly headingLevel = input<2 | 3 | 4 | 5 | 6>(3);
  /** Text shown in an empty column. */
  readonly emptyText = input('No cards');
  /**
   * Refuse cards from other columns once a column holds `limit` cards.
   * Cards already in the column can still be reordered and moved out.
   */
  readonly enforceLimits = input(false, { transform: booleanAttribute });
  /** Show a button in each column header that collapses the column. */
  readonly collapsible = input(false, { transform: booleanAttribute });
  /**
   * Show "move left" and "move right" buttons in each column header, and a
   * grip that moves the column by pointer drag.
   */
  readonly reorderableColumns = input(false, { transform: booleanAttribute });
  /** Show a rename button in each column header that edits the title in place. */
  readonly renamableColumns = input(false, { transform: booleanAttribute });
  /** Show a remove button in each column header. The column's cards go with it. */
  readonly removableColumns = input(false, { transform: booleanAttribute });
  /**
   * Rows across the columns, via `[(swimlanes)]`. Each column then holds one
   * drop target per lane. Moving a card to another lane writes the lane id to
   * the card's `laneKey` property, so cards must be objects. Cards whose lane
   * matches none of these show in the first lane.
   */
  readonly swimlanes = model<readonly ElKanbanSwimlane[]>([]);
  /** Card property holding the lane id. */
  readonly laneKey = input('lane');

  readonly cardMove = output<ElKanbanCardMove<T>>();
  /** A column was collapsed or expanded from its header button. */
  readonly columnToggle = output<{ column: string; collapsed: boolean }>();
  /** A column was moved with its header buttons. */
  readonly columnMove = output<ElKanbanColumnMove>();
  /** A column title was changed from its header. Not emitted for an empty or unchanged title. */
  readonly columnRename = output<ElKanbanColumnRename>();
  /** A column was removed from its header. `columns` no longer contains it. */
  readonly columnRemove = output<ElKanbanColumnRemove<T>>();
  /** A lane was collapsed or expanded from its header button. */
  readonly laneToggle = output<{ lane: string; collapsed: boolean }>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);

  /** Id of the column being dragged by its grip. */
  protected readonly draggingColumn = signal<string | null>(null);
  private columnDrag: ColumnDrag | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.columnDrag?.stop());
  }

  /** Id of the column whose title is being edited. */
  protected readonly editing = signal<string | null>(null);
  /** Polite live-region text for column moves and renames. */
  protected readonly announcement = signal('');

  private readonly cardDef = contentChild(ElKanbanCard);
  protected readonly cardTemplate = computed(
    () => this.cardDef()?.template ?? null,
  );

  protected readonly idPrefix = `el-kanban-${nextKanbanId++}`;

  protected headingId(column: ElKanbanColumn<T>): string {
    return `${this.idPrefix}-${column.id}`;
  }

  protected bodyId(column: ElKanbanColumn<T>): string {
    return `${this.idPrefix}-${column.id}-body`;
  }

  protected controlId(column: ElKanbanColumn<T>, control: string): string {
    return `${this.idPrefix}-${column.id}-${control}`;
  }

  protected laneHeadingId(lane: ElKanbanSwimlane): string {
    return `${this.idPrefix}-lane-${lane.id}`;
  }

  protected laneBodyId(lane: ElKanbanSwimlane): string {
    return `${this.idPrefix}-lane-${lane.id}-body`;
  }

  /** Sortable-list key of one column × lane cell. */
  protected cellKey(column: ElKanbanColumn<T>, lane: ElKanbanSwimlane): string {
    return `${column.id}\u241f${lane.id}`;
  }

  /** Cards of every column × lane cell, by cell key. */
  protected readonly cells = computed(() => {
    const cells = new Map<string, LaneCell<T>>();
    const lanes = this.swimlanes();
    if (!lanes.length) {
      return cells;
    }
    for (const column of this.columns()) {
      for (const lane of lanes) {
        cells.set(this.cellKey(column, lane), {
          column: column.id,
          lane: lane.id,
          cards: this.laneCards(column, lane.id),
        });
      }
    }
    return cells;
  });

  /** Grid tracks for the lane layout: narrow strips for collapsed columns. */
  protected readonly laneTracks = computed(() =>
    this.columns()
      .map((column) =>
        this.isCollapsed(column)
          ? 'var(--el-kanban-collapsed-width)'
          : 'minmax(var(--el-kanban-column-min), var(--el-kanban-column-max))',
      )
      .join(' '),
  );

  /** Lane a card shows in: its `laneKey` value, or the first lane when that matches none. */
  private laneOf(card: T): string {
    const lanes = this.swimlanes();
    const value =
      card !== null && typeof card === 'object'
        ? (card as Record<string, unknown>)[this.laneKey()]
        : undefined;
    return lanes.some((lane) => lane.id === value)
      ? (value as string)
      : (lanes[0]?.id ?? '');
  }

  private laneCards(column: ElKanbanColumn<T>, lane: string): T[] {
    return column.cards.filter((card) => this.laneOf(card) === lane);
  }

  protected isLaneCollapsed(lane: ElKanbanSwimlane): boolean {
    return this.collapsible() && !!lane.collapsed;
  }

  protected toggleLane(lane: ElKanbanSwimlane): void {
    const collapsed = !lane.collapsed;
    this.swimlanes.update((lanes) =>
      lanes.map((l) => (l.id === lane.id ? { ...l, collapsed } : l)),
    );
    this.laneToggle.emit({ lane: lane.id, collapsed });
  }

  protected laneCount(lane: ElKanbanSwimlane): number {
    return this.columns().reduce(
      (sum, column) => sum + this.laneCards(column, lane.id).length,
      0,
    );
  }

  protected laneCountLabel(lane: ElKanbanSwimlane): string {
    const count = this.laneCount(lane);
    return `${count} ${count === 1 ? 'card' : 'cards'}`;
  }

  /**
   * A column × lane cell changed. Rebuild the column's cards lane by lane, and
   * write the lane id to cards that arrived from another lane.
   */
  // Cards arrive untyped from the shared list template, hence `unknown`.
  protected setCellCards(columnId: string, laneId: string, cards: readonly unknown[]): void {
    const key = this.laneKey();
    const placed = (cards as readonly T[]).map((card) => {
      if (card === null || typeof card !== 'object') {
        return card;
      }
      const record = card as Record<string, unknown>;
      return record[key] === laneId ? card : ({ ...record, [key]: laneId } as T);
    });
    this.columns.update((columns) =>
      columns.map((column) =>
        column.id === columnId
          ? {
              ...column,
              cards: this.swimlanes().flatMap((lane) =>
                lane.id === laneId ? placed : this.laneCards(column, lane.id),
              ),
            }
          : column,
      ),
    );
  }

  protected moveColumn(column: ElKanbanColumn<T>, step: -1 | 1): void {
    const columns = this.columns();
    const previousIndex = columns.findIndex((c) => c.id === column.id);
    const currentIndex = previousIndex + step;
    if (previousIndex < 0 || currentIndex < 0 || currentIndex >= columns.length) {
      return;
    }
    const next = [...columns];
    next.splice(previousIndex, 1);
    next.splice(currentIndex, 0, column);
    this.columns.set(next);
    this.columnMove.emit({ column: column.id, previousIndex, currentIndex });
    this.announcement.set(
      `${column.title} moved to position ${currentIndex + 1} of ${next.length}.`,
    );

    // The @for moves the column's DOM node, which drops focus. Put it back on
    // the same button, or on the other one when this end is now disabled.
    const atEnd = step < 0 ? currentIndex === 0 : currentIndex === next.length - 1;
    const target = this.controlId(
      column,
      (step < 0) !== atEnd ? 'move-left' : 'move-right',
    );
    this.focusAfterRender(target);
  }

  protected removeColumn(column: ElKanbanColumn<T>): void {
    const columns = this.columns();
    const index = columns.findIndex((c) => c.id === column.id);
    if (index < 0) {
      return;
    }
    const next = columns.filter((c) => c.id !== column.id);
    this.columns.set(next);
    this.columnRemove.emit({ column, index });
    this.announcement.set(
      column.cards.length
        ? `${column.title} removed with ${column.cards.length} ${column.cards.length === 1 ? 'card' : 'cards'}.`
        : `${column.title} removed.`,
    );

    // The focused button is gone. Move to the same button on the column that
    // took its place, or the one before it, or the board.
    const neighbour = next[Math.min(index, next.length - 1)];
    if (neighbour) {
      this.focusAfterRender(this.controlId(neighbour, 'remove'));
    } else {
      afterNextRender(
        () =>
          this.host.nativeElement
            .querySelector<HTMLElement>('.el-kanban__board')
            ?.focus(),
        { injector: this.injector },
      );
    }
  }

  protected onGripPointerDown(column: ElKanbanColumn<T>, event: PointerEvent): void {
    if (event.button !== 0 || this.columnDrag || this.isCollapsed(column)) {
      return;
    }
    event.preventDefault();
    const startIndex = this.columns().findIndex((c) => c.id === column.id);
    const doc = this.document;
    const onMove = (e: PointerEvent) => this.onColumnDragMove(e);
    const onUp = (e: PointerEvent) => {
      if (e.pointerId === this.columnDrag?.pointerId) {
        this.endColumnDrag(false);
      }
    };
    const onCancel = (e: PointerEvent) => {
      if (e.pointerId === this.columnDrag?.pointerId) {
        this.endColumnDrag(true);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.endColumnDrag(true);
      }
    };
    // Listeners sit on the document rather than using pointer capture: the
    // column's node is moved in the DOM during the drag, which drops capture.
    doc.addEventListener('pointermove', onMove);
    doc.addEventListener('pointerup', onUp);
    doc.addEventListener('pointercancel', onCancel);
    doc.addEventListener('keydown', onKey, true);
    this.columnDrag = {
      id: column.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startIndex,
      active: false,
      pendingRender: false,
      stop: () => {
        doc.removeEventListener('pointermove', onMove);
        doc.removeEventListener('pointerup', onUp);
        doc.removeEventListener('pointercancel', onCancel);
        doc.removeEventListener('keydown', onKey, true);
      },
    };
  }

  private onColumnDragMove(event: PointerEvent): void {
    const drag = this.columnDrag;
    if (!drag || event.pointerId !== drag.pointerId) {
      return;
    }
    if (!drag.active) {
      if (Math.abs(event.clientX - drag.startX) < COLUMN_DRAG_THRESHOLD) {
        return;
      }
      drag.active = true;
      this.draggingColumn.set(drag.id);
    }
    if (drag.pendingRender) {
      return;
    }
    const sections = Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>(
        '.el-kanban__board > .el-kanban__column',
      ),
    );
    const columns = this.columns();
    const from = columns.findIndex((c) => c.id === drag.id);
    if (from < 0 || sections.length !== columns.length) {
      return;
    }
    // Swap with a neighbour once the pointer passes its middle.
    const middle = (i: number) => {
      const rect = sections[i].getBoundingClientRect();
      return rect.left + rect.width / 2;
    };
    let to = from;
    while (to + 1 < sections.length && event.clientX > middle(to + 1)) {
      to += 1;
    }
    while (to - 1 >= 0 && event.clientX < middle(to - 1)) {
      to -= 1;
    }
    if (to !== from) {
      this.placeColumn(drag.id, to);
      drag.pendingRender = true;
      afterNextRender(
        () => {
          if (this.columnDrag === drag) {
            drag.pendingRender = false;
          }
        },
        { injector: this.injector },
      );
    }
  }

  private endColumnDrag(cancel: boolean): void {
    const drag = this.columnDrag;
    if (!drag) {
      return;
    }
    drag.stop();
    this.columnDrag = null;
    this.draggingColumn.set(null);
    if (!drag.active) {
      return;
    }
    const columns = this.columns();
    const currentIndex = columns.findIndex((c) => c.id === drag.id);
    if (currentIndex < 0) {
      return;
    }
    if (cancel) {
      this.placeColumn(drag.id, drag.startIndex);
      return;
    }
    if (currentIndex !== drag.startIndex) {
      this.columnMove.emit({
        column: drag.id,
        previousIndex: drag.startIndex,
        currentIndex,
      });
      this.announcement.set(
        `${columns[currentIndex].title} moved to position ${currentIndex + 1} of ${columns.length}.`,
      );
    }
  }

  private placeColumn(id: string, index: number): void {
    const columns = this.columns();
    const from = columns.findIndex((c) => c.id === id);
    if (from < 0 || from === index) {
      return;
    }
    const next = [...columns];
    const [moved] = next.splice(from, 1);
    next.splice(index, 0, moved);
    this.columns.set(next);
  }

  protected startRename(column: ElKanbanColumn<T>): void {
    this.editing.set(column.id);
    afterNextRender(
      () => {
        const field = this.byId<HTMLInputElement>(this.controlId(column, 'title-input'));
        field?.focus();
        field?.select();
      },
      { injector: this.injector },
    );
  }

  protected onTitleKeydown(column: ElKanbanColumn<T>, event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.commitRename(column, (event.target as HTMLInputElement).value);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.endRename(column);
    }
  }

  protected commitRename(column: ElKanbanColumn<T>, value: string): void {
    if (this.editing() !== column.id) {
      return;
    }
    const title = value.trim();
    if (title && title !== column.title) {
      this.columns.update((columns) =>
        columns.map((c) => (c.id === column.id ? { ...c, title } : c)),
      );
      this.columnRename.emit({ column: column.id, previousTitle: column.title, title });
      this.announcement.set(`Column renamed to ${title}.`);
    }
    this.endRename(column);
  }

  private endRename(column: ElKanbanColumn<T>): void {
    if (this.editing() !== column.id) {
      return;
    }
    this.editing.set(null);
    this.focusAfterRender(this.controlId(column, 'rename'));
  }

  private focusAfterRender(id: string): void {
    afterNextRender(() => this.byId<HTMLElement>(id)?.focus(), {
      injector: this.injector,
    });
  }

  private byId<E extends HTMLElement>(id: string): E | null {
    return this.host.nativeElement.querySelector<E>(`[id="${id}"]`);
  }

  protected isCollapsed(column: ElKanbanColumn<T>): boolean {
    return this.collapsible() && !!column.collapsed;
  }

  /** At its limit with `enforceLimits` on: takes no cards from other columns. */
  protected isFull(column: ElKanbanColumn<T>): boolean {
    return (
      this.enforceLimits() &&
      column.limit !== undefined &&
      column.cards.length >= column.limit
    );
  }

  protected toggle(column: ElKanbanColumn<T>): void {
    const collapsed = !column.collapsed;
    this.columns.update((columns) =>
      columns.map((c) => (c.id === column.id ? { ...c, collapsed } : c)),
    );
    this.columnToggle.emit({ column: column.id, collapsed });
  }

  protected isOverLimit(column: ElKanbanColumn<T>): boolean {
    return column.limit !== undefined && column.cards.length > column.limit;
  }

  protected countText(column: ElKanbanColumn<T>): string {
    const count = column.cards.length;
    return column.limit === undefined
      ? `${count}`
      : `${count} / ${column.limit}`;
  }

  protected countLabel(column: ElKanbanColumn<T>): string {
    const count = column.cards.length;
    const parts = [`${count} ${count === 1 ? 'card' : 'cards'}`];
    if (column.limit !== undefined) {
      parts.push(`limit ${column.limit}`);
    }
    if (this.isOverLimit(column)) {
      parts.push('over limit');
    } else if (this.isFull(column)) {
      parts.push('full');
    }
    if (column.locked) {
      parts.push('locked');
    }
    return parts.join(', ');
  }

  protected cardLabel(card: T): string {
    if (typeof card === 'string' || typeof card === 'number') {
      return String(card);
    }
    if (card !== null && typeof card === 'object') {
      const value = (card as Record<string, unknown>)[this.labelKey()];
      if (typeof value === 'string' || typeof value === 'number') {
        return String(value);
      }
    }
    return '';
  }

  protected setCards(id: string, cards: readonly unknown[]): void {
    this.columns.update((columns) =>
      columns.map((column) =>
        column.id === id ? { ...column, cards: cards as readonly T[] } : column,
      ),
    );
  }

  protected onReorder(
    id: string,
    event: ElSortableListReorder<unknown>,
    lane?: string,
  ): void {
    this.cardMove.emit({
      card: event.item as T,
      previousColumn: id,
      currentColumn: id,
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
      ...(lane === undefined ? {} : { previousLane: lane, currentLane: lane }),
    });
  }

  protected onTransfer(event: ElSortableTransfer): void {
    const from = this.cells().get(event.previousKey);
    const to = this.cells().get(event.currentKey);
    this.cardMove.emit({
      card: event.item as T,
      previousColumn: from?.column ?? event.previousKey,
      currentColumn: to?.column ?? event.currentKey,
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
      ...(from && to ? { previousLane: from.lane, currentLane: to.lane } : {}),
    });
  }
}
