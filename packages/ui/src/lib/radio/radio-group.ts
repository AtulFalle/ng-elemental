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
import { ElRadio } from './radio';
import { EL_RADIO_GROUP } from './radio.token';

export type ElRadioGroupDirection = 'vertical' | 'horizontal';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElRadioGroupError {
  readonly kind: string;
  readonly message?: string;
}

export { ElRadio, type ElRadioLabelPosition } from './radio';
export { EL_RADIO_GROUP } from './radio.token';

@Component({
  selector: 'el-radio-group',
  templateUrl: './radio-group.html',
  styleUrl: './radio-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_RADIO_GROUP, useExisting: ElRadioGroup }],
  host: {
    class: 'el-radio-group',
    '[class.el-radio-group--vertical]': 'direction() === "vertical"',
    '[class.el-radio-group--horizontal]': 'direction() === "horizontal"',
    '[class.el-radio-group--disabled]': 'disabled()',
    '[class.el-radio-group--readonly]': 'readonly()',
    '[class.el-radio-group--error]': 'showError()',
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
export class ElRadioGroup {
  private static nextId = 0;

  /**
   * The value of the selected radio. Two-way with `[(value)]`, and the value Angular forms
   * read and write: the group is a signal forms `FormValueControl`, so `[formField]`,
   * `formControlName`, `[formControl]` and `ngModel` bind to it without a
   * `ControlValueAccessor`.
   */
  readonly value = model<string>('');
  readonly direction = input<ElRadioGroupDirection>('vertical');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the group is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: focus has left the group at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElRadioGroupError[]>([]);
  /** One of the radios has to be picked. Sets native `required` on each radio. */
  readonly required = input(false, { transform: booleanAttribute });
  /** The radios can be focused but the choice cannot change. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly name = input('');
  readonly ariaLabel = input<string>();

  /** Fires when focus leaves the group, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly generatedName = `el-radio-group-${ElRadioGroup.nextId++}`;
  private readonly radios = contentChildren(ElRadio);

  /** `error`, or an invalid value the user has already left. */
  readonly showError = computed(
    () => this.error() || (this.invalid() && this.touched()),
  );

  groupName(): string {
    return this.name() || this.generatedName;
  }

  select(itemValue: string): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.value.set(itemValue);
  }

  isSelected(itemValue: string): boolean {
    return this.value() === itemValue;
  }

  isItemDisabled(itemDisabled: boolean): boolean {
    return this.disabled() || itemDisabled;
  }

  /**
   * Focuses the selected radio, or the first one that can be picked. Signal forms call
   * this to focus the first invalid control.
   */
  focus(options?: FocusOptions): void {
    const radios = this.radios().filter(
      (radio) => !this.isItemDisabled(radio.disabled()),
    );
    const target =
      radios.find((radio) => this.isSelected(radio.value())) ?? radios[0];
    target?.focus(options);
  }

  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.nativeElement.contains(next)) {
      this.touch.emit();
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }

    const enabledRadios = this.radios().filter(
      (radio) => !this.isItemDisabled(radio.disabled()),
    );
    if (enabledRadios.length === 0) {
      return;
    }

    const currentIndex = enabledRadios.findIndex((radio) =>
      this.isSelected(radio.value()),
    );
    const resolvedIndex = currentIndex >= 0 ? currentIndex : 0;
    const isHorizontal = this.direction() === 'horizontal';

    const nextKey = isHorizontal ? 'ArrowRight' : 'ArrowDown';
    const prevKey = isHorizontal ? 'ArrowLeft' : 'ArrowUp';

    if (
      this.readonly() &&
      [nextKey, prevKey, 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)
    ) {
      // Native radios change on arrow keys and Space; a read-only group keeps its choice.
      event.preventDefault();
      return;
    }

    if (event.key === nextKey) {
      event.preventDefault();
      const nextIndex = (resolvedIndex + 1) % enabledRadios.length;
      this.selectAndFocus(enabledRadios, nextIndex);
      return;
    }

    if (event.key === prevKey) {
      event.preventDefault();
      const nextIndex =
        (resolvedIndex - 1 + enabledRadios.length) % enabledRadios.length;
      this.selectAndFocus(enabledRadios, nextIndex);
    }
  }

  private selectAndFocus(
    radios: readonly ElRadio[],
    index: number,
  ): void {
    const radio = radios[index];
    this.select(radio.value());
    radio.focus();
  }
}
