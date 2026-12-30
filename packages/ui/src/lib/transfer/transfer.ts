import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { ElButton } from '../button/button';
import { ElCheckbox } from '../checkbox/checkbox';
import { ElIcon } from '../icon/icon';
import { elIconChevronLeft, elIconChevronRight, elIconSearch } from '../icon/icons';
import { ElSortableItem } from '../sortable-list/sortable-item-def';
import { ElSortableList } from '../sortable-list/sortable-list';

/** One row of the transfer lists. */
export interface ElTransferItem {
  id: string;
  label: string;
  /** A second line under the label. */
  description?: string;
  /** Shown but cannot be checked or moved. */
  disabled?: boolean;
}

export type ElTransferSide = 'source' | 'target';

/** Items whose label or description contains the query, in any case. */
export function filterTransferItems(
  items: readonly ElTransferItem[],
  query: string,
): ElTransferItem[] {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) {
    return [...items];
  }
  return items.filter(
    (item) =>
      item.label.toLocaleLowerCase().includes(needle) ||
      (item.description?.toLocaleLowerCase().includes(needle) ?? false),
  );
}

@Component({
  selector: 'el-transfer',
  imports: [ElButton, ElCheckbox, ElIcon, ElSortableList, ElSortableItem],
  templateUrl: './transfer.html',
  styleUrl: './transfer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-transfer',
    '[class.el-transfer--disabled]': 'disabled()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElTransfer {
  private static nextId = 0;

  protected readonly searchIcon = elIconSearch;
  protected readonly toTargetIcon = elIconChevronRight;
  protected readonly toSourceIcon = elIconChevronLeft;

  /** Every item, in the order the source list shows them. */
  readonly items = input<readonly ElTransferItem[]>([]);
  /**
   * Ids in the target list, in its order. Two-way with `[(value)]`, and the value Angular
   * forms bind to: the transfer is a signal forms `FormValueControl`.
   */
  readonly value = model<string[]>([]);
  readonly sourceTitle = input('Available');
  readonly targetTitle = input('Selected');
  /** Shows a search field above each list. */
  readonly searchable = input(true, { transform: booleanAttribute });
  readonly searchPlaceholder = input('Search');
  /** Drag handles in the target list, with the keyboard reorder of `el-sortable-list`. */
  readonly reorderable = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Shown in a list with no rows. */
  readonly emptyText = input('No items');

  /** Fires when focus leaves the component, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly uid = ElTransfer.nextId++;
  protected readonly sourceTitleId = `el-transfer-${this.uid}-source`;
  protected readonly targetTitleId = `el-transfer-${this.uid}-target`;

  protected readonly sourceQuery = signal('');
  protected readonly targetQuery = signal('');
  private readonly checked = signal<ReadonlySet<string>>(new Set());
  protected readonly announcement = signal('');

  private readonly byId = computed(
    () => new Map(this.items().map((item) => [item.id, item])),
  );

  private readonly targetIds = computed(() => {
    const value = this.value() as string[] | null | undefined;
    return value ?? [];
  });

  protected readonly sourceItems = computed(() => {
    const inTarget = new Set(this.targetIds());
    return this.items().filter((item) => !inTarget.has(item.id));
  });

  protected readonly targetItems = computed(() =>
    this.targetIds()
      .map((id) => this.byId().get(id))
      .filter((item): item is ElTransferItem => !!item),
  );

  protected readonly sourceVisible = computed(() =>
    filterTransferItems(this.sourceItems(), this.sourceQuery()),
  );

  protected readonly targetVisible = computed(() =>
    filterTransferItems(this.targetItems(), this.targetQuery()),
  );

  /** Reorder only while the whole target list shows: moving within a filtered part is ambiguous. */
  protected readonly sortable = computed(
    () => this.reorderable() && !this.targetQuery().trim() && !this.disabled(),
  );

  protected readonly sourceChecked = computed(() =>
    this.sourceItems().filter((item) => this.checked().has(item.id)),
  );

  protected readonly targetChecked = computed(() =>
    this.targetItems().filter((item) => this.checked().has(item.id)),
  );

  protected readonly toTargetLabel = computed(
    () => `Move ${this.sourceChecked().length} to ${this.targetTitle()}`,
  );

  protected readonly toSourceLabel = computed(
    () => `Move ${this.targetChecked().length} to ${this.sourceTitle()}`,
  );

  protected asItem(row: unknown): ElTransferItem {
    return row as ElTransferItem;
  }

  protected countText(count: number): string {
    return count === 1 ? '1 item' : `${count} items`;
  }

  protected isChecked(id: string): boolean {
    return this.checked().has(id);
  }

  protected setChecked(item: ElTransferItem, on: boolean): void {
    if (this.disabled() || item.disabled) {
      return;
    }
    const next = new Set(this.checked());
    if (on) {
      next.add(item.id);
    } else {
      next.delete(item.id);
    }
    this.checked.set(next);
  }

  protected onSearch(side: ElTransferSide, event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    (side === 'source' ? this.sourceQuery : this.targetQuery).set(query);
  }

  /** Moves the checked items of the source to the end of the target, in source order. */
  moveToTarget(): void {
    const moving = this.sourceChecked().filter((item) => !item.disabled);
    if (this.disabled() || moving.length === 0) {
      return;
    }
    this.value.set([...this.targetIds(), ...moving.map((item) => item.id)]);
    this.uncheck(moving);
    this.announce(moving.length, this.targetTitle());
  }

  /** Moves the checked items of the target back to the source. */
  moveToSource(): void {
    const moving = this.targetChecked().filter((item) => !item.disabled);
    if (this.disabled() || moving.length === 0) {
      return;
    }
    const ids = new Set(moving.map((item) => item.id));
    this.value.set(this.targetIds().filter((id) => !ids.has(id)));
    this.uncheck(moving);
    this.announce(moving.length, this.sourceTitle());
  }

  protected onReorder(items: readonly ElTransferItem[]): void {
    this.value.set(items.map((item) => item.id));
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.host.nativeElement.contains(next)) {
      return;
    }
    this.touch.emit();
  }

  private uncheck(items: readonly ElTransferItem[]): void {
    const next = new Set(this.checked());
    for (const item of items) {
      next.delete(item.id);
    }
    this.checked.set(next);
  }

  private announce(count: number, title: string): void {
    this.announcement.set(
      `Moved ${count === 1 ? '1 item' : `${count} items`} to ${title}.`,
    );
  }
}
