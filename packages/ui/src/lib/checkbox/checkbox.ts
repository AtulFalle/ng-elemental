import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import { elIconCheck } from '../icon/icons';

export type ElCheckboxLabelPosition = 'left' | 'right';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElCheckboxError {
  readonly kind: string;
  readonly message?: string;
}

@Component({
  selector: 'el-checkbox',
  imports: [ElIcon],
  templateUrl: './checkbox.html',
  styleUrl: './checkbox.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElCheckbox {
  protected readonly checkIcon = elIconCheck;

  /**
   * Checked state. Two-way with `[(checked)]`, and the value Angular forms read and write:
   * the component is a signal forms `FormCheckboxControl`, so `[formField]`,
   * `formControlName`, `[formControl]` and `ngModel` bind to it without a
   * `ControlValueAccessor`.
   */
  readonly checked = model(false);
  /** Mixed state. It is not part of the form value, so it stays when a form binds `checked`. */
  readonly indeterminate = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the user has left the control at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElCheckboxError[]>([]);
  /** Native `required`: the box has to be checked, as for accepting terms. */
  readonly required = input(false, { transform: booleanAttribute });
  /** The box can be focused but not changed. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly labelPosition = input<ElCheckboxLabelPosition>('right');
  readonly name = input('');
  readonly value = input('');
  readonly inputId = input('');
  readonly tabIndex = input<number | null>(null);
  /** Names a box that has no visible label, such as a row checkbox in a table. */
  readonly ariaLabel = input<string>();

  /** Fires when focus leaves the control, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('input');

  /** `error`, or an invalid value the user has already left. */
  readonly showError = computed(
    () => this.error() || (this.invalid() && this.touched()),
  );

  constructor() {
    effect(() => {
      const input = this.inputRef()?.nativeElement;
      if (!input) {
        return;
      }

      input.checked = this.checked();
      input.indeterminate = this.indeterminate();
    });
  }

  protected onInputClick(event: Event): void {
    if (this.readonly()) {
      event.preventDefault();
    }
  }

  protected onInputChange(event: Event): void {
    if (this.disabled() || this.readonly()) {
      return;
    }

    const target = event.target as HTMLInputElement;
    this.checked.set(target.checked);
  }

  protected onBlur(): void {
    this.touch.emit();
  }

  /** Focuses the native checkbox. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.inputRef()?.nativeElement.focus(options);
  }
}
