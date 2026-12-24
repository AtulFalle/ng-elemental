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
  LOCALE_ID,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { EL_FIELD } from '../field/field.token';
import { ElIcon } from '../icon/icon';
import { elIconMinus, elIconPlus } from '../icon/icons';

export type ElNumberInputSize = 'sm' | 'md' | 'lg';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElNumberInputError {
  readonly kind: string;
  readonly message?: string;
}

/** An optional number input: a number, or null for none. */
const optionalNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const MINUS = /[-\u2212\u2012\u2013\uFE63\uFF0D]/g;

/** The decimal and grouping signs of a locale, e.g. `,` and `.` for `de-DE`. */
export function numberSeparators(locale: string): {
  decimal: string;
  group: string;
} {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  return {
    decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
    group: parts.find((p) => p.type === 'group')?.value ?? ',',
  };
}

/** The digits 0 to 9 as `locale` writes them, e.g. Arabic-Indic digits for `ar-EG`. */
function localeDigits(locale: string): string {
  const format = new Intl.NumberFormat(locale, { useGrouping: false });
  return Array.from({ length: 10 }, (_, i) => format.format(i)).join('');
}

/**
 * Reads a number typed in `locale`: grouping signs, spaces and currency
 * symbols are ignored, the locale's decimal sign is the decimal point.
 * Returns null for empty text and NaN for text that is not a number.
 */
export function parseLocaleNumber(text: string, locale: string): number {
  const { decimal, group } = numberSeparators(locale);
  const digits = localeDigits(locale);
  let clean = text
    .replace(/\p{Cf}/gu, '')
    .replace(MINUS, '-')
    .replace(/[\s\u00A0\u202F]/g, '');
  if (digits !== '0123456789') {
    clean = clean.replace(/./gu, (c) => {
      const i = digits.indexOf(c);
      return i < 0 ? c : String(i);
    });
  }
  if (group.trim()) {
    clean = clean.split(group).join('');
  }
  if (decimal !== '.') {
    clean = clean.split(decimal).join('.');
  }
  // Currency symbols, percent signs and letters around the number.
  clean = clean.replace(/[^\d.\-eE+]/g, '');
  if (clean === '' || clean === '-') {
    return NaN;
  }
  return /^-?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(clean) ? Number(clean) : NaN;
}

/** Number of decimals in `value` as written, e.g. 2 for 0.25. */
function decimals(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const [mantissa, exponent] = value.toString().toLowerCase().split('e');
  const places = (mantissa.split('.')[1] ?? '').length - Number(exponent ?? 0);
  return Math.max(0, places);
}

/** Rounds away floating point noise such as 0.1 + 0.2. */
export function roundTo(value: number, places: number): number {
  const p = Math.min(15, Math.max(0, places));
  return Number(Math.round(Number(`${value}e${p}`)) + `e-${p}`);
}

/**
 * The value after `count` steps from `value` (negative steps go down), kept
 * inside `min` and `max`. Steps start from `min`, so with min 0.5 and step 1
 * the values are 0.5, 1.5, 2.5.
 */
export function stepNumber(
  value: number | null,
  count: number,
  options: {
    step: number;
    min: number | null;
    max: number | null;
    precision: number | null;
  },
): number {
  const step = options.step > 0 ? options.step : 1;
  const base = options.min ?? 0;
  const places =
    options.precision ??
    Math.max(decimals(step), decimals(base), decimals(value ?? 0));
  let next: number;
  if (value === null) {
    next = count > 0 ? base : (options.max ?? base);
  } else {
    // Off the step grid, the first step goes to the nearest grid point in that direction.
    const index = (value - base) / step;
    const onGrid = Math.abs(index - Math.round(index)) < 1e-9;
    const from = onGrid
      ? Math.round(index)
      : count > 0
        ? Math.floor(index)
        : Math.ceil(index);
    next = base + (from + count) * step;
  }
  return clampNumber(roundTo(next, places), options.min, options.max);
}

