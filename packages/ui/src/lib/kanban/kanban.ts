import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  input,
  model,
  output,
} from '@angular/core';
import {
  ElSortableGroup,
  ElSortableItem,
  ElSortableList,
  type ElSortableListReorder,
  type ElSortableTransfer,
} from '../sortable-list/sortable-list';
import { ElKanbanCard } from './kanban-card-def';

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

/** Emitted once per completed move, within a column or between two. */
export interface ElKanbanCardMove<T = unknown> {
  card: T;
  previousColumn: string;
  currentColumn: string;
  previousIndex: number;
  currentIndex: number;
}

let nextKanbanId = 0;

@Component({
  selector: 'el-kanban',
  imports: [NgTemplateOutlet, ElSortableGroup, ElSortableList, ElSortableItem],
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

  readonly cardMove = output<ElKanbanCardMove<T>>();
  /** A column was collapsed or expanded from its header button. */
  readonly columnToggle = output<{ column: string; collapsed: boolean }>();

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

  protected setCards(id: string, cards: readonly T[]): void {
    this.columns.update((columns) =>
      columns.map((column) =>
        column.id === id ? { ...column, cards } : column,
      ),
    );
  }

  protected onReorder(id: string, event: ElSortableListReorder<T>): void {
    this.cardMove.emit({
      card: event.item,
      previousColumn: id,
      currentColumn: id,
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
    });
  }

  protected onTransfer(event: ElSortableTransfer): void {
    this.cardMove.emit({
      card: event.item as T,
      previousColumn: event.previousKey,
      currentColumn: event.currentKey,
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
    });
  }
}
