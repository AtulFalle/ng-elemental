import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ElChip } from '../chip/chip';
import { ElIcon, type ElIconSize } from '../icon/icon';
import {
  elIconCheck,
  elIconChevronDown,
  elIconChevronLeft,
  elIconChevronRight,
  elIconSearch,
} from '../icon/icons';
import {
  cascaderPathLabel,
  findCascaderPath,
  isCascaderParent,
  searchCascaderPaths,
  withLoadedOptions,
  type ElCascaderOption,
} from './cascader-utils';

export type ElCascaderSize = 'sm' | 'md' | 'lg';
export type ElCascaderValue = string | string[];

/** Loads the children of an option the first time it opens. */
export type ElCascaderLoader = (
  option: ElCascaderOption,
) => Promise<readonly ElCascaderOption[]>;

/** A validation error as Angular signal forms pass it to a control. */
export interface ElCascaderError {
  readonly kind: string;
  readonly message?: string;
}

export {
  cascaderPathLabel,
  findCascaderPath,
  searchCascaderPaths,
  withLoadedOptions,
  type ElCascaderOption,
  type ElCascaderPath,
} from './cascader-utils';

/** One column of the open list: the root options, or the children of an opened option. */
interface ElCascaderColumn {
  readonly parent: ElCascaderOption | null;
  readonly options: readonly ElCascaderOption[];
  readonly label: string;
  readonly loading: boolean;
}

