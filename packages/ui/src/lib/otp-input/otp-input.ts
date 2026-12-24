import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { EL_FIELD } from '../field/field.token';

/** `digits` for codes from SMS and authenticator apps; `alphanumeric` for codes with letters. */
export type ElOtpCharacters = 'digits' | 'alphanumeric';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElOtpInputError {
  readonly kind: string;
  readonly message?: string;
}

/**
 * Keeps the characters a code can have, in upper case for letters, and cuts
 * it to `length`: "123 456" and "123-456" both become "123456".
 */
export function cleanOtp(
  text: string,
  characters: ElOtpCharacters,
  length: number,
): string {
  const kept =
    characters === 'digits'
      ? text.replace(/\D/g, '')
      : text.replace(/[^a-z\d]/gi, '').toUpperCase();
  return kept.slice(0, Math.max(0, length));
}

let nextOtpInputId = 0;

/**
 * A one-time code, such as the six digits from an SMS or an authenticator
 * app, shown in boxes. One real input sits behind the boxes, so paste,
 * autofill from SMS and screen readers all see one field.
 */
@Component({
  selector: 'el-otp-input',
  templateUrl: './otp-input.html',
  styleUrl: './otp-input.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-otp-input',
    '[class.el-otp-input--focused]': 'focused()',
    '[class.el-otp-input--disabled]': 'disabled()',
    '[class.el-otp-input--error]': 'showError()',
  },
})
export class ElOtpInput {
  /** The code typed so far. Two-way with `[(value)]`, and what Angular forms read and write. */
  readonly value = model('');
  /**
   * The code, never null. Angular forms write null before the first value (`ngModel`) and on
   * `reset()` of a nullable `FormControl`.
   */
  protected readonly code = computed(() => this.value() ?? '');
  /** Number of characters. */
  readonly length = input(6, { transform: numberAttribute });
  readonly characters = input<ElOtpCharacters>('digits');
  /** Draws a dash after this many boxes, e.g. 3 for "123 – 456". 0 draws none. */
  readonly separatorAfter = input(0, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  /** Same as `readOnly`; the name Angular signal forms bind. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the user has left the control at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElOtpInputError[]>([]);
  readonly inputId = input('');
  readonly name = input('one-time-code');
  /** Accessible name when there is no `el-field` label. */
  readonly ariaLabel = input('Verification code');
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');

  /** The code is complete: all `length` characters are filled. */
  readonly completed = output<string>();
  /** Fires when focus leaves the control, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly field = inject(EL_FIELD, { optional: true });
  private readonly inputRef =
    viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly fallbackId = `el-otp-input-${nextOtpInputId++}`;

  protected readonly focused = signal(false);

  protected readonly controlId = computed(
    () => this.inputId() || this.field?.controlId() || this.fallbackId,
  );
  protected readonly isReadOnly = computed(
    () => this.readOnly() || this.readonly(),
  );
  readonly showError = computed(
    () =>
      this.error() ||
      (this.invalid() && this.touched()) ||
      (this.field?.showError() ?? false),
  );
  protected readonly describedBy = computed(
    () =>
      [this.ariaDescribedby(), this.field?.describedBy() ?? '']
        .filter(Boolean)
        .join(' ') || null,
  );
  protected readonly errorMessageId = computed(
    () => this.field?.errorMessageId() ?? null,
  );
  protected readonly labelledBy = computed(() => this.ariaLabelledby() || null);
  protected readonly label = computed(() =>
    this.ariaLabelledby() || this.field ? null : this.ariaLabel() || null,
  );

  private readonly size = computed(() =>
    Math.max(1, Math.min(12, Math.round(this.length()) || 6)),
  );

  /** One entry per box: its character and whether the caret is in it. */
  protected readonly boxes = computed(() => {
    const value = this.code();
    const size = this.size();
    const active = Math.min(value.length, size - 1);
    const after = this.separatorAfter();
    return Array.from({ length: size }, (_, i) => ({
      char: value[i] ?? '',
      active: i === active,
      separator: after > 0 && after < size && i === after - 1,
    }));
  });

  constructor() {
    const unregister = this.field?.register(this);
    if (unregister) {
      inject(DestroyRef).onDestroy(unregister);
    }

    // Values set by forms or the app are cleaned the same way as typed ones.
    effect(() => {
      const el = this.inputRef().nativeElement;
      const value = this.code();
      if (el.value !== value) {
        el.value = value;
      }
    });
  }

  /** Focuses the field. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.inputRef().nativeElement.focus(options);
  }

  protected onInput(): void {
    const el = this.inputRef().nativeElement;
    if (this.disabled() || this.isReadOnly()) {
      el.value = this.code();
      return;
    }
    const before = this.code();
    const next = cleanOtp(el.value, this.characters(), this.size());
    el.value = next;
    this.value.set(next);
    this.caretToEnd();
    if (next.length === this.size() && next !== before) {
      this.completed.emit(next);
    }
  }

  protected onFocus(): void {
    this.focused.set(true);
    this.caretToEnd();
  }

  protected onBlur(): void {
    this.focused.set(false);
    this.touch.emit();
  }

  /** Typing always continues at the end, as the boxes show. */
  protected caretToEnd(): void {
    const el = this.inputRef().nativeElement;
    const end = el.value.length;
    if (el.selectionStart !== end || el.selectionEnd !== end) {
      el.setSelectionRange(end, end);
    }
  }
}
