import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  ElementRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import { elIconSearch } from '../icon/icons';
import { ElCommandItem } from './command-item';
import {
  EL_COMMAND,
  type ElCommandContext,
  type ElCommandOption,
} from './command.token';

export { ElCommandItem } from './command-item';
export { ElCommandGroup } from './command-group';
export { ElCommandEmpty } from './command-empty';
export { ElCommandShortcut } from './command-shortcut';
export {
  EL_COMMAND,
  type ElCommandContext,
  type ElCommandOption,
} from './command.token';

let nextCommandId = 0;

/**
 * True when every whitespace-separated term in `query` appears in `text`.
 * Both sides are compared case-insensitively.
 */
export function commandMatches(text: string, query: string): boolean {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return true;
  }
  const haystack = text.toLowerCase();
  return terms.every((term) => haystack.includes(term));
}

@Component({
  selector: 'el-command',
  imports: [ElIcon],
  templateUrl: './command.html',
  styleUrl: './command.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_COMMAND, useExisting: ElCommand }],
  host: {
    class: 'el-command',
    '[class.el-command--disabled]': 'disabled()',
  },
})
export class ElCommand implements ElCommandContext {
  protected readonly searchIcon = elIconSearch;

  /** Search text. Two-way bindable so the host can drive server-side search. */
  readonly query = model('');
  readonly placeholder = input('Type a command or search');
  /** Accessible name for the search field and the result list. */
  readonly ariaLabel = input('Commands');
  readonly inputId = input('');
  /** Set false to show every item and filter outside the component. */
  readonly filter = input(true, { transform: booleanAttribute });
  /** Arrow keys wrap from the last item to the first and back. */
  readonly loop = input(true, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly loadingText = input('Loading results');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Focus the search field on first render (also honoured by `el-dialog`). */
  readonly autofocus = input(false, { transform: booleanAttribute });

  /** Value of the item chosen with Enter or a click. */
  readonly selected = output<string>();

  private readonly items = contentChildren(ElCommandItem, {
    descendants: true,
  });
  private readonly inputRef =
    viewChild.required<ElementRef<HTMLInputElement>>('input');

  private readonly fallbackId = `el-command-${nextCommandId++}`;
  protected readonly controlId = computed(
    () => this.inputId() || `${this.fallbackId}-input`,
  );
  protected readonly listboxId = `${this.fallbackId}-list`;

  private readonly requestedActiveId = signal<string | null>(null);

  protected readonly visibleItems = computed(() =>
    this.items().filter((item) => item.visible()),
  );

  private readonly selectableItems = computed(() =>
    this.visibleItems().filter((item) => !item.disabled()),
  );

  /** The highlighted item: the last one pointed at, else the first match. */
  protected readonly activeId = computed(() => {
    const selectable = this.selectableItems();
    const requested = this.requestedActiveId();
    if (requested && selectable.some((item) => item.optionId === requested)) {
      return requested;
    }
    return selectable[0]?.optionId ?? null;
  });

  protected readonly hasResults = computed(
    () => this.visibleItems().length > 0,
  );

  protected readonly statusMessage = computed(() => {
    if (this.loading()) {
      return this.loadingText();
    }
    if (!this.query().trim()) {
      return '';
    }
    const count = this.visibleItems().length;
    return count === 1 ? '1 result' : `${count} results`;
  });

  constructor() {
    afterNextRender(() => {
      if (this.autofocus()) {
        this.focus();
      }
    });
  }

  /** Moves focus to the search field. */
  focus(): void {
    this.inputRef().nativeElement.focus();
  }

  isActive(optionId: string): boolean {
    return this.activeId() === optionId;
  }

  isVisible(option: ElCommandOption): boolean {
    const query = this.query();
    if (!this.filter() || !query.trim()) {
      return true;
    }
    return commandMatches(option.searchText(), query);
  }

  setActive(optionId: string): void {
    this.requestedActiveId.set(optionId);
  }

  select(option: ElCommandOption): void {
    if (this.disabled() || option.disabled()) {
      return;
    }
    this.requestedActiveId.set(option.optionId);
    option.emitSelected();
    this.selected.emit(option.value());
  }

  protected onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.requestedActiveId.set(null);
    this.query.set(value);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.isComposing) {
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.move(-1);
        break;
      case 'PageDown':
        event.preventDefault();
        this.moveTo(this.selectableItems().length - 1);
        break;
      case 'PageUp':
        event.preventDefault();
        this.moveTo(0);
        break;
      case 'Enter': {
        const active = this.selectableItems().find(
          (item) => item.optionId === this.activeId(),
        );
        if (active) {
          event.preventDefault();
          this.select(active);
        }
        break;
      }
    }
  }

  private move(delta: 1 | -1): void {
    const selectable = this.selectableItems();
    if (selectable.length === 0) {
      return;
    }
    const current = selectable.findIndex(
      (item) => item.optionId === this.activeId(),
    );
    let next = current + delta;
    if (next < 0) {
      next = this.loop() ? selectable.length - 1 : 0;
    } else if (next >= selectable.length) {
      next = this.loop() ? 0 : selectable.length - 1;
    }
    this.moveTo(next);
  }

  private moveTo(index: number): void {
    const item = this.selectableItems()[index];
    if (!item) {
      return;
    }
    this.requestedActiveId.set(item.optionId);
    item.element.scrollIntoView?.({ block: 'nearest' });
  }
}