export function clampNumber(
  value: number,
  min: number | null,
  max: number | null,
): number {
  let v = value;
  if (min !== null && v < min) {
    v = min;
  }
  if (max !== null && v > max) {
    v = max;
  }
  return v;
}

let nextNumberInputId = 0;

/**
 * A text field for numbers: quantities, prices, percentages. Arrow keys and
 * the buttons step, the text is formatted for the locale when it loses
 * focus, and an empty field is `null`.
 */
@Component({
  selector: 'el-number-input',
  imports: [ElIcon],
  templateUrl: './number-input.html',
  styleUrl: './number-input.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-number-input',
    '[class.el-number-input--sm]': 'size() === "sm"',
    '[class.el-number-input--lg]': 'size() === "lg"',
    '[class.el-number-input--disabled]': 'disabled()',
    '[class.el-number-input--error]': 'showError()',
  },
})
export class ElNumberInput {
  /**
   * The number, or null when the field is empty. Two-way with `[(value)]`,
   * and the value Angular forms read and write (a signal forms `FormValueControl`).
   */
  readonly value = model<number | null>(null);
  readonly min = input<number | null, unknown>(null, {
    transform: optionalNumber,
  });
  readonly max = input<number | null, unknown>(null, {
    transform: optionalNumber,
  });
  /** Size of one step for the arrow keys and buttons. Page Up and Page Down step ten. */
  readonly step = input<number, unknown>(1, {
    transform: (v: unknown) => optionalNumber(v) ?? 1,
  });
  /** Decimals kept and shown. Null keeps what is typed. */
  readonly precision = input<number | null, unknown>(null, {
    transform: optionalNumber,
  });
  /** Locale for the decimal sign and the format. Defaults to the app's `LOCALE_ID`. */
  readonly locale = input('');
  /** `Intl.NumberFormat` options for the text shown when the field is not focused, e.g. a currency. */
  readonly formatOptions = input<Intl.NumberFormatOptions>({});
  /** Shows the − and + buttons. */
  readonly buttons = input(true, { transform: booleanAttribute });
  readonly size = input<ElNumberInputSize>('md');
  readonly placeholder = input('');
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
  readonly errors = input<readonly ElNumberInputError[]>([]);
  readonly inputId = input('');
  readonly name = input('');
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');
  readonly decreaseLabel = input('Decrease');
  readonly increaseLabel = input('Increase');

  /** Fires when focus leaves the control, so forms mark it touched. */
  readonly touch = output<void>();

  protected readonly minusIcon = elIconMinus;
  protected readonly plusIcon = elIconPlus;

  private readonly appLocale = inject(LOCALE_ID);
  private readonly field = inject(EL_FIELD, { optional: true });
  private readonly inputRef =
    viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly fallbackId = `el-number-input-${nextNumberInputId++}`;
  /** True while the field has focus: the text is then left as typed. */
  private readonly editing = signal(false);

