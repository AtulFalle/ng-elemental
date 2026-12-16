import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { ElSortableGroup, type ElSortableGroupMember } from './sortable-group';
import { ElSortableItem } from './sortable-item-def';
import {
  type ElSortableRect,
  moveSortableItem,
  sortableEdgeSpeed,
  sortableInsertIndex,
  sortableShift,
  sortableTargetIndex,
  transferSortableItem,
} from './sortable-list-utils';

export { ElSortableGroup, type ElSortableTransfer } from './sortable-group';
export {
  ElSortableItem,
  type ElSortableItemContext,
} from './sortable-item-def';
export {
  moveSortableItem,
  sortableEdgeSpeed,
  sortableInsertIndex,
  sortableShift,
  sortableTargetIndex,
  transferSortableItem,
  type ElSortableRect,
} from './sortable-list-utils';

/** Emitted once per completed move (keyboard drop or pointer release). */
export interface ElSortableListReorder<T = unknown> {
  item: T;
  previousIndex: number;
  currentIndex: number;
}

interface KeyboardGrab<T> {
  /** Index in the list the row started in. */
  from: number;
  /** Index in this list's preview. */
  index: number;
  /** List the row started in, when it is not this one. */
  origin: ElSortableList<T> | null;
}

interface PointerDrag<T> {
  from: number;
  target: number;
  dx: number;
  dy: number;
  step: number;
  /** Another list in the group the row is over, or `null` for this list. */
  over: ElSortableList<T> | null;
}

interface PendingPointer {
  pointerId: number;
  startX: number;
  startY: number;
  /** Latest pointer position, read by the auto-scroll loop. */
  x: number;
  y: number;
  from: number;
}

/** A scrollable ancestor and its scroll position when the drag started. */
interface ScrollOrigin {
  element: Element;
  left: number;
  top: number;
  /** Scroll range when the drag started. The dragged row's transform widens it. */
  maxLeft: number;
  maxTop: number;
  /** Inline `scroll-snap-type` to restore after the drag. */
  snap: string;
}

interface GroupSnapshot<T> {
  list: ElSortableList<T>;
  box: DOMRect;
  rects: ElSortableRect[];
}

/** Pixels the pointer must travel before a press on the handle becomes a drag. */
const DRAG_THRESHOLD = 4;
/** Distance from a scroll container's side, in rem, where auto-scroll starts. */
const SCROLL_EDGE_REM = 3;
/** Auto-scroll speed at the very side, in rem per frame. */
const SCROLL_SPEED_REM = 1;

const INSTRUCTIONS =
  'Press Space or Enter to pick up. Use the arrow keys to move, Space or Enter to drop, Escape to cancel.';
const GROUP_INSTRUCTIONS =
  'Press Space or Enter to pick up. Use the Up and Down arrow keys to move, Left and Right to move to another list, Space or Enter to drop, Escape to cancel.';

let nextSortableListId = 0;

@Component({
  selector: 'el-sortable-list',
  imports: [NgTemplateOutlet],
  templateUrl: './sortable-list.html',
  styleUrl: './sortable-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-sortable-list',
    '[class.el-sortable-list--dragging]': 'drag() !== null',
    '[class.el-sortable-list--receiving]': 'incoming() !== null',
    '[class.el-sortable-list--grouped]': 'group !== null',
    '[class.el-sortable-list--disabled]': 'disabled()',
  },
})
export class ElSortableList<T = unknown> implements ElSortableGroupMember {
  /** Rows in display order. Updated once per completed move. */
  readonly items = model<readonly T[]>([]);
  /** Property used to track rows. Falls back to the index when missing. */
  readonly track = input('id');
  /** Property read for the handle name and announcements. Primitives are used as-is. */
  readonly labelKey = input('label');
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  /**
   * Set to `false` to stop rows from other lists in the group being dropped
   * here, for example when the list is full. Its own rows can still be
   * reordered and moved out.
   */
  readonly acceptIncoming = input(true, { transform: booleanAttribute });
  /** Identifies this list in `(transfer)` events of an `[elSortableGroup]`. */
  readonly key = input(`el-sortable-list-${nextSortableListId}`);
  /**
   * Screen reader instructions read with each handle. The default mentions
   * Left/Right when the list is inside an `[elSortableGroup]`.
   */
  readonly instructions = input<string>();
  /**
   * Scroll the nearest scrollable ancestors (and the page) while a row is
   * dragged near their edges, so it can reach lists that are out of view.
   */
  readonly autoScroll = input(true, { transform: booleanAttribute });

