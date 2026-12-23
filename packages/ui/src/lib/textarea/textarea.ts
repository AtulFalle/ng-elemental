import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  output,
  viewChild,
} from '@angular/core';
import { EL_FIELD } from '../field/field.token';

export type ElTextareaSize = 'sm' | 'md' | 'lg';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElTextareaError {
  readonly kind: string;
  readonly message?: string;
}
export type ElTextareaResize = 'none' | 'vertical' | 'horizontal' | 'both';

let nextTextareaId = 0;

/** Clamps a measured content height to the min/max row bounds. */
export function clampTextareaHeight(
  contentHeight: number,
  lineHeight: number,
  chrome: number,
  minRows: number,
  maxRows: number,
): number {
  const min = Math.max(1, minRows) * lineHeight + chrome;
  const max =
    maxRows > 0 ? Math.max(minRows, maxRows) * lineHeight + chrome : Infinity;
  return Math.min(Math.max(contentHeight, min), max);
}

@Component({
  selector: 'el-textarea',
  templateUrl: './textarea.html',
  styleUrl: './textarea.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-textarea',
    '[class.el-textarea--sm]': 'size() === "sm"',
    '[class.el-textarea--md]': 'size() === "md"',
    '[class.el-textarea--lg]': 'size() === "lg"',
    '[class.el-textarea--disabled]': 'disabled()',
    '[class.el-textarea--readonly]': 'isReadOnly()',
    '[class.el-textarea--error]': 'showError()',
    '[class.el-textarea--autosize]': 'autosize()',
  },
})
export class ElTextarea {
  /**
   * The text. Two-way with `[(value)]`, and the value Angular forms read and write: the
   * component is a signal forms `FormValueControl`, so `[formField]`, `formControlName`,
   * `[formControl]` and `ngModel` bind to it without a `ControlValueAccessor`.
   */
  readonly value = model('');
  readonly size = input<ElTextareaSize>('md');
  readonly placeholder = input('');
  /** Visible rows. With `autosize`, this is the minimum height. */
  readonly rows = input(3, { transform: numberAttribute });
  /** Grow with content between `rows` and `maxRows`. */
  readonly autosize = input(false, { transform: booleanAttribute });
  /** Upper bound for `autosize`. 0 means unlimited. */
  readonly maxRows = input(0, { transform: numberAttribute });
  /** Native maxlength. 0 means no limit. */
  readonly maxLength = input(0, { transform: numberAttribute });
  /** Show a character counter under the field. */
  readonly showCount = input(false, { transform: booleanAttribute });
  /** Manual resize handle. Ignored (set to none) when `autosize` is on. */
  readonly resize = input<ElTextareaResize>('vertical');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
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
  readonly errors = input<readonly ElTextareaError[]>([]);
  /** Same as `readOnly`; the name Angular signal forms bind. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly inputId = input('');
  readonly name = input('');
  readonly autocomplete = input('');
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');

  /** Fires when focus leaves the control, so forms mark it touched. */
  readonly touch = output<void>();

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

  private readonly textareaRef =
    viewChild<ElementRef<HTMLTextAreaElement>>('textarea');
  private readonly fallbackId = `el-textarea-${nextTextareaId++}`;
  /** The `el-field` around the textarea, if any: it supplies the ids and the error state. */
  private readonly field = inject(EL_FIELD, { optional: true });
  private readonly injector = inject(Injector);

  protected readonly controlId = computed(
    () => this.inputId() || this.field?.controlId() || this.fallbackId,
  );
  protected readonly counterId = computed(() => `${this.controlId()}-count`);
  protected readonly length = computed(() => this.value().length);
  protected readonly atLimit = computed(
    () => this.maxLength() > 0 && this.length() >= this.maxLength(),
  );
  protected readonly counterText = computed(() =>
    this.maxLength() > 0
      ? `${this.length()} / ${this.maxLength()}`
      : `${this.length()}`,
  );
  protected readonly describedBy = computed(() => {
    const ids = [
      this.ariaDescribedby(),
      this.field?.describedBy() ?? '',
      this.showCount() ? this.counterId() : '',
    ]
      .filter(Boolean)
      .join(' ');
    return ids || null;
  });
  protected readonly errorMessageId = computed(
    () => this.field?.errorMessageId() ?? null,
  );
  protected readonly resizeMode = computed(() =>
    this.autosize() ? 'none' : this.resize(),
  );

  constructor() {
    const unregister = this.field?.register(this);
    if (unregister) {
      inject(DestroyRef).onDestroy(unregister);
    }

    effect(() => {
      const value = this.value();
      const el = this.textareaRef()?.nativeElement;
      if (el && el.value !== value) {
        el.value = value;
      }
      if (el && this.autosize()) {
        if (el.isConnected) {
          this.fitToContent(el);
        } else {
          // Not in the document yet, so computed styles and scrollHeight are
          // empty. Measure once it is attached.
          afterNextRender(() => this.fitToContent(el), {
            injector: this.injector,
          });
        }
      } else if (el) {
        el.style.height = '';
      }
    });
  }

  protected onInput(event: Event): void {
    if (this.disabled() || this.isReadOnly()) {
      return;
    }
    const el = event.target as HTMLTextAreaElement;
    this.value.set(el.value);
    if (this.autosize()) {
      this.fitToContent(el);
    }
  }

  protected onBlur(): void {
    this.touch.emit();
  }

  /** Focuses the native textarea. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.textareaRef()?.nativeElement.focus(options);
  }

  private fitToContent(el: HTMLTextAreaElement): void {
    const style = getComputedStyle(el);
    const fontSize = parseFloat(style.fontSize) || 14;
    const lineHeight = parseFloat(style.lineHeight) || fontSize * 1.5;
    const chrome =
      (parseFloat(style.paddingTop) || 0) +
      (parseFloat(style.paddingBottom) || 0) +
      (parseFloat(style.borderTopWidth) || 0) +
      (parseFloat(style.borderBottomWidth) || 0);

    el.style.height = 'auto';
    const borders =
      (parseFloat(style.borderTopWidth) || 0) +
      (parseFloat(style.borderBottomWidth) || 0);
    const height = clampTextareaHeight(
      el.scrollHeight + borders,
      lineHeight,
      chrome,
      this.rows(),
      this.maxRows(),
    );
    el.style.height = `${height}px`;
    el.style.overflowY = el.scrollHeight + borders > height ? 'auto' : 'hidden';
  }
}