@Component({
  selector: 'el-cascader',
  imports: [ElChip, ElIcon],
  templateUrl: './cascader.html',
  styleUrl: './cascader.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-cascader',
    '[class.el-cascader--sm]': 'size() === "sm"',
    '[class.el-cascader--md]': 'size() === "md"',
    '[class.el-cascader--lg]': 'size() === "lg"',
    '[class.el-cascader--open]': 'open()',
    '[class.el-cascader--compact]': 'compact()',
    '[class.el-cascader--disabled]': 'disabled()',
    '[class.el-cascader--error]': 'showError()',
    '[class.el-cascader--multiple]': 'multiple()',
    '(document:click)': 'onDocumentClick($event)',
    '(keydown.escape)': 'onEscape($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElCascader {
  private static nextId = 0;

  protected readonly chevronIcon = elIconChevronDown;
  protected readonly nextIcon = elIconChevronRight;
  protected readonly backIcon = elIconChevronLeft;
  protected readonly checkIcon = elIconCheck;
  protected readonly searchIcon = elIconSearch;

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * The id of the picked option at the end of a path, or the list of picked ids with
   * `multiple`. Only options without children can be picked. Two-way with `[(value)]`, and
   * the value Angular forms bind to: the cascader is a signal forms `FormValueControl`.
   * `null` (as `reset()` writes it) means nothing is picked.
   */
  readonly value = model<ElCascaderValue>('');
  readonly options = input<readonly ElCascaderOption[]>([]);
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Shows a search field that lists the full path of every matching option. On by default. */
  readonly searchable = input(true, { transform: booleanAttribute });
  /** Called the first time an option with `hasChildren` and no `children` opens. */
  readonly loader = input<ElCascaderLoader | null>(null);
  /** Below this width of the cascader, in pixels, the columns become one list with a Back button. */
  readonly compactWidth = input(480, { transform: numberAttribute });
  /** Goes between the labels of a path in the field and in search results. */
  readonly separator = input(' / ');
  readonly size = input<ElCascaderSize>('md');
  readonly placeholder = input('Select');
  readonly searchPlaceholder = input('Search');
  /** Shown when the search finds nothing. */
  readonly emptyText = input('No matches');
  readonly loadingText = input('Loading');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms. */
  readonly errors = input<readonly ElCascaderError[]>([]);
  readonly required = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');

  /** Fires when the list closes, or focus leaves the closed control, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly triggerRef =
    viewChild<ElementRef<HTMLButtonElement>>('trigger');
  private readonly searchRef =
    viewChild<ElementRef<HTMLInputElement>>('search');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');

  protected readonly open = signal(false);
  protected readonly compact = signal(false);
  protected readonly query = signal('');
  /** Ids of the opened options, one per column after the first. */
  protected readonly activePath = signal<string[]>([]);
  /** The option of each column that holds the tab stop. */
  private readonly cursor = signal<readonly (string | undefined)[]>([]);
  private readonly resultCursor = signal<string | undefined>(undefined);
  private readonly loaded = signal<
    ReadonlyMap<string, readonly ElCascaderOption[]>
  >(new Map());
  protected readonly loadingIds = signal<string[]>([]);
  protected readonly announcement = signal('');

  private readonly uid = ElCascader.nextId++;
  protected readonly panelId = `el-cascader-panel-${this.uid}`;
  protected readonly resultsId = `el-cascader-results-${this.uid}`;
  protected readonly searchStatusId = `el-cascader-search-status-${this.uid}`;

  readonly showError = computed(
    () => this.error() || (this.invalid() && this.touched()),
  );

  /** `options` with the children the loader returned. */
  protected readonly allOptions = computed(() =>
    withLoadedOptions(this.options(), this.loaded()),
  );

  protected readonly columns = computed((): ElCascaderColumn[] => {
    const rootLabel = this.ariaLabel() || 'Options';
    const columns: ElCascaderColumn[] = [
      {
        parent: null,
        options: this.allOptions(),
        label: rootLabel,
        loading: false,
      },
    ];
    for (const id of this.activePath()) {
      const parent = columns[columns.length - 1].options.find(
        (option) => option.id === id,
      );
      if (!parent || !isCascaderParent(parent)) {
        break;
      }
      columns.push({
        parent,
        options: parent.children ?? [],
        label: parent.label,
        loading: this.loadingIds().includes(parent.id),
      });
    }
    return columns;
  });

  /** In compact mode only the deepest column shows. */
  protected readonly visibleColumns = computed(() => {
    const columns = this.columns().map((column, index) => ({ column, index }));
    return this.compact() ? columns.slice(-1) : columns;
  });

  protected readonly backLabel = computed(() => {
    const columns = this.columns();
    const previous = columns[columns.length - 2];
    return previous ? `Back to ${previous.label}` : '';
  });

  protected readonly searching = computed(() => this.query().trim().length > 0);

  protected readonly results = computed(() =>
    searchCascaderPaths(this.allOptions(), this.query()),
  );

  protected readonly selectedIds = computed((): string[] => {
    const value = this.value() as ElCascaderValue | null | undefined;
    if (Array.isArray(value)) {
      return value;
    }
    return value === '' || value == null ? [] : [value];
  });

  private readonly selectedSet = computed(() => new Set(this.selectedIds()));

  protected readonly selectedItems = computed(() =>
    this.selectedIds().map((id) => {
      const path = findCascaderPath(this.allOptions(), id);
      return {
        id,
        label: path[path.length - 1]?.label ?? id,
        path: path.length ? this.pathLabel(path) : id,
      };
    }),
  );

  protected readonly triggerText = computed(() => {
    if (this.multiple()) {
      const count = this.selectedIds().length;
      return count === 0 ? this.placeholder() : `${count} selected`;
    }
    return this.selectedItems()[0]?.path ?? this.placeholder();
  });

  protected readonly isPlaceholder = computed(
    () => this.selectedIds().length === 0,
  );

  protected readonly searchStatus = computed(() => {
    if (!this.searching()) {
      return '';
    }
    const count = this.results().length;
    if (count === 0) {
      return this.emptyText();
    }
    return count === 1 ? '1 match' : `${count} matches`;
  });

  protected readonly iconSize = computed((): ElIconSize => this.size());

  constructor() {
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const element = this.host.nativeElement;
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(element);
      this.measure();
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** Focuses the trigger. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.triggerRef()?.nativeElement.focus(options);
  }

  protected isParent(option: ElCascaderOption): boolean {
    return isCascaderParent(option);
  }

  protected isSelected(id: string): boolean {
    return this.selectedSet().has(id);
  }

  protected isOnPath(columnIndex: number, id: string): boolean {
    return this.activePath()[columnIndex] === id;
  }

  /** Number of picks under a parent, shown beside it with `multiple`. */
  protected pickedUnder(option: ElCascaderOption): number {
    if (!this.multiple()) {
      return 0;
    }
    let count = 0;
    for (const id of this.selectedIds()) {
      const path = findCascaderPath(this.allOptions(), id);
      if (path.slice(0, -1).some((step) => step.id === option.id)) {
        count++;
      }
    }
    return count;
  }

  protected tabIndex(columnIndex: number, id: string): number {
    return this.tabStop(columnIndex) === id ? 0 : -1;
  }

  protected resultTabIndex(id: string): number {
    const results = this.results();
    const stop =
      results.find((result) => result.id === this.resultCursor())?.id ??
      results[0]?.id;
    return stop === id ? 0 : -1;
  }

  protected pathLabel(options: readonly ElCascaderOption[]): string {
    return cascaderPathLabel(options, this.separator());
  }

  protected removeLabel(label: string): string {
    return `Remove ${label}`;
  }

  protected toggleOpen(event: Event): void {
    event.stopPropagation();
    if (this.disabled()) {
      return;
    }
    if (this.open()) {
      this.close(true);
      return;
    }
    this.openPanel();
  }

  /** A press on the empty part of the field (beside the chips) acts like the trigger. */
  protected onFieldPointerDown(event: PointerEvent): void {
    const target = event.target;
    if (target instanceof Element && target.closest('el-chip, button')) {
      return;
    }
    event.preventDefault();
    this.toggleOpen(event);
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      (!this.open() && (event.key === 'Enter' || event.key === ' '))
    ) {
      event.preventDefault();
      this.openPanel();
    }
  }

  protected onSearchInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.resultCursor.set(undefined);
  }

  protected onSearchKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown') {
      return;
    }
    event.preventDefault();
    if (this.searching()) {
      const first = this.results()[0];
      if (first) {
        this.focusResult(first.id);
      }
      return;
    }
    this.focusColumn(this.columns().length - 1);
  }

  protected onOptionFocus(columnIndex: number, id: string): void {
    this.cursor.update((cursor) => {
      const next = [...cursor];
      next[columnIndex] = id;
      return next;
    });
  }

  protected onResultFocus(id: string): void {
    this.resultCursor.set(id);
  }

  protected onOptionClick(columnIndex: number, option: ElCascaderOption): void {
    this.activate(columnIndex, option, false);
  }

  protected onOptionKeydown(
    event: KeyboardEvent,
    columnIndex: number,
    option: ElCascaderOption,
  ): void {
    const column = this.columns()[columnIndex];
    if (!column) {
      return;
    }
    const index = column.options.findIndex((item) => item.id === option.id);
    const rtl = this.isRtl();
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusOption(
          columnIndex,
          column.options[Math.min(index + 1, column.options.length - 1)]?.id,
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusOption(
          columnIndex,
          column.options[Math.max(index - 1, 0)]?.id,
        );
        break;
      case 'Home':
        event.preventDefault();
        this.focusOption(columnIndex, column.options[0]?.id);
        break;
      case 'End':
        event.preventDefault();
        this.focusOption(
          columnIndex,
          column.options[column.options.length - 1]?.id,
        );
        break;
      case forward:
        if (this.isParent(option)) {
          event.preventDefault();
          this.activate(columnIndex, option, true);
        }
        break;
      case backward:
        if (columnIndex > 0) {
          event.preventDefault();
          this.goBack(columnIndex);
        }
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.activate(columnIndex, option, true);
        break;
    }
  }

  protected onResultKeydown(event: KeyboardEvent, id: string): void {
    const results = this.results();
    const index = results.findIndex((result) => result.id === id);
    let next: string | undefined;
    switch (event.key) {
      case 'ArrowDown':
        next = results[Math.min(index + 1, results.length - 1)]?.id;
        break;
      case 'ArrowUp':
        if (index === 0) {
          event.preventDefault();
          this.searchRef()?.nativeElement.focus();
          return;
        }
        next = results[index - 1]?.id;
        break;
      case 'Home':
        next = results[0]?.id;
        break;
      case 'End':
        next = results[results.length - 1]?.id;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.pickResult(id);
        return;
      default:
        return;
    }
    event.preventDefault();
    if (next) {
      this.focusResult(next);
    }
  }

  protected pickResult(id: string): void {
    const result = this.results().find((item) => item.id === id);
    if (!result || result.disabled || this.disabled()) {
      return;
    }
    if (!this.multiple()) {
      this.activePath.set(result.options.slice(0, -1).map((step) => step.id));
    }
    this.pick(result.id, result.options);
  }

  /** The Back button of the compact list. */
  protected onBack(): void {
    this.goBack(this.columns().length - 1);
  }

  protected removeChip(id: string): void {
    if (this.disabled()) {
      return;
    }
    if (this.multiple()) {
      this.value.set(this.selectedIds().filter((value) => value !== id));
    } else {
      this.value.set('');
    }
    this.focus();
  }

  onDocumentClick(event: Event): void {
    if (!this.open()) {
      return;
    }
    const target = event.target as Node | null;
    if (target && this.host.nativeElement.contains(target)) {
      return;
    }
    this.close(false);
  }

  protected onEscape(event: Event): void {
    if (!this.open()) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.close(true);
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.host.nativeElement.contains(next)) {
      return;
    }
    if (this.open()) {
      // Without a next target the click landed on something that cannot take focus, or an
      // option re-rendered under the pointer. Outside clicks close via the document.
      if (next) {
        this.close(false);
      }
      return;
    }
    this.touch.emit();
  }

  /** Opens a parent's column, or picks an option without children. */
  private activate(
    columnIndex: number,
    option: ElCascaderOption,
    moveFocus: boolean,
  ): void {
    if (this.disabled() || option.disabled) {
      return;
    }
    if (!this.isParent(option)) {
      const path = this.columns()
        .slice(1, columnIndex + 1)
        .map((column) => column.parent as ElCascaderOption);
      this.pick(option.id, [...path, option]);
      return;
    }
    this.activePath.set([
      ...this.activePath().slice(0, columnIndex),
      option.id,
    ]);
    this.cursor.update((cursor) => cursor.slice(0, columnIndex + 1));
    const needsLoad = !option.children && !!option.hasChildren;
    if (needsLoad) {
      void this.loadChildren(option, columnIndex + 1, moveFocus);
      return;
    }
    if (moveFocus || this.compact()) {
      this.focusColumn(columnIndex + 1);
    }
  }

  private pick(id: string, path: readonly ElCascaderOption[]): void {
    const label = this.pathLabel(path);
    if (this.multiple()) {
      const picked = this.selectedSet().has(id);
      this.value.set(
        picked
          ? this.selectedIds().filter((value) => value !== id)
          : [...this.selectedIds(), id],
      );
      this.announcement.set(`${picked ? 'Removed' : 'Added'} ${label}`);
      return;
    }
    this.value.set(id);
    this.announcement.set(`Selected ${label}`);
    this.close(true);
  }

  /** Moves focus from a column back to the opened option in the column before it. */
  private goBack(columnIndex: number): void {
    if (columnIndex <= 0) {
      return;
    }
    const parentId = this.activePath()[columnIndex - 1];
    if (this.compact()) {
      this.activePath.set(this.activePath().slice(0, columnIndex - 1));
    }
    this.focusOption(columnIndex - 1, parentId);
  }

  private async loadChildren(
    option: ElCascaderOption,
    columnIndex: number,
    moveFocus: boolean,
  ): Promise<void> {
    const loader = this.loader();
    if (!loader || this.loadingIds().includes(option.id)) {
      return;
    }
    this.loadingIds.update((ids) => [...ids, option.id]);
    try {
      const children = await loader(option);
      this.loaded.update((map) => new Map(map).set(option.id, children));
      if (
        this.open() &&
        this.activePath()[columnIndex - 1] === option.id &&
        (moveFocus || this.compact())
      ) {
        this.focusColumn(columnIndex);
      }
    } catch {
      // Close the column again so opening the option retries the loader.
      if (this.activePath()[columnIndex - 1] === option.id) {
        this.activePath.set(this.activePath().slice(0, columnIndex - 1));
        this.focusOption(columnIndex - 1, option.id);
      }
    } finally {
      this.loadingIds.update((ids) => ids.filter((id) => id !== option.id));
    }
  }

  private openPanel(): void {
    if (this.open()) {
      return;
    }
    this.measure();
    if (!this.multiple()) {
      const id = this.selectedIds()[0];
      const path = id ? findCascaderPath(this.allOptions(), id) : [];
      if (path.length) {
        this.activePath.set(path.slice(0, -1).map((step) => step.id));
      }
    }
    this.cursor.set([]);
    this.open.set(true);
    afterNextRender(
      () => {
        if (this.searchable()) {
          this.searchRef()?.nativeElement.focus();
          return;
        }
        this.focusColumnNow(this.columns().length - 1);
      },
      { injector: this.injector },
    );
  }

  private close(returnFocus: boolean): void {
    if (!this.open()) {
      return;
    }
    this.open.set(false);
    this.query.set('');
    this.touch.emit();
    if (returnFocus) {
      this.focus();
    }
  }

  /** The option of a column that takes focus: the last focused, the opened, a pick, or the first. */
  private tabStop(columnIndex: number): string | undefined {
    const column = this.columns()[columnIndex];
    if (!column) {
      return undefined;
    }
    const has = (id: string | undefined) =>
      !!id && column.options.some((option) => option.id === id);
    const cursor = this.cursor()[columnIndex];
    if (has(cursor)) {
      return cursor;
    }
    const opened = this.activePath()[columnIndex];
    if (has(opened)) {
      return opened;
    }
    const picked = column.options.find((option) => this.isSelected(option.id));
    return picked?.id ?? column.options[0]?.id;
  }

  private focusColumn(columnIndex: number): void {
    const id = this.tabStop(columnIndex);
    const element = id ? this.optionElement(columnIndex, id) : null;
    if (element) {
      element.focus();
      return;
    }
    // The column renders first, as after opening a parent.
    afterNextRender(() => this.focusColumnNow(columnIndex), {
      injector: this.injector,
    });
  }

  private focusColumnNow(columnIndex: number): void {
    const id = this.tabStop(columnIndex);
    if (id) {
      this.optionElement(columnIndex, id)?.focus();
    }
  }

  private focusOption(columnIndex: number, id: string | undefined): void {
    if (!id) {
      return;
    }
    this.onOptionFocus(columnIndex, id);
    const element = this.optionElement(columnIndex, id);
    if (element) {
      element.focus();
      return;
    }
    // The column re-renders first, as after the compact Back button.
    afterNextRender(() => this.optionElement(columnIndex, id)?.focus(), {
      injector: this.injector,
    });
  }

  private focusResult(id: string): void {
    this.resultCursor.set(id);
    const panel = this.panelRef()?.nativeElement;
    panel
      ?.querySelector<HTMLElement>(`[data-result-id="${CSS.escape(id)}"]`)
      ?.focus();
  }

  private optionElement(columnIndex: number, id: string): HTMLElement | null {
    const panel = this.panelRef()?.nativeElement;
    return (
      panel?.querySelector<HTMLElement>(
        `[data-column="${columnIndex}"] [data-option-id="${CSS.escape(id)}"]`,
      ) ?? null
    );
  }

  private isRtl(): boolean {
    return getComputedStyle(this.host.nativeElement).direction === 'rtl';
  }

  private measure(): void {
    const width = this.host.nativeElement.getBoundingClientRect?.().width ?? 0;
    this.compact.set(width > 0 && width < this.compactWidth());
  }
}
