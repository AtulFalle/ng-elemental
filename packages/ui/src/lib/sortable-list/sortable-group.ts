import { Directive, output } from '@angular/core';

/**
 * The part of `el-sortable-list` the group talks to. Kept as an interface so
 * this file does not import the component (the component imports the group).
 */
export interface ElSortableGroupMember {
  readonly host: HTMLElement;
  /** True when the list accepts no moves in or out. */
  isDisabled(): boolean;
  /** False when rows from other lists cannot be dropped into this list. */
  acceptsIncoming(): boolean;
}

/** Emitted by `[elSortableGroup]` when a row moves from one list to another. */
export interface ElSortableTransfer<T = unknown> {
  item: T;
  /** `key` of the list the row left. */
  previousKey: string;
  /** `key` of the list the row landed in. */
  currentKey: string;
  previousIndex: number;
  currentIndex: number;
}

/**
 * Connects every `el-sortable-list` inside it, so rows can be dragged or
 * moved with Left/Right arrows from one list to another.
 *
 * ```html
 * <div elSortableGroup (transfer)="save($event)">
 *   <el-sortable-list key="todo" [(items)]="todo" />
 *   <el-sortable-list key="done" [(items)]="done" />
 * </div>
 * ```
 */
@Directive({
  selector: '[elSortableGroup]',
  exportAs: 'elSortableGroup',
})
export class ElSortableGroup {
  /** A row moved between two lists. Both lists' `items` are already updated. */
  readonly transfer = output<ElSortableTransfer>();

  private readonly members: ElSortableGroupMember[] = [];

  /**
   * List that holds a keyboard-grabbed row. Keys pressed on another list's
   * handle before focus has caught up are forwarded to it. @internal
   */
  holder: ElSortableGroupMember | null = null;

  /** @internal */
  register(member: ElSortableGroupMember): void {
    if (!this.members.includes(member)) {
      this.members.push(member);
    }
  }

  /** @internal */
  unregister(member: ElSortableGroupMember): void {
    const index = this.members.indexOf(member);
    if (index >= 0) {
      this.members.splice(index, 1);
    }
    if (this.holder === member) {
      this.holder = null;
    }
  }

  /** Enabled lists in document order. @internal */
  lists(): ElSortableGroupMember[] {
    return this.members
      .filter((member) => !member.isDisabled())
      .sort((a, b) =>
        a.host.compareDocumentPosition(b.host) &
        Node.DOCUMENT_POSITION_FOLLOWING
          ? -1
          : 1,
      );
  }

  /**
   * Lists a row that started in `origin` can be dropped into: `origin` itself
   * and every enabled list that accepts incoming rows. @internal
   */
  targets(origin: ElSortableGroupMember): ElSortableGroupMember[] {
    return this.lists().filter(
      (member) => member === origin || member.acceptsIncoming(),
    );
  }

  /**
   * The list before (`-1`) or after (`1`) `from` that the row can move to,
   * skipping lists that refuse rows from `origin`, or `null` at either end.
   * @internal
   */
  neighbour(
    from: ElSortableGroupMember,
    direction: -1 | 1,
    origin: ElSortableGroupMember = from,
  ): ElSortableGroupMember | null {
    const lists = this.targets(origin);
    if (!lists.includes(from)) {
      lists.push(from);
      lists.sort((a, b) =>
        a.host.compareDocumentPosition(b.host) &
        Node.DOCUMENT_POSITION_FOLLOWING
          ? -1
          : 1,
      );
    }
    const index = lists.indexOf(from);
    if (index < 0) {
      return null;
    }
    return lists[index + direction] ?? null;
  }

  /** @internal */
  emitTransfer(event: ElSortableTransfer): void {
    this.transfer.emit(event);
  }
}
