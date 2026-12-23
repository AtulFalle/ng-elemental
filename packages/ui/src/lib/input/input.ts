import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  InjectionToken,
  input,
  model,
  output,
  type Signal,
  viewChild,
} from '@angular/core';
import { EL_FIELD } from '../field/field.token';

export type ElInputSize = 'sm' | 'md' | 'lg';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElInputError {
  readonly kind: string;
  readonly message?: string;
}
export type ElInputType =
  | 'text'
  | 'email'
  | 'password'
  | 'tel'
  | 'url'
  | 'search'
  | 'number'
  | 'color';

const MASK_TOKENS: Record<string, RegExp> = {
  '0': /\d/,
  A: /[a-zA-Z]/,
  '*': /[a-zA-Z0-9]/,
};

const SELECTABLE_TYPES = new Set(['text', 'search', 'url', 'tel', 'password']);

function isMaskToken(char: string): boolean {
  return char in MASK_TOKENS;
}

/** Formats `value` with an optional mask. Empty mask returns `value` unchanged. */
export function applyInputMask(value: string, mask: string): string {
  if (!mask) {
    return value;
  }

  let result = '';
  let valueIndex = 0;

  for (const maskChar of mask) {
    if (valueIndex >= value.length && !isMaskToken(maskChar)) {
      break;
    }

    if (!isMaskToken(maskChar)) {
      if (valueIndex >= value.length) {
        break;
      }

      result += maskChar;
      if (value[valueIndex] === maskChar) {
        valueIndex += 1;
      }
      continue;
    }

    const pattern = MASK_TOKENS[maskChar];
    while (valueIndex < value.length && !pattern.test(value[valueIndex])) {
      valueIndex += 1;
    }

    if (valueIndex >= value.length) {
      break;
    }

    result += value[valueIndex];
    valueIndex += 1;
  }

  return result;
}

/** What `el-input-group` reads from the input inside it. */
export interface ElInputGroupControl {
  readonly size: Signal<ElInputSize>;
  readonly disabled: Signal<boolean>;
  readonly showError: Signal<boolean>;
  focus(options?: FocusOptions): void;
}

/** What an input gets from the `el-input-group` around it. */
export interface ElInputGroupContext {
  /** Ids of the text beside the input, for `aria-describedby`. Empty when none. */
  readonly describedBy: Signal<string>;
  /** Connects the input to the group. Returns the function that disconnects it. */
  register(control: ElInputGroupControl): () => void;
}

export const EL_INPUT_GROUP = new InjectionToken<ElInputGroupContext>(
  'EL_INPUT_GROUP',
);

@Directive({
  selector: '[elInputPrefix]',
})
export class ElInputPrefix {}

@Directive({
  selector: '[elInputSuffix]',
})
export class ElInputSuffix {}

@Component({
  selector: 'el-input',
  templateUrl: './input.html',
  styleUrl: './input.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-input',
    '[class.el-input--sm]': 'size() === "sm"',
    '[class.el-input--md]': 'size() === "md"',
    '[class.el-input--lg]': 'size() === "lg"',
    '[class.el-input--disabled]': 'disabled()',
    '[class.el-input--readonly]': 'isReadOnly()',
    '[class.el-input--error]': 'showError()',
    '[class.el-input--color]': 'type() === "color"',
    '[class.el-input--grouped]': 'group !== null',
    '(click)': 'onHostClick($event)',
  },
})
export class ElInput {
  /**
   * The text. Two-way with `[(value)]`, and the value Angular forms read and write: the
   * component is a signal forms `FormValueControl`, so `[formField]`, `formControlName`,
   * `[formControl]` and `ngModel` bind to it without a `ControlValueAccessor`.
   */
  readonly value = model('');
  readonly type = input<ElInputType>('text');
  readonly mask = input('');
  readonly size = input<ElInputSize>('md');
  readonly placeholder = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the user has left the control at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElInputError[]>([]);
  readonly required = input(false, { transform: booleanAttribute });
  /** Same as `readOnly`; the name Angular signal forms bind. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly inputId = input('');
  readonly name = input('');
  readonly autocomplete = input('');
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');
  /** Optional ARIA role on the native input (e.g. `combobox`). */
  readonly role = input('');
  readonly ariaExpanded = input<boolean | null>(null);
  readonly ariaControls = input('');
  readonly ariaActivedescendant = input('');
  readonly ariaAutocomplete = input('');
  readonly ariaBusy = input<boolean | null>(null);

  /** Fires when focus leaves the control, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('input');
  /** The `el-field` around the input, if any: it supplies the ids and the error state. */
  private readonly field = inject(EL_FIELD, { optional: true });
  /** The `el-input-group` around the input, if any: its text is read with the input. */
  protected readonly group = inject(EL_INPUT_GROUP, { optional: true });

  protected readonly controlId = computed(
    () => this.inputId() || this.field?.controlId() || null,
  );

  protected readonly describedBy = computed(
    () =>
      [
        this.ariaDescribedby(),
        this.group?.describedBy() ?? '',
        this.field?.describedBy() ?? '',
      ]
        .filter(Boolean)
        .join(' ') || null,
  );

  protected readonly errorMessageId = computed(
    () => this.field?.errorMessageId() ?? null,
  );

  protected readonly isReadOnly = computed(
    () => this.readOnly() || this.readonly(),
  );

  /** `error`, or an invalid value the user has already left. */
  readonly showError = computed(
    () =>
      this.error() ||
      (this.invalid() && this.touched()) ||
      (this.field?.showError() ?? false),
  );

  private readonly activeMask = computed(() => {
    const type = this.type();
    return type === 'number' || type === 'color' ? '' : this.mask();
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    for (const unregister of [
      this.field?.register(this),
      this.group?.register(this),
    ]) {
      if (unregister) {
        destroyRef.onDestroy(unregister);
      }
    }

    effect(() => {
      const formatted = applyInputMask(this.value(), this.activeMask());
      const input = this.inputRef()?.nativeElement;
      if (input && input.value !== formatted) {
        input.value = formatted;
      }
    });
  }

  protected onInput(event: Event): void {
    if (this.disabled() || this.isReadOnly()) {
      return;
    }

    const input = event.target as HTMLInputElement;
    const next = applyInputMask(input.value, this.activeMask());
    const caret = input.selectionStart ?? next.length;
    const atEnd = caret >= input.value.length;

    this.value.set(next);

    // Only these types have a caret the page can set; `email`, `number` and `color` throw.
    if (!SELECTABLE_TYPES.has(input.type)) {
      return;
    }

    const pos = atEnd ? next.length : Math.min(caret, next.length);
    queueMicrotask(() => {
      this.inputRef()?.nativeElement.setSelectionRange(pos, pos);
    });
  }

  protected onHostClick(event: Event): void {
    if (this.disabled()) {
      return;
    }

    const target = event.target as HTMLElement;
    if (target.closest('button, a, input, textarea, select')) {
      return;
    }

    this.focus();
  }

  protected onBlur(): void {
    this.touch.emit();
  }

  /** Focuses the native input. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.inputRef()?.nativeElement.focus(options);
  }
}