  protected readonly controlId = computed(
    () => this.inputId() || this.field?.controlId() || this.fallbackId,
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
  protected readonly isReadOnly = computed(
    () => this.readOnly() || this.readonly(),
  );
  readonly showError = computed(
    () =>
      this.error() ||
      (this.invalid() && this.touched()) ||
      (this.field?.showError() ?? false),
  );

  private readonly activeLocale = computed(
    () => this.locale() || this.appLocale,
  );

  private readonly displayFormat = computed(() => {
    const places = this.precision();
    const options: Intl.NumberFormatOptions = { ...this.formatOptions() };
    if (places !== null) {
      options.minimumFractionDigits = places;
      options.maximumFractionDigits = places;
    } else if (options.maximumFractionDigits === undefined) {
      options.maximumFractionDigits = 20;
      options.minimumFractionDigits ??= 0;
    }
    return new Intl.NumberFormat(this.activeLocale(), options);
  });

  /** Plain digits with the locale's decimal sign, for editing. */
  private readonly editFormat = computed(
    () =>
      new Intl.NumberFormat(this.activeLocale(), {
        useGrouping: false,
        maximumFractionDigits: 20,
      }),
  );

  /** The formatted value, read by screen readers instead of the bare number. */
  protected readonly valueText = computed(() => {
    const value = this.value();
    return value === null ? null : this.displayFormat().format(value);
  });

  protected readonly atMin = computed(() => {
    const min = this.min();
    const value = this.value();
    return min !== null && value !== null && value <= min;
  });

  protected readonly atMax = computed(() => {
    const max = this.max();
    const value = this.value();
    return max !== null && value !== null && value >= max;
  });

  private readonly locked = computed(
    () => this.disabled() || this.isReadOnly(),
  );

  constructor() {
    const unregister = this.field?.register(this);
    if (unregister) {
      inject(DestroyRef).onDestroy(unregister);
    }

    // Show the value as text, unless the person is typing it.
    effect(() => {
      const value = this.value();
      const el = this.inputRef().nativeElement;
      if (this.editing()) {
        const typed = parseLocaleNumber(el.value, this.activeLocale());
        const same = value === null ? el.value.trim() === '' : typed === value;
        if (same) {
          return;
        }
        el.value = value === null ? '' : this.editFormat().format(value);
        return;
      }
      const text = value === null ? '' : this.displayFormat().format(value);
      if (el.value !== text) {
        el.value = text;
      }
    });
  }

  /** Focuses the field. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.inputRef().nativeElement.focus(options);
  }

  /** Steps up (`count` > 0) or down, as the arrow keys do. */
  stepBy(count: number): void {
    if (this.locked()) {
      return;
    }
    this.value.set(
      stepNumber(this.value(), count, {
        step: this.step(),
        min: this.min(),
        max: this.max(),
        precision: this.precision(),
      }),
    );
  }

  protected onFocus(): void {
    this.editing.set(true);
    const el = this.inputRef().nativeElement;
    const value = this.value();
    el.value = value === null ? '' : this.editFormat().format(value);
  }

  protected onInput(): void {
    if (this.locked()) {
      return;
    }
    const text = this.inputRef().nativeElement.value;
    if (text.trim() === '') {
      this.value.set(null);
      return;
    }
    const parsed = parseLocaleNumber(text, this.activeLocale());
    // Half-typed text such as "-" keeps the last number until it reads again.
    if (!Number.isNaN(parsed)) {
      this.value.set(parsed);
    }
  }

  protected onBlur(): void {
    this.commit();
    this.editing.set(false);
    // The effect only writes when the value changes; format the text now.
    const el = this.inputRef().nativeElement;
    const value = this.value();
    el.value = value === null ? '' : this.displayFormat().format(value);
    this.touch.emit();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.locked()) {
      return;
    }
    switch (event.key) {
      case 'ArrowUp':
        this.commit();
        this.stepBy(1);
        break;
      case 'ArrowDown':
        this.commit();
        this.stepBy(-1);
        break;
      case 'PageUp':
        this.commit();
        this.stepBy(10);
        break;
      case 'PageDown':
        this.commit();
        this.stepBy(-10);
        break;
      case 'Home':
        if (this.min() === null) {
          return;
        }
        this.value.set(this.min());
        break;
      case 'End':
        if (this.max() === null) {
          return;
        }
        this.value.set(this.max());
        break;
      case 'Enter':
        this.commit();
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  protected onButton(count: number): void {
    this.commit();
    this.stepBy(count);
  }

  /** Clamps and rounds what was typed; text that is not a number goes back to the value. */
  private commit(): void {
    const el = this.inputRef().nativeElement;
    if (el.value.trim() === '') {
      this.value.set(null);
      return;
    }
    const parsed = parseLocaleNumber(el.value, this.activeLocale());
    const base = Number.isNaN(parsed) ? this.value() : parsed;
    if (base === null) {
      this.value.set(null);
      el.value = '';
      return;
    }
    const places = this.precision();
    const next = clampNumber(
      places === null ? base : roundTo(base, places),
      this.min(),
      this.max(),
    );
    this.value.set(next);
    if (this.editing()) {
      el.value = this.editFormat().format(next);
    }
  }
}
