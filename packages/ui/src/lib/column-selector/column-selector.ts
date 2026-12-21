import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import { ElCheckbox } from '../checkbox/checkbox';
import { ElIcon } from '../icon/icon';
import { elIconColumns } from '../icon/icons';
import {
  ElPopover,
  ElPopoverPanel,
  ElPopoverTrigger,
  type ElPopoverPosition,
} from '../popover/popover';

export interface ElColumnOption {
  /** Column key; matches `name` on `el-table-column`. */
  readonly name: string;
  /** Text shown next to the checkbox. Falls back to `name`. */
  readonly label?: string;
  /** Always visible; the checkbox is shown checked and disabled. */
  readonly locked?: boolean;
}

export type ElColumnSelectorSize = 'sm' | 'md';

interface ElColumnSelectorItem {
  readonly name: string;
  readonly label: string;
  readonly visible: boolean;
  readonly disabled: boolean;
}

/**
 * Returns the next list of hidden column names after a checkbox change.
 * Keeps the order of `columns` so the bound value is stable.
 */
export function columnSelectorHidden(
  columns: readonly ElColumnOption[],
  hidden: readonly string[],
  name: string,
  visible: boolean,
): string[] {
  const next = new Set(hidden);
  if (visible) {
    next.delete(name);
  } else {
    next.add(name);
  }
  const known = columns.map((column) => column.name);
  const ordered = known.filter((key) => next.has(key));
  const unknown = [...next].filter((key) => !known.includes(key));
  return [...ordered, ...unknown];
}

@Component({
  selector: 'el-column-selector',
  imports: [ElCheckbox, ElIcon, ElPopover, ElPopoverPanel, ElPopoverTrigger],
  templateUrl: './column-selector.html',
  styleUrl: './column-selector.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-column-selector-host',
  },
})
export class ElColumnSelector {
  protected readonly columnsIcon = elIconColumns;

  /** Columns the user can toggle, in display order. */
  readonly columns = input.required<readonly ElColumnOption[]>();
  /** Names of hidden columns. Bind the same signal to `el-table [hiddenColumns]`. */
  readonly hidden = model<readonly string[]>([]);
  /** Visible trigger text. */
  readonly label = input('Columns');
  /** Fieldset legend inside the panel. */
  readonly legend = input('Show columns');
  /** Text of the button that clears `hidden`. */
  readonly showAllLabel = input('Show all');
  readonly size = input<ElColumnSelectorSize>('md');
  readonly position = input<ElPopoverPosition>('bottom');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly open = model(false);

  private readonly hiddenSet = computed(() => new Set(this.hidden()));

  protected readonly items = computed((): ElColumnSelectorItem[] => {
    const hidden = this.hiddenSet();
    const columns = this.columns();
    const visible = columns.filter(
      (column) => column.locked || !hidden.has(column.name),
    );
    const onlyVisible = visible.length === 1 ? visible[0].name : null;
    return columns.map((column) => {
      const isVisible = !!column.locked || !hidden.has(column.name);
      return {
        name: column.name,
        label: column.label || column.name,
        visible: isVisible,
        disabled: !!column.locked || column.name === onlyVisible,
      };
    });
  });

  protected readonly total = computed(() => this.columns().length);

  protected readonly visibleCount = computed(
    () => this.items().filter((item) => item.visible).length,
  );

  protected readonly canShowAll = computed(
    () => this.visibleCount() < this.total(),
  );

  protected readonly triggerLabel = computed(
    () => `${this.label()}, ${this.visibleCount()} of ${this.total()} shown`,
  );

  setVisible(name: string, visible: boolean): void {
    const item = this.items().find((entry) => entry.name === name);
    if (!item || item.disabled) {
      return;
    }
    this.hidden.set(
      columnSelectorHidden(this.columns(), this.hidden(), name, visible),
    );
  }

  showAll(): void {
    if (this.hidden().length === 0) {
      return;
    }
    this.hidden.set([]);
  }
}
