import {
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
import { cascaderColumns } from './cascader-columns';
import { cascaderPanel } from './cascader-panel';
import { cascaderRoving } from './cascader-roving';
import { cascaderSelection } from './cascader-selection';
import {
  isCascaderParent,
  type ElCascaderError,
  type ElCascaderLoader,
  type ElCascaderOption,
  type ElCascaderSize,
  type ElCascaderValue,
} from './cascader-utils';

export {
  cascaderPathLabel,
  findCascaderPath,
  searchCascaderPaths,
  withLoadedOptions,
  type ElCascaderError,
  type ElCascaderLoader,
  type ElCascaderOption,
  type ElCascaderPath,
  type ElCascaderSize,
  type ElCascaderValue,
} from './cascader-utils';

@Component({
  selector: 'el-cascader',
  imports: [ElChip, ElIcon],
  templateUrl: './cascader.html',
  styleUrls: ['./cascader.scss', './cascader-panel.scss'],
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

  protected readonly compact = signal(false);
  protected readonly query = signal('');
  /** Ids of the opened options, one per column after the first. */
  protected readonly activePath = signal<string[]>([]);
  protected readonly announcement = signal('');

  private readonly uid = ElCascader.nextId++;
  protected readonly panelId = `el-cascader-panel-${this.uid}`;
  protected readonly resultsId = `el-cascader-results-${this.uid}`;
  protected readonly searchStatusId = `el-cascader-search-status-${this.uid}`;

  readonly showError = computed(
    () => this.error() || (this.invalid() && this.touched()),
  );

  private readonly columnSet = cascaderColumns(
    this,
    this.activePath,
    this.compact,
    this.query,
  );
  protected readonly columns = this.columnSet.columns;
  protected readonly visibleColumns = this.columnSet.visible;
  protected readonly backLabel = this.columnSet.backLabel;
  protected readonly searching = this.columnSet.searching;
  protected readonly results = this.columnSet.results;
  protected readonly searchStatus = this.columnSet.searchStatus;

  private readonly selection = cascaderSelection(this, this.columnSet.all);
  protected readonly selectedItems = this.selection.items;
  protected readonly triggerText = this.selection.triggerText;
  protected readonly isPlaceholder = this.selection.isPlaceholder;
  protected readonly isSelected = this.selection.has;
  protected readonly pathLabel = this.selection.pathLabel;
  protected readonly pickedUnder = this.selection.pickedUnder;

  private readonly roving = cascaderRoving(
    () => this.panelRef()?.nativeElement,
    this.injector,
    this.columns,
    this.activePath,
    this.isSelected,
    this.results,
    this.searching,
  );
  protected readonly onSearchKeydown = this.roving.fromSearch;
  protected readonly tabIndex = this.roving.tabIndex;
  protected readonly resultTabIndex = this.roving.resultTabIndex;
  protected readonly onOptionFocus = this.roving.setCursor;

  private readonly panel = cascaderPanel(
    this,
    this.host.nativeElement,
    this.injector,
    this.destroyRef,
    {
      compact: this.compact,
      query: this.query,
      activePath: this.activePath,
    },
    { columns: this.columnSet, selection: this.selection, roving: this.roving },
    () => this.searchRef()?.nativeElement,
  );
  protected readonly open = this.panel.open;
  protected readonly toggleOpen = this.panel.toggle;
  protected readonly onFieldPointerDown = this.panel.onFieldPointerDown;
  protected readonly onTriggerKeydown = this.panel.onTriggerKeydown;
  readonly onDocumentClick = this.panel.onDocumentClick;
  protected readonly onEscape = this.panel.onEscape;
  protected readonly onFocusOut = this.panel.onFocusOut;

  protected readonly iconSize = computed((): ElIconSize => this.size());

  /** Focuses the trigger. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.triggerRef()?.nativeElement.focus(options);
  }

  protected isParent(option: ElCascaderOption): boolean {
    return isCascaderParent(option);
  }

  protected isOnPath(columnIndex: number, id: string): boolean {
    return this.activePath()[columnIndex] === id;
  }

  protected removeLabel(label: string): string {
    return `Remove ${label}`;
  }

  protected onSearchInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.roving.resultCursor.set(undefined);
  }

  protected onResultFocus(id: string): void {
    this.roving.resultCursor.set(id);
  }

  protected onOptionClick(columnIndex: number, option: ElCascaderOption): void {
    this.activate(columnIndex, option, false);
  }

  protected onOptionKeydown(
    event: KeyboardEvent,
    columnIndex: number,
    option: ElCascaderOption,
  ): void {
    if (
      !this.columns()[columnIndex] ||
      this.roving.moveInColumn(event, columnIndex, option.id)
    ) {
      return;
    }
    const rtl = this.isRtl();
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
    switch (event.key) {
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
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.pickResult(id);
      return;
    }
    if (event.key === 'ArrowUp' && this.results()[0]?.id === id) {
      event.preventDefault();
      this.searchRef()?.nativeElement.focus();
      return;
    }
    this.roving.moveInResults(event, id);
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
    this.value.set(this.multiple() ? this.selection.without(id) : '');
    this.focus();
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
    this.roving.cursor.update((cursor) => cursor.slice(0, columnIndex + 1));
    const needsLoad = !option.children && !!option.hasChildren;
    if (needsLoad) {
      void this.loadChildren(option, columnIndex + 1, moveFocus);
      return;
    }
    if (moveFocus || this.compact()) {
      this.roving.focusColumn(columnIndex + 1);
    }
  }

  private pick(id: string, path: readonly ElCascaderOption[]): void {
    const label = this.pathLabel(path);
    if (this.multiple()) {
      const picked = this.isSelected(id);
      this.value.set(
        picked ? this.selection.without(id) : [...this.selection.ids(), id],
      );
      this.announcement.set(`${picked ? 'Removed' : 'Added'} ${label}`);
      return;
    }
    this.value.set(id);
    this.announcement.set(`Selected ${label}`);
    this.panel.close(true);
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
    this.roving.focusOption(columnIndex - 1, parentId);
  }

  private async loadChildren(
    option: ElCascaderOption,
    columnIndex: number,
    moveFocus: boolean,
  ): Promise<void> {
    const result = await this.columnSet.load(option);
    const stillOpened = this.activePath()[columnIndex - 1] === option.id;
    if (result === 'loaded') {
      if (this.open() && stillOpened && (moveFocus || this.compact())) {
        this.roving.focusColumn(columnIndex);
      }
    } else if (result === 'failed' && stillOpened) {
      // Close the column again so opening the option retries the loader.
      this.activePath.set(this.activePath().slice(0, columnIndex - 1));
      this.roving.focusOption(columnIndex - 1, option.id);
    }
  }

  private isRtl(): boolean {
    return getComputedStyle(this.host.nativeElement).direction === 'rtl';
  }
}