  readonly reorder = output<ElSortableListReorder<T>>();

  /** @internal */
  readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly group = inject(ElSortableGroup, { optional: true });
  private readonly injector = inject(Injector);
  private readonly itemDef = contentChild(ElSortableItem);

  protected readonly instructionsId = `el-sortable-list-${nextSortableListId++}-instructions`;
  protected readonly instructionsText = computed(
    () =>
      this.instructions() ?? (this.group ? GROUP_INSTRUCTIONS : INSTRUCTIONS),
  );
  protected readonly itemTemplate = computed(
    () => this.itemDef()?.template ?? null,
  );

  /** Order shown while a keyboard grab is in progress. */
  private readonly preview = signal<readonly T[] | null>(null);
  private readonly activeIndex = signal(0);
  protected readonly grabbed = signal<KeyboardGrab<T> | null>(null);
  protected readonly drag = signal<PointerDrag<T> | null>(null);
  /** A row from another list is being dragged over this one. */
  protected readonly incoming = signal<{ target: number; step: number } | null>(
    null,
  );
  protected readonly announcement = signal('');

  private pending: PendingPointer | null = null;
  private rects: ElSortableRect[] = [];
  private snapshot: GroupSnapshot<T>[] = [];
  private scrollOrigins: ScrollOrigin[] = [];
  private scrollFrame = 0;

  protected readonly view = computed(() => this.preview() ?? this.items());

  protected readonly tabStop = computed(() =>
    Math.max(0, Math.min(this.activeIndex(), this.view().length - 1)),
  );

  protected readonly transforms = computed(() => {
    const drag = this.drag();
    const incoming = this.incoming();
    return this.view().map((_, index) => {
      if (incoming) {
        return index >= incoming.target
          ? `translateY(${incoming.step}px)`
          : null;
      }
      if (!drag) {
        return null;
      }
      if (index === drag.from) {
        return this.group
          ? `translate(${drag.dx}px, ${drag.dy}px)`
          : `translateY(${drag.dy}px)`;
      }
      const offset = drag.over
        ? index > drag.from
          ? -drag.step
          : 0
        : sortableShift(index, drag.from, drag.target, drag.step);
      return offset === 0 ? null : `translateY(${offset}px)`;
    });
  });

  constructor() {
    this.group?.register(this);
    inject(DestroyRef).onDestroy(() => {
      this.stopAutoScroll();
      this.group?.unregister(this);
    });
  }

  /** @internal */
  isDisabled(): boolean {
    return this.disabled();
  }

  /** @internal */
  acceptsIncoming(): boolean {
    return this.acceptIncoming();
  }

  protected rowId(item: T, index: number): unknown {
    if (item !== null && typeof item === 'object') {
      const value = (item as Record<string, unknown>)[this.track()];
      return value ?? index;
    }
    return item ?? index;
  }

  protected label(item: T, index: number): string {
    if (typeof item === 'string' || typeof item === 'number') {
      return String(item);
    }
    if (item !== null && typeof item === 'object') {
      const value = (item as Record<string, unknown>)[this.labelKey()];
      if (typeof value === 'string' || typeof value === 'number') {
        return String(value);
      }
    }
    return `Item ${index + 1}`;
  }

  /** Accessible name of the list, used when announcing moves between lists. */
  private listName(): string {
    const label = this.ariaLabel();
    if (label) {
      return label;
    }
    const ids = this.ariaLabelledby().split(/\s+/).filter(Boolean);
    const text = ids
      .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
    return text || this.key();
  }

