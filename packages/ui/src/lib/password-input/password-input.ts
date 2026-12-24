import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { EL_FIELD } from '../field/field.token';
import { ElIcon } from '../icon/icon';
import { elIconEye, elIconEyeOff } from '../icon/icons';

export type ElPasswordInputSize = 'sm' | 'md' | 'lg';

/** `current-password` for signing in, `new-password` for signing up or changing it. */
export type ElPasswordAutocomplete = 'current-password' | 'new-password';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElPasswordInputError {
  readonly kind: string;
  readonly message?: string;
}

/** Words for the strength scores 0 to 4. */
export const EL_PASSWORD_STRENGTH_LABELS: readonly string[] = [
  'Very weak',
  'Weak',
  'Fair',
  'Good',
  'Strong',
];

let nextPasswordInputId = 0;

/**
 * A password field with a button that shows and hides the text, an optional
 * Caps Lock hint and an optional strength meter. The score comes from the
 * app; nothing is scored here.
 */
@Component({
  selector: 'el-password-input',
  imports: [ElIcon],
  templateUrl: './password-input.html',
  styleUrl: './password-input.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-password-input',
    '[class.el-password-input--sm]': 'size() === "sm"',
    '[class.el-password-input--lg]': 'size() === "lg"',
    '[class.el-password-input--disabled]': 'disabled()',
    '[class.el-password-input--error]': 'showError()',
  },
})
export class ElPasswordInput {
  /**
   * The password. Two-way with `[(value)]`, and the value Angular forms read and write
   * (a signal forms `FormValueControl`).
   */
  readonly value = model('');
  /** Tells password managers what to do: fill a saved password, or suggest a new one. */
  readonly autocomplete = input<ElPasswordAutocomplete>('current-password');
  /** Shows the show / hide button. */
  readonly toggle = input(true, { transform: booleanAttribute });
  /** The text is shown. Two-way with `[(visible)]`. */
  readonly visible = model(false);
  /** Says "Caps Lock is on" under the field while it is on and the field has focus. */
  readonly capsLockHint = input(false, { transform: booleanAttribute });
  /** Strength from 0 (very weak) to 4 (strong), from your own check. Null hides the meter. */
  readonly strength = input<number | null>(null);
  /** Words for the scores 0 to 4. */
  readonly strengthLabels = input<readonly string[]>(
    EL_PASSWORD_STRENGTH_LABELS,
  );
  readonly size = input<ElPasswordInputSize>('md');
  readonly placeholder = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  /** Same as `readOnly`; the name Angular signal forms bind. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Native minlength, also bound by signal forms. 0 means none. */
  readonly minLength = input<number | undefined>(0);
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the user has left the control at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElPasswordInputError[]>([]);
  readonly inputId = input('');
  /** Name of the native input. Password managers look for `password`. */
  readonly name = input('password');
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');
  readonly toggleLabel = input('Show password');
  readonly capsLockText = input('Caps Lock is on');
  readonly strengthText = input('Strength');

  /** Fires when focus leaves the control, so forms mark it touched. */
  readonly touch = output<void>();

  protected readonly showIcon = elIconEye;
  protected readonly hideIcon = elIconEyeOff;

  private readonly field = inject(EL_FIELD, { optional: true });
  private readonly inputRef =
    viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly baseId = `el-password-input-${nextPasswordInputId++}`;
  protected readonly capsId = `${this.baseId}-caps`;
  protected readonly strengthId = `${this.baseId}-strength`;

  protected readonly capsLock = signal(false);

  protected readonly controlId = computed(
    () => this.inputId() || this.field?.controlId() || this.baseId,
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
  protected readonly errorMessageId = computed(
    () => this.field?.errorMessageId() ?? null,
  );

  /** The score as a whole number from 0 to 4, or null. */
  protected readonly level = computed(() => {
    const score = this.strength();
    if (score === null || !Number.isFinite(score)) {
      return null;
    }
    return Math.min(4, Math.max(0, Math.round(score)));
  });

  /** Segments drawn: one for scores 0 and 1, then one per point. */
  protected readonly filled = computed(() => Math.max(1, this.level() ?? 0));

  protected readonly levelLabel = computed(() => {
    const level = this.level();
    return level === null ? '' : (this.strengthLabels()[level] ?? '');
  });

  protected readonly minLengthAttr = computed(() => {
    const n = this.minLength();
    return n !== undefined && n > 0 ? n : null;
  });

  protected readonly showCaps = computed(
    () => this.capsLockHint() && this.capsLock(),
  );

  protected readonly describedBy = computed(
    () =>
      [
        this.ariaDescribedby(),
        this.field?.describedBy() ?? '',
        this.showCaps() ? this.capsId : '',
        this.level() !== null ? this.strengthId : '',
      ]
        .filter(Boolean)
        .join(' ') || null,
  );

  protected readonly segments = [0, 1, 2, 3];

  constructor() {
    const unregister = this.field?.register(this);
    if (unregister) {
      inject(DestroyRef).onDestroy(unregister);
    }
  }

  /** Focuses the field. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.inputRef().nativeElement.focus(options);
  }

  protected onInput(event: Event): void {
    if (this.disabled() || this.isReadOnly()) {
      return;
    }
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected onKey(event: KeyboardEvent): void {
    if (this.capsLockHint() && typeof event.getModifierState === 'function') {
      this.capsLock.set(event.getModifierState('CapsLock'));
    }
  }

  protected onBlur(): void {
    this.capsLock.set(false);
    this.touch.emit();
  }

  /** Shows or hides the text on the same input, keeping the caret where it was. */
  protected onToggle(): void {
    const el = this.inputRef().nativeElement;
    const focused = el.ownerDocument.activeElement === el;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    this.visible.update((v) => !v);
    // The type binding updates in the next change detection; set it now so
    // the selection can be restored on the same element.
    el.type = this.visible() ? 'text' : 'password';
    if (focused && start !== null && end !== null) {
      el.setSelectionRange(start, end);
    }
  }
}
