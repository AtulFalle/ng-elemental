import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  ElementRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { type ElIndicator, elSelectionIndicator } from '../motion/motion';
import { ElSegmentedButtonItem } from './segmented-button-item';
import { EL_SEGMENTED_BUTTON } from './segmented-button.token';

export type ElSegmentedButtonSize = 'sm' | 'md' | 'lg';
export type ElSegmentedButtonVariant = 'primary' | 'secondary' | 'ghost';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElSegmentedButtonError {
  readonly kind: string;
  readonly message?: string;
}

export { ElSegmentedButtonItem } from './segmented-button-item';
export { EL_SEGMENTED_BUTTON } from './segmented-button.token';

@Component({
  selector: 'el-segmented-button',
  templateUrl: './segmented-button.html',
  styleUrl: './segmented-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_SEGMENTED_BUTTON, useExisting: ElSegmentedButton }],
  host: {
    class: 'el-segmented-button',
    '[class.el-segmented-button--primary]': 'variant() === "primary"',
    '[class.el-segmented-button--secondary]': 'variant() === "secondary"',
    '[class.el-segmented-button--ghost]': 'variant() === "ghost"',
    '[class.el-segmented-button--sm]': 'size() === "sm"',
    '[class.el-segmented-button--md]': 'size() === "md"',
    '[class.el-segmented-button--lg]': 'size() === "lg"',
    '[class.el-segmented-button--disabled]': 'disabled()',
    '[class.el-segmented-button--readonly]': 'readonly()',
    '[class.el-segmented-button--error]': 'showError()',
    role: 'radiogroup',
    '[attr.aria-label]': 'ariaLabel() || null',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-required]': 'required() || null',
    '[attr.aria-readonly]': 'readonly() || null',
    '[attr.aria-invalid]': 'showError() ? true : null',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElSegmentedButton {
  /**
   * The value of the selected item. Two-way with `[(value)]`, and the value Angular forms
   * read and write: the control is a signal forms `FormValueControl<string>`, so
   * `[formField]`, `formControlName`, `[formControl]` and `ngModel` bind to it without a
   * `ControlValueAccessor`.
   */
  readonly value = model<string>('');
  readonly variant = input<ElSegmentedButtonVariant>('secondary');
  readonly size = input<ElSegmentedButtonSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: focus has left the control at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElSegmentedButtonError[]>([]);
  /** One of the items has to be picked. */
  readonly required = input(false, { transform: booleanAttribute });
  /** The items can be focused but the choice cannot change. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>();
  /** `slide` moves the thumb to the new item; `instant` jumps. */
  readonly indicator = input<ElIndicator>('slide');

  /** Fires when focus leaves the control, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly allItems = contentChildren(ElSegmentedButtonItem);

  /**
   * The items whose `value` is set. Reading `value()` on an item that is not bound yet
   * throws NG0950, which happens when items come from an `@for`.
   */
  private readonly items = computed(() =>
    this.allItems().filter((item) => item.bound()),
  );

  /** `error`, or an invalid value the user has already left. */
  readonly showError = computed(
    () => this.error() || (this.invalid() && this.touched()),
  );

  /**
   * The item that takes Tab: the selected one, or the first enabled one while nothing is
   * selected (an empty form value), so the control can still be reached from the keyboard.
   */
  readonly tabStop = computed(() => {
    const enabled = this.items().filter(
      (item) => !this.isItemDisabled(item.disabled()),
    );
    return (
      enabled.find((item) => this.isSelected(item.value())) ?? enabled[0] ?? null
    );
  });
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** The sliding thumb is on screen, so the selected item has no background of its own. */
  readonly indicated = elSelectionIndicator({
    container: () => this.host,
    selector: '.el-segmented-button-item--selected',
    mode: () => this.indicator(),
    track: () => [this.value(), this.items().map((item) => item.value())],
  });

  select(itemValue: string): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.value.set(itemValue);
  }

  isItemDisabled(itemDisabled: boolean): boolean {
    return this.disabled() || itemDisabled;
  }

  isSelected(itemValue: string): boolean {
    return this.value() === itemValue;
  }

  /**
   * Focuses the selected item, or the first one that can be picked. Signal forms call this
   * to focus the first invalid control.
   */
  focus(): void {
    this.tabStop()?.focus();
  }

  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.contains(next)) {
      this.touch.emit();
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }

    const enabledItems = this.items().filter(
      (item) => !this.isItemDisabled(item.disabled()),
    );
    if (enabledItems.length === 0) {
      return;
    }

    const currentIndex = enabledItems.findIndex((item) =>
      this.isSelected(item.value()),
    );
    const resolvedIndex = currentIndex >= 0 ? currentIndex : 0;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = (resolvedIndex + 1) % enabledItems.length;
      this.selectAndFocus(enabledItems, nextIndex);
      return;
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const nextIndex =
        (resolvedIndex - 1 + enabledItems.length) % enabledItems.length;
      this.selectAndFocus(enabledItems, nextIndex);
    }
  }

  private selectAndFocus(
    items: readonly ElSegmentedButtonItem[],
    index: number,
  ): void {
    if (this.readonly()) {
      // A read-only control keeps its choice; arrow keys do nothing.
      return;
    }
    const item = items[index];
    this.select(item.value());
    item.focus();
  }
}