  protected onFocus(index: number): void {
    this.activeIndex.set(index);
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    if (this.disabled()) {
      return;
    }
    if (this.drag()) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.cancelPointer();
      }
      return;
    }

    const grab = this.grabbed();
    const holder = this.group?.holder as ElSortableList<T> | null | undefined;
    if (!grab && holder && holder !== this) {
      // Focus has not reached the row's new list yet (fast key presses).
      const held = holder.grabbed();
      if (held) {
        holder.onKeydown(event, held.index);
      }
      return;
    }
    const last = this.view().length - 1;

    switch (event.key) {
      case ' ':
      case 'Enter':
        event.preventDefault();
        if (grab) {
          this.drop();
        } else {
          this.pickUp(index);
        }
        return;
      case 'Escape':
        if (grab) {
          event.preventDefault();
          this.cancelGrab();
        }
        return;
      case 'ArrowLeft':
      case 'ArrowRight':
        if (grab && this.group) {
          event.preventDefault();
          this.moveToList(event.key === 'ArrowLeft' ? -1 : 1);
        }
        return;
      case 'ArrowUp':
      case 'ArrowDown':
      case 'Home':
      case 'End': {
        event.preventDefault();
        const dest =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : Math.max(
                  0,
                  Math.min(last, index + (event.key === 'ArrowUp' ? -1 : 1)),
                );
        if (grab) {
          this.moveGrabbed(dest);
        } else {
          this.focusHandle(dest);
        }
        return;
      }
    }
  }

  protected onFocusout(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (this.grabbed() && next instanceof Node && !this.host.contains(next)) {
      this.drop();
    }
  }

  protected onPointerDown(event: PointerEvent, index: number): void {
    if (this.disabled() || this.grabbed() || event.button !== 0) {
      return;
    }
    this.pending = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      from: index,
    };
    const handle = event.currentTarget as HTMLElement | null;
    try {
      handle?.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic or already-released pointers cannot be captured; the drag
      // still works while the pointer stays over the handle.
    }
  }

  protected onPointerMove(event: PointerEvent): void {
    const pending = this.pending;
    if (!pending || event.pointerId !== pending.pointerId) {
      return;
    }
    pending.x = event.clientX;
    pending.y = event.clientY;
    if (!this.drag()) {
      const dx = event.clientX - pending.startX;
      const dy = event.clientY - pending.startY;
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) {
        return;
      }
      this.startPointerDrag(pending.from, dx, dy);
      return;
    }
    event.preventDefault();
    this.updateDrag();
  }

  /**
   * Recomputes the drag from the latest pointer position. Rows and lists were
   * measured when the drag started, so scrolling since then is added back to
   * the pointer to compare it with those measurements.
   */
  private updateDrag(): void {
    const pending = this.pending;
    const drag = this.drag();
    if (!pending || !drag) {
      return;
    }
    const scroll = this.scrollDelta();
    const dx = pending.x - pending.startX + scroll.x;
    const dy = pending.y - pending.startY + scroll.y;
    const over = this.listUnder(pending.x + scroll.x, pending.y + scroll.y);
    if (drag.over && drag.over !== over) {
      drag.over.incoming.set(null);
    }
    if (over) {
      const dragged = this.rects[drag.from];
      const centre = dragged ? dragged.top + dragged.height / 2 + dy : 0;
      const entry = this.snapshot.find((s) => s.list === over);
      const target = sortableInsertIndex(entry?.rects ?? [], centre);
      over.incoming.set({ target, step: drag.step });
      this.drag.set({ ...drag, dx, dy, over, target });
      return;
    }
    this.drag.set({
      ...drag,
      dx,
      dy,
      over: null,
      target: sortableTargetIndex(this.rects, drag.from, dy),
    });
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.pending || event.pointerId !== this.pending.pointerId) {
      return;
    }
    this.pending = null;
    this.stopAutoScroll();
    const drag = this.drag();
    if (!drag) {
      return;
    }
    this.drag.set(null);
    this.snapshot = [];
    if (drag.over) {
      drag.over.incoming.set(null);
      this.transferTo(drag.over, drag.from, drag.target);
      drag.over.focusHandle(
        Math.min(drag.target, drag.over.items().length - 1),
      );
      return;
    }
    this.commit(drag.from, drag.target);
    this.focusHandle(drag.target);
  }

  protected onPointerCancel(): void {
    if (this.drag()) {
      this.cancelPointer();
    }
    this.pending = null;
  }

  /** Another enabled list in the group under the given point, if any. */
  private listUnder(x: number, y: number): ElSortableList<T> | null {
    for (const entry of this.snapshot) {
      const { box } = entry;
      if (
        entry.list !== this &&
        x >= box.left &&
        x <= box.right &&
        y >= box.top &&
        y <= box.bottom
      ) {
        return entry.list;
      }
    }
    return null;
  }

  private startPointerDrag(from: number, dx: number, dy: number): void {
    this.rects = this.measureRows();
    const first = this.rects[0];
    const second = this.rects[1];
    const gap = first && second ? second.top - (first.top + first.height) : 0;
    const step = (this.rects[from]?.height ?? 0) + Math.max(0, gap);
    this.snapshot = this.group
      ? (this.group.targets(this) as ElSortableList<T>[]).map((list) => ({
          list,
          box: list.listElement().getBoundingClientRect(),
          rects: list.measureRows(),
        }))
      : [];
    this.drag.set({
      from,
      target: sortableTargetIndex(this.rects, from, dy),
      dx,
      dy,
      step,
      over: null,
    });
    const items = this.view();
    this.announce(
      `Picked up ${this.label(items[from], from)}. Position ${from + 1} of ${items.length}.`,
    );
    this.startAutoScroll();
  }

  private startAutoScroll(): void {
    this.scrollOrigins = scrollParents(this.host).map((element) => ({
      element,
      left: element.scrollLeft,
      top: element.scrollTop,
      maxLeft: element.scrollWidth - element.clientWidth,
      maxTop: element.scrollHeight - element.clientHeight,
      snap: element instanceof HTMLElement ? element.style.scrollSnapType : '',
    }));
    if (
      !this.autoScroll() ||
      !this.scrollOrigins.length ||
      typeof requestAnimationFrame !== 'function'
    ) {
      return;
    }
    const rem =
      parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const edge = SCROLL_EDGE_REM * rem;
    const max = SCROLL_SPEED_REM * rem;
    // Scroll snapping would pull each small step back to the last snap point.
    for (const { element } of this.scrollOrigins) {
      if (element instanceof HTMLElement) {
        element.style.scrollSnapType = 'none';
      }
    }
    let last = this.scrollDelta();
    const tick = () => {
      this.scrollFrame = 0;
      const pending = this.pending;
      if (!pending || !this.drag()) {
        return;
      }
      // Innermost container first: the board scrolls before the page does.
      for (const { element, maxLeft, maxTop } of this.scrollOrigins) {
        const box = viewportBox(element);
        const inX = pending.x >= box.left && pending.x <= box.right;
        const inY = pending.y >= box.top && pending.y <= box.bottom;
        const vx = inY
          ? sortableEdgeSpeed(pending.x, box.left, box.right, edge, max)
          : 0;
        const vy = inX
          ? sortableEdgeSpeed(pending.y, box.top, box.bottom, edge, max)
          : 0;
        if (!vx && !vy) {
          continue;
        }
        const { scrollLeft, scrollTop } = element;
        element.scrollLeft = clamp(
          scrollLeft + vx,
          Math.max(scrollLeft, maxLeft),
        );
        element.scrollTop = clamp(scrollTop + vy, Math.max(scrollTop, maxTop));
        if (
          element.scrollLeft !== scrollLeft ||
          element.scrollTop !== scrollTop
        ) {
          break;
        }
      }
      // Also catches wheel or touchpad scrolling during the drag.
      const delta = this.scrollDelta();
      if (delta.x !== last.x || delta.y !== last.y) {
        last = delta;
        this.updateDrag();
      }
      this.scrollFrame = requestAnimationFrame(tick);
    };
    this.scrollFrame = requestAnimationFrame(tick);
  }

  private stopAutoScroll(): void {
    if (this.scrollFrame) {
      cancelAnimationFrame(this.scrollFrame);
      this.scrollFrame = 0;
    }
    for (const { element, snap } of this.scrollOrigins) {
      if (element instanceof HTMLElement) {
        element.style.scrollSnapType = snap;
      }
    }
    this.scrollOrigins = [];
  }

  /** How far the scrollable ancestors have scrolled since the drag started. */
  private scrollDelta(): { x: number; y: number } {
    let x = 0;
    let y = 0;
    for (const origin of this.scrollOrigins) {
      x += origin.element.scrollLeft - origin.left;
      y += origin.element.scrollTop - origin.top;
    }
    return { x, y };
  }

  private cancelPointer(): void {
    const drag = this.drag();
    this.pending = null;
    this.stopAutoScroll();
    this.drag.set(null);
    this.snapshot = [];
    if (drag) {
      drag.over?.incoming.set(null);
      const items = this.view();
      this.announce(
        `Reorder cancelled. ${this.label(items[drag.from], drag.from)} returned to position ${drag.from + 1} of ${items.length}.`,
      );
    }
  }

  private pickUp(index: number): void {
    const items = this.items();
    if (!items.length) {
      return;
    }
    this.preview.set([...items]);
    this.grabbed.set({ from: index, index, origin: null });
    this.setHolder(this);
    this.announce(
      `Picked up ${this.label(items[index], index)}. Position ${index + 1} of ${items.length}.`,
    );
  }

  private moveGrabbed(dest: number): void {
    const grab = this.grabbed();
    const current = this.preview();
    if (!grab || !current || dest === grab.index) {
      return;
    }
    const next = moveSortableItem(current, grab.index, dest);
    this.preview.set(next);
    this.grabbed.set({ ...grab, index: dest });
    this.announce(
      `${this.label(next[dest], dest)} moved to position ${dest + 1} of ${next.length}.`,
    );
    this.focusHandle(dest);
  }

  /** Keyboard: hand the grabbed row to the previous or next list in the group. */
  private moveToList(direction: -1 | 1): void {
    const grab = this.grabbed();
    const current = this.preview();
    const origin = grab?.origin ?? this;
    const target = this.group?.neighbour(this, direction, origin) as
      ElSortableList<T> | null | undefined;
    if (!grab || !current || !target) {
      return;
    }
    const item = current[grab.index];
    this.grabbed.set(null);
    this.preview.set(
      origin === this ? current.filter((_, i) => i !== grab.index) : null,
    );
    target.receiveGrab(item, grab.index, origin, grab.from);
  }

  /** Keyboard: a grabbed row arrives from another list in the group. */
  private receiveGrab(
    item: T,
    index: number,
    origin: ElSortableList<T>,
    from: number,
  ): void {
    const items = this.items();
    const base =
      origin === this ? items.filter((_, i) => i !== from) : [...items];
    const at = Math.max(0, Math.min(index, base.length));
    base.splice(at, 0, item);
    this.setHolder(this);
    this.preview.set(base);
    this.grabbed.set({
      from,
      index: at,
      origin: origin === this ? null : origin,
    });
    this.announce(
      `${this.label(item, at)} moved to ${this.listName()}, position ${at + 1} of ${base.length}.`,
    );
    this.focusHandle(at);
  }

  private drop(): void {
    const grab = this.grabbed();
    if (!grab) {
      return;
    }
    this.setHolder(null);
    if (!grab.origin) {
      this.preview.set(null);
      this.grabbed.set(null);
      this.commit(grab.from, grab.index);
      return;
    }
    const origin = grab.origin;
    const next = this.preview() ?? this.items();
    const item = next[grab.index];
    const source = origin.items().filter((_, i) => i !== grab.from);
    origin.preview.set(null);
    origin.items.set(source);
    this.preview.set(null);
    this.grabbed.set(null);
    this.items.set(next);
    this.activeIndex.set(grab.index);
    this.group?.emitTransfer({
      item,
      previousKey: origin.key(),
      currentKey: this.key(),
      previousIndex: grab.from,
      currentIndex: grab.index,
    });
    this.announce(
      `${this.label(item, grab.index)} dropped in ${this.listName()} at position ${grab.index + 1} of ${next.length}.`,
    );
  }

  private cancelGrab(): void {
    const grab = this.grabbed();
    if (!grab) {
      return;
    }
    this.setHolder(null);
    this.preview.set(null);
    this.grabbed.set(null);
    const home = grab.origin ?? this;
    home.preview.set(null);
    const items = home.items();
    home.announce(
      `Reorder cancelled. ${home.label(items[grab.from], grab.from)} returned to position ${grab.from + 1} of ${items.length}.`,
    );
    home.focusHandle(grab.from);
  }

  private commit(from: number, to: number): void {
    const items = this.items();
    const item = items[from];
    const label = this.label(item, from);
    if (from !== to) {
      this.items.set(moveSortableItem(items, from, to));
      this.reorder.emit({ item, previousIndex: from, currentIndex: to });
    }
    this.activeIndex.set(to);
    this.announce(
      from === to
        ? `${label} dropped. Position ${to + 1} of ${items.length} unchanged.`
        : `${label} dropped at position ${to + 1} of ${items.length}.`,
    );
  }

  /** Pointer: move the row at `from` into `target` at index `to`. */
  private transferTo(
    target: ElSortableList<T>,
    from: number,
    to: number,
  ): void {
    const moved = transferSortableItem(this.items(), target.items(), from, to);
    const at = Math.max(0, Math.min(to, moved.target.length - 1));
    const item = moved.target[at];
    this.items.set(moved.source);
    target.items.set(moved.target);
    target.activeIndex.set(at);
    this.group?.emitTransfer({
      item,
      previousKey: this.key(),
      currentKey: target.key(),
      previousIndex: from,
      currentIndex: at,
    });
    target.announce(
      `${target.label(item, at)} dropped in ${target.listName()} at position ${at + 1} of ${moved.target.length}.`,
    );
  }

  private setHolder(list: ElSortableList<T> | null): void {
    if (this.group) {
      this.group.holder = list;
    }
  }

  private announce(message: string): void {
    this.announcement.set(message);
  }

  private focusHandle(index: number): void {
    this.activeIndex.set(index);
    afterNextRender(
      {
        write: () => {
          const handle = this.handleElements()[index];
          if (handle && handle !== document.activeElement) {
            handle.focus();
          }
        },
      },
      { injector: this.injector },
    );
  }

  private listElement(): HTMLElement {
    return (
      this.host.querySelector<HTMLElement>(
        ':scope > .el-sortable-list__list',
      ) ?? this.host
    );
  }

  private measureRows(): ElSortableRect[] {
    return this.rowElements().map((row) => {
      const rect = row.getBoundingClientRect();
      return { top: rect.top, height: rect.height };
    });
  }

  private rowElements(): HTMLElement[] {
    return Array.from(
      this.host.querySelectorAll<HTMLElement>(
        ':scope > .el-sortable-list__list > .el-sortable-list__item',
      ),
    );
  }

  private handleElements(): HTMLElement[] {
    return this.rowElements()
      .map((row) =>
        row.querySelector<HTMLElement>(':scope > .el-sortable-list__handle'),
      )
      .filter((handle): handle is HTMLElement => handle !== null);
  }
}

/**
 * Ancestors of `element` that scroll on either axis, innermost first, ending
 * with the page's scrolling element.
 */
function scrollParents(element: HTMLElement): Element[] {
  const parents: Element[] = [];
  const page = document.scrollingElement;
  let node = element.parentElement;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = getComputedStyle(node);
    if (/auto|scroll|overlay/.test(`${style.overflowX} ${style.overflowY}`)) {
      parents.push(node);
    }
    node = node.parentElement;
  }
  if (page) {
    parents.push(page);
  }
  return parents;
}

/** Visible box of a scroll container; the whole viewport for the page. */
function viewportBox(element: Element): {
  left: number;
  top: number;
  right: number;
  bottom: number;
} {
  if (element === document.scrollingElement) {
    return { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  }
  const rect = element.getBoundingClientRect();
  return {
    left: rect.left,
    top: rect.top,
    right: rect.left + element.clientWidth,
    bottom: rect.top + element.clientHeight,
  };
}

function clamp(value: number, max: number): number {
  return Math.max(0, Math.min(max, value));
}
