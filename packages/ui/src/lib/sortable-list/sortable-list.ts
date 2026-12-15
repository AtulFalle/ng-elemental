import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { ElSortableItem } from './sortable-item-def';
import {
  type ElSortableRect,
  moveSortableItem,
  sortableShift,
  sortableTargetIndex,
} from './sortable-list-utils';

export {
  ElSortableItem,
  type ElSortableItemContext,
} from './sortable-item-def';
export {
  moveSortableItem,
  sortableShift,
  sortableTargetIndex,
  type ElSortableRect,
} from './sortable-list-utils';

/** Emitted once per completed move (keyboard drop or pointer release). */
export interface ElSortableListReorder<T = unknown> {
  item: T;
  previousIndex: number;
  currentIndex: number;
}

interface KeyboardGrab {
  from: number;
  index: number;
}

interface PointerDrag {
  from: number;
  target: number;
  dy: number;
  step: number;
}

interface PendingPointer {
  pointerId: number;
  startY: number;
  from: number;
}

/** Pixels the pointer must travel before a press on the handle becomes a drag. */
const DRAG_THRESHOLD = 4;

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
    '[class.el-sortable-list--disabled]': 'disabled()',
  },
})
export class ElSortableList<T = unknown> {
  /** Rows in display order. Updated once per completed move. */
  readonly items = model<readonly T[]>([]);
  /** Property used to track rows. Falls back to the index when missing. */
  readonly track = input('id');
  /** Property read for the handle name and announcements. Primitives are used as-is. */
  readonly labelKey = input('label');
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Screen reader instructions read with each handle. */
  readonly instructions = input(
    'Press Space or Enter to pick up. Use the arrow keys to move, Space or Enter to drop, Escape to cancel.',
  );

  readonly reorder = output<ElSortableListReorder<T>>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly itemDef = contentChild(ElSortableItem);

  protected readonly instructionsId = `el-sortable-list-${nextSortableListId++}-instructions`;
  protected readonly itemTemplate = computed(
    () => this.itemDef()?.template ?? null,
  );

  /** Order shown while a keyboard grab is in progress. */
  private readonly preview = signal<readonly T[] | null>(null);
  private readonly activeIndex = signal(0);
  protected readonly grabbed = signal<KeyboardGrab | null>(null);
  protected readonly drag = signal<PointerDrag | null>(null);
  protected readonly announcement = signal('');

  private pending: PendingPointer | null = null;
  private rects: ElSortableRect[] = [];

  protected readonly view = computed(() => this.preview() ?? this.items());

  protected readonly tabStop = computed(() =>
    Math.max(0, Math.min(this.activeIndex(), this.view().length - 1)),
  );

  protected readonly transforms = computed(() => {
    const drag = this.drag();
    return this.view().map((_, index) => {
      if (!drag) {
        return null;
      }
      const offset =
        index === drag.from
          ? drag.dy
          : sortableShift(index, drag.from, drag.target, drag.step);
      return offset === 0 ? null : `translateY(${offset}px)`;
    });
  });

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
    if (
      this.grabbed() &&
      next instanceof Node &&
      !this.host.nativeElement.contains(next)
    ) {
      this.drop();
    }
  }

  protected onPointerDown(event: PointerEvent, index: number): void {
    if (this.disabled() || this.grabbed() || event.button !== 0) {
      return;
    }
    this.pending = {
      pointerId: event.pointerId,
      startY: event.clientY,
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
    const dy = event.clientY - pending.startY;
    const drag = this.drag();
    if (!drag) {
      if (Math.abs(dy) < DRAG_THRESHOLD) {
        return;
      }
      this.startPointerDrag(pending.from, dy);
      return;
    }
    event.preventDefault();
    this.drag.set({
      ...drag,
      dy,
      target: sortableTargetIndex(this.rects, drag.from, dy),
    });
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.pending || event.pointerId !== this.pending.pointerId) {
      return;
    }
    this.pending = null;
    const drag = this.drag();
    if (!drag) {
      return;
    }
    this.drag.set(null);
    this.commit(drag.from, drag.target);
    this.focusHandle(drag.target);
  }

  protected onPointerCancel(): void {
    if (this.drag()) {
      this.cancelPointer();
    }
    this.pending = null;
  }

  private startPointerDrag(from: number, dy: number): void {
    this.rects = this.rowElements().map((row) => {
      const rect = row.getBoundingClientRect();
      return { top: rect.top, height: rect.height };
    });
    const first = this.rects[0];
    const second = this.rects[1];
    const gap = first && second ? second.top - (first.top + first.height) : 0;
    const step = (this.rects[from]?.height ?? 0) + Math.max(0, gap);
    this.drag.set({
      from,
      target: sortableTargetIndex(this.rects, from, dy),
      dy,
      step,
    });
    const items = this.view();
    this.announce(
      `Picked up ${this.label(items[from], from)}. Position ${from + 1} of ${items.length}.`,
    );
  }

  private cancelPointer(): void {
    const drag = this.drag();
    this.pending = null;
    this.drag.set(null);
    if (drag) {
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
    this.grabbed.set({ from: index, index });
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
    this.grabbed.set({ from: grab.from, index: dest });
    this.announce(
      `${this.label(next[dest], dest)} moved to position ${dest + 1} of ${next.length}.`,
    );
    this.focusHandle(dest);
  }

  private drop(): void {
    const grab = this.grabbed();
    if (!grab) {
      return;
    }
    this.preview.set(null);
    this.grabbed.set(null);
    this.commit(grab.from, grab.index);
  }

  private cancelGrab(): void {
    const grab = this.grabbed();
    if (!grab) {
      return;
    }
    this.preview.set(null);
    this.grabbed.set(null);
    const items = this.items();
    this.announce(
      `Reorder cancelled. ${this.label(items[grab.from], grab.from)} returned to position ${grab.from + 1} of ${items.length}.`,
    );
    this.focusHandle(grab.from);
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

  private rowElements(): HTMLElement[] {
    return Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>(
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
