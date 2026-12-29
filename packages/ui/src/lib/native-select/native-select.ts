import {
  afterRenderEffect,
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
  viewChild,
} from '@angular/core';
import { EL_FIELD } from '../field/field.token';
import { ElIcon, type ElIconSize } from '../icon/icon';
import { elIconChevronDown } from '../icon/icons';

export type ElNativeSelectSize = 'sm' | 'md' | 'lg';

/** One `<option>`. Options with the same `group` sit in one `<optgroup>`, in order. */
export interface ElNativeSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  group?: string;
}

/** A validation error as Angular signal forms pass it to a control. */
export interface ElNativeSelectError {
  readonly kind: string;
  readonly message?: string;
}

interface OptionBlock {
  group: string | null;
  options: ElNativeSelectOption[];
}

let nextNativeSelectId = 0;

/** Puts options in blocks: ungrouped options alone, consecutive options of one group together. */
export function groupNativeOptions(
  options: readonly ElNativeSelectOption[],
): OptionBlock[] {
  const blocks: OptionBlock[] = [];
  for (const option of options) {
    const group = option.group ?? null;
    const last = blocks[blocks.length - 1];
    if (last && group !== null && last.group === group) {
      last.options.push(option);
    } else {
      blocks.push({ group, options: [option] });
    }
  }
  return blocks;
}

@Component({
  selector: 'el-native-select',
  imports: [ElIcon],
  templateUrl: './native-select.html',
  styleUrl: './native-select.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-native-select',
    '[class.el-native-select--sm]': 'size() === "sm"',
    '[class.el-native-select--md]': 'size() === "md"',
    '[class.el-native-select--lg]': 'size() === "lg"',
    '[class.el-native-select--disabled]': 'disabled()',
    '[class.el-native-select--error]': 'showError()',
    '[class.el-native-select--placeholder]': 'showsPlaceholder()',
  },
})
export class ElNativeSelect {
  protected readonly chevronIcon = elIconChevronDown;

  /**
   * The selected option's value. Two-way with `[(value)]`, and the value Angular forms read
   * and write: the component is a signal forms `FormValueControl`. `null` (as `reset()`
   * writes it) selects the placeholder.
   */
  readonly value = model<string>('');
  /** The options. Projected `<option>` and `<optgroup>` elements come after them. */
  readonly options = input<readonly ElNativeSelectOption[]>([]);
  /** A first option with an empty value. It cannot be picked again once a value is chosen when `required`. */
  readonly placeholder = input('');
  readonly size = input<ElNativeSelectSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the user has left the control at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms. */
  readonly errors = input<readonly ElNativeSelectError[]>([]);
  readonly inputId = input('');
  readonly name = input('');
  readonly autocomplete = input('');
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');

  /** Fires when focus leaves the select, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly selectRef =
    viewChild<ElementRef<HTMLSelectElement>>('select');
  private readonly fallbackId = `el-native-select-${nextNativeSelectId++}`;
  /** The `el-field` around the select, if any: it supplies the ids and the error state. */
  private readonly field = inject(EL_FIELD, { optional: true });

  readonly showError = computed(
    () =>
      this.error() ||
      (this.invalid() && this.touched()) ||
      (this.field?.showError() ?? false),
  );

  protected readonly controlId = computed(
    () => this.inputId() || this.field?.controlId() || this.fallbackId,
  );
  protected readonly describedBy = computed(() => {
    const ids = [this.ariaDescribedby(), this.field?.describedBy() ?? '']
      .filter(Boolean)
      .join(' ');
    return ids || null;
  });
  protected readonly errorMessageId = computed(
    () => this.field?.errorMessageId() ?? null,
  );
  protected readonly blocks = computed(() => groupNativeOptions(this.options()));
  protected readonly currentValue = computed(
    () => (this.value() as string | null | undefined) ?? '',
  );
  protected readonly showsPlaceholder = computed(
    () => !!this.placeholder() && this.currentValue() === '',
  );
  protected readonly iconSize = computed((): ElIconSize => this.size());

  constructor() {
    const unregister = this.field?.register(this);
    if (unregister) {
      inject(DestroyRef).onDestroy(unregister);
    }

    // Options render before the value can match one: set the value after each render.
    afterRenderEffect(() => {
      const value = this.currentValue();
      this.options();
      const el = this.selectRef()?.nativeElement;
      if (el && el.value !== value) {
        el.value = value;
      }
    });
  }

  protected onChange(event: Event): void {
    this.value.set((event.target as HTMLSelectElement).value);
  }

  protected onBlur(): void {
    this.touch.emit();
  }

  /** Focuses the native select. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.selectRef()?.nativeElement.focus(options);
  }
}
