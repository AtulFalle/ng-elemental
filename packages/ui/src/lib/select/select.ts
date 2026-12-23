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
  viewChild,
} from '@angular/core';
import type {
  ElSelectable,
  ElSelectContext,
  ElSelectOptionView,
} from './select.token';
import { ElIcon, type ElIconSize } from '../icon/icon';
import { elIconChevronDown } from '../icon/icons';
import { EL_SELECT } from './select.token';
import { ElSelectValue } from './select-value';

export type ElSelectSize = 'sm' | 'md' | 'lg';
export type ElSelectValueModel = string | string[];

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElSelectError {
  readonly kind: string;
  readonly message?: string;
}

export { ElSelectGroup } from './select-group';
export { ElSelectItem } from './select-item';
export { ElSelectValue, type ElSelectValueContext } from './select-value';
export {
  EL_SELECT,
  type ElSelectContext,
  type ElSelectable,
  type ElSelectOptionView,
} from './select.token';

@Component({
  selector: 'el-select',
  imports: [NgTemplateOutlet, ElIcon],
  templateUrl: './select.html',
  styleUrl: './select.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_SELECT, useExisting: ElSelect }],
  host: {
    class: 'el-select',
    '[class.el-select--sm]': 'size() === "sm"',
    '[class.el-select--md]': 'size() === "md"',
    '[class.el-select--lg]': 'size() === "lg"',
    '[class.el-select--open]': 'open()',
    '[class.el-select--disabled]': 'disabled()',
    '[class.el-select--readonly]': 'readonly()',
    '[class.el-select--error]': 'showError()',
    '[class.el-select--multiple]': 'multiple()',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown)': 'onDocumentKeydown($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElSelect implements ElSelectContext {
  protected readonly chevronDownIcon = elIconChevronDown;

  private static nextId = 0;

  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);

  /**
   * The selected value, or the list of values with `multiple`. Two-way with `[(value)]`,
   * and the value Angular forms read and write: the select is a signal forms
   * `FormValueControl`, so `[formField]`, `formControlName`, `[formControl]` and `ngModel`
   * bind to it without a `ControlValueAccessor`. `null` (as `reset()` writes it) means
   * nothing is selected.
   */
  readonly value = model<ElSelectValueModel>('');
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly size = input<ElSelectSize>('md');
  readonly placeholder = input('Select');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the list was closed, or focus left the select, at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElSelectError[]>([]);
  /** A value has to be picked. Sets `aria-required` on the trigger. */
  readonly required = input(false, { transform: booleanAttribute });
  /** The trigger can be focused and read, but the list does not open. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');

  /**
   * Fires when the list closes, or when focus leaves the closed select, so forms mark it
   * touched. Opening the list does not count.
   */
  readonly touch = output<void>();

  private readonly triggerRef =
    viewChild<ElementRef<HTMLButtonElement>>('trigger');
  private readonly valueTemplate = contentChild(ElSelectValue);
  private readonly registered = signal<ElSelectable[]>([]);
  protected readonly open = signal(false);
  private readonly activeOptionId = signal<string | null>(null);

  protected readonly listboxId = `el-select-listbox-${ElSelect.nextId++}`;

  /** `error`, or an invalid value the user has already left. */
  readonly showError = computed(
    () => this.error() || (this.invalid() && this.touched()),
  );

  protected readonly selectedOptions = computed((): ElSelectOptionView[] => {
    const selected = new Set(this.selectedValues());
    return this.registered()
      .filter((item) => selected.has(item.value()))
      .map((item) => ({
        value: item.value(),
        label: item.displayLabel(),
      }));
  });

  protected readonly triggerLabel = computed(() => {
    const selected = this.selectedOptions();
    if (selected.length === 0) {
      return this.placeholder();
    }
    return selected.map((item) => item.label).join(', ');
  });

  protected readonly isPlaceholder = computed(
    () => this.selectedOptions().length === 0,
  );

  protected readonly valueTemplateRef = computed(
    () => this.valueTemplate()?.template ?? null,
  );

  protected readonly iconSize = computed((): ElIconSize => this.size());

  protected readonly activeDescendant = computed(
    () => this.activeOptionId() ?? null,
  );

  register(item: ElSelectable): void {
    this.registered.update((items) =>
      items.some((existing) => existing.optionId === item.optionId)
        ? items
        : [...items, item],
    );
  }

  unregister(item: ElSelectable): void {
    this.registered.update((items) =>
      items.filter((existing) => existing.optionId !== item.optionId),
    );
  }

  isSelected(itemValue: string): boolean {
    return this.selectedValues().includes(itemValue);
  }

  isItemDisabled(itemDisabled: boolean): boolean {
    return this.disabled() || itemDisabled;
  }

  isActive(optionId: string): boolean {
    return this.activeOptionId() === optionId;
  }

  select(itemValue: string): void {
    if (this.disabled() || this.readonly()) {
      return;
    }

    if (this.multiple()) {
      this.toggle(itemValue);
      return;
    }

    this.value.set(itemValue);
    const focusInside = this.elementRef.nativeElement.contains(
      document.activeElement,
    );
    this.closePanel();
    if (focusInside) {
      this.focus();
    }
  }

  toggle(itemValue: string): void {
    if (this.disabled() || this.readonly()) {
      return;
    }

    const current = this.selectedValues();
    if (current.includes(itemValue)) {
      this.setMultipleValue(current.filter((value) => value !== itemValue));
      return;
    }

    this.setMultipleValue([...current, itemValue]);
  }

  selectAll(): void {
    if (this.disabled() || this.readonly() || !this.multiple()) {
      return;
    }

    this.setMultipleValue(
      this.enabledItems().map((item) => item.value()),
    );
  }

  unselectAll(): void {
    if (this.disabled() || this.readonly() || !this.multiple()) {
      return;
    }

    this.setMultipleValue([]);
  }

  protected toggleOpen(event: Event): void {
    event.stopPropagation();
    if (this.disabled() || this.readonly()) {
      return;
    }

    if (this.open()) {
      this.closePanel();
      return;
    }

    this.openPanel();
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) {
      return;
    }

    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault();
      this.openPanel();
    }
  }

  onItemKeydown(event: KeyboardEvent): void {
    if (!this.open() || this.disabled()) {
      return;
    }

    const enabled = this.enabledItems();
    if (enabled.length === 0) {
      return;
    }

    const currentIndex = enabled.findIndex(
      (item) => item.optionId === this.activeOptionId(),
    );
    const resolvedIndex = currentIndex >= 0 ? currentIndex : 0;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.focusItemAt(enabled, (resolvedIndex + 1) % enabled.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.focusItemAt(
        enabled,
        (resolvedIndex - 1 + enabled.length) % enabled.length,
      );
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      this.focusItemAt(enabled, 0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      this.focusItemAt(enabled, enabled.length - 1);
    }
  }

  onDocumentClick(event: Event): void {
    if (!this.open()) {
      return;
    }

    const target = event.target as Node | null;
    if (target && this.elementRef.nativeElement.contains(target)) {
      return;
    }

    this.closePanel();
  }

  onDocumentKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.open()) {
      event.preventDefault();
      const focusInside = this.elementRef.nativeElement.contains(
        document.activeElement,
      );
      this.closePanel();
      if (focusInside) {
        this.focus();
      }
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.elementRef.nativeElement.contains(next)) {
      return;
    }
    if (this.open()) {
      this.closePanel();
      return;
    }
    this.touch.emit();
  }

  /** Focuses the trigger. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.triggerRef()?.nativeElement.focus(options);
  }

  private selectedValues(): string[] {
    // Forms write `null` on reset; treat it, like '', as nothing selected.
    const value = this.value() as ElSelectValueModel | null | undefined;
    if (Array.isArray(value)) {
      return value;
    }
    return value === '' || value == null ? [] : [value];
  }

  private setMultipleValue(values: string[]): void {
    this.value.set(values);
  }

  private enabledItems(): ElSelectable[] {
    return this.registered().filter(
      (item) => !this.isItemDisabled(item.disabled()),
    );
  }

  private openPanel(): void {
    this.open.set(true);
    const enabled = this.enabledItems();
    const selected = enabled.find((item) => this.isSelected(item.value()));
    const next = selected ?? enabled[0];
    this.activeOptionId.set(next?.optionId ?? null);
    afterNextRender(() => next?.focus(), { injector: this.injector });
  }

  private closePanel(): void {
    if (!this.open()) {
      return;
    }
    this.open.set(false);
    this.activeOptionId.set(null);
    this.touch.emit();
  }

  private focusItemAt(items: readonly ElSelectable[], index: number): void {
    const item = items[index];
    this.activeOptionId.set(item.optionId);
    item.focus();
  }
}
