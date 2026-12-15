import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  viewChild,
} from '@angular/core';

export type ElTextareaSize = 'sm' | 'md' | 'lg';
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
    '[class.el-textarea--readonly]': 'readOnly()',
    '[class.el-textarea--error]': 'error()',
    '[class.el-textarea--autosize]': 'autosize()',
  },
})
export class ElTextarea {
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
  readonly error = input(false, { transform: booleanAttribute });
  readonly inputId = input('');
  readonly name = input('');
  readonly autocomplete = input('');
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');

  private readonly textareaRef =
    viewChild<ElementRef<HTMLTextAreaElement>>('textarea');
  private readonly fallbackId = `el-textarea-${nextTextareaId++}`;
  private readonly injector = inject(Injector);

  protected readonly controlId = computed(
    () => this.inputId() || this.fallbackId,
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
      this.showCount() ? this.counterId() : '',
    ]
      .filter(Boolean)
      .join(' ');
    return ids || null;
  });
  protected readonly resizeMode = computed(() =>
    this.autosize() ? 'none' : this.resize(),
  );

  constructor() {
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
    if (this.disabled() || this.readOnly()) {
      return;
    }
    const el = event.target as HTMLTextAreaElement;
    this.value.set(el.value);
    if (this.autosize()) {
      this.fitToContent(el);
    }
  }

  focus(): void {
    this.textareaRef()?.nativeElement.focus();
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
