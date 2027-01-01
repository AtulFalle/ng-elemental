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
  LOCALE_ID,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { transformedValue } from '@angular/forms/signals';
import { EL_FIELD, type ElFieldControl } from '../field/field.token';
import { ElIcon } from '../icon/icon';
import { elIconClock } from '../icon/icons';
import { ElTimeList } from './time-list';
import {
  buildTimeOptions,
  formatTimeText,
  isTimeInRange,
  localeHourCycle,
  parseTimeValue,
  readTypedTime,
  segmentAt,
  segmentRange,
  stepSegment,
  toTimeValue,
  type ElTimeHourCycle,
  type ElTimeSegment,
} from './time';

export {
  buildTimeOptions,
  formatTimeText,
  localeHourCycle,
  parseTimeValue,
  readTypedTime,
  toTimeValue,
  type ElTimeHourCycle,
  type ElTimeOption,
  type ElTimeSegment,
} from './time';
export { ElTimeList } from './time-list';

export type ElTimePickerSize = 'sm' | 'md' | 'lg';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElTimePickerError {
  readonly kind: string;
  readonly message?: string;
}

let nextTimePickerId = 0;

/**
 * A time on its own: a text field that reads `14:30`, `2:30 pm` or `1430`, arrow keys that
 * change the hour, minute or period under the caret, and a list of times in steps.
 * The value is `HH:mm` (or `HH:mm:ss`), the format of `<input type="time">`, or `null`.
 */
@Component({
  selector: 'el-time-picker',
  imports: [ElIcon, ElTimeList],
  templateUrl: './time-picker.html',
  styleUrl: './time-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-time-picker',
    '[class.el-time-picker--sm]': 'size() === "sm"',
    '[class.el-time-picker--lg]': 'size() === "lg"',
    '[class.el-time-picker--open]': 'open()',
    '[class.el-time-picker--disabled]': 'disabled()',
    '[class.el-time-picker--error]': 'showError()',
    '(document:click)': 'onDocumentClick($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElTimePicker {
  /**
   * The time as `HH:mm` (24-hour, `HH:mm:ss` with `seconds`), or `null`. Two-way with
   * `[(value)]`, and the value Angular forms read and write: a signal forms
   * `FormValueControl`, so `[formField]`, `formControlName`, `[formControl]` and `ngModel`
   * bind to it. Text that is not a time, or a time outside `min` and `max`, leaves the
   * value as it was and shows an error.
   */
  readonly value = model<string | null>(null);
  /** 12 shows `02:30 PM`, 24 shows `14:30`. Unset follows `locale`. */
  readonly hourCycle = input<ElTimeHourCycle | undefined, unknown>(undefined, {
    transform: (v: unknown) =>
      v === 12 || v === '12' ? 12 : v === 24 || v === '24' ? 24 : undefined,
  });
  /** Minutes between the times in the list. */
  readonly step = input(30, { transform: numberAttribute });
  /**
   * Earliest time, as `HH:mm`. Earlier times in the list are disabled. Signal forms keep
   * `min` and `max` for their own limits, which exist only for numbers and dates, so a
   * `[formField]` picker has no range.
   */
  readonly min = input<string | null | undefined>(null);
  /** Latest time, as `HH:mm`. */
  readonly max = input<string | null | undefined>(null);
  /** Shows and keeps seconds: `14:30:15`. */
  readonly seconds = input(false, { transform: booleanAttribute });
  /** Locale for the default hour cycle. Defaults to the app's `LOCALE_ID`. */
  readonly locale = input('');
  readonly size = input<ElTimePickerSize>('md');
  /** Shown while the field is empty. Defaults to the format, such as `HH:mm`. */
  readonly placeholder = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The text can be read and selected but not changed, and the list does not open. */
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
  readonly errors = input<readonly ElTimePickerError[]>([]);
  readonly inputId = input('');
  readonly name = input('');
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input('');
  readonly ariaDescribedby = input('');
  /** Name of the button that opens the list. */
  readonly listButtonLabel = input('Show times');

  /** Fires when focus leaves the picker, so forms mark it touched. */
  readonly touch = output<void>();

  protected readonly clockIcon = elIconClock;

  private readonly appLocale = inject(LOCALE_ID);
  private readonly field = inject(EL_FIELD, { optional: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly inputRef =
    viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly list = viewChild(ElTimeList);

  private readonly baseId = `el-time-picker-${nextTimePickerId++}`;
  protected readonly listId = `${this.baseId}-list`;
  protected readonly messageId = `${this.baseId}-message`;

  protected readonly open = signal(false);
  protected readonly activeIndex = signal(-1);
  /** True while the field has focus: the text is then left as typed. */
  private readonly editing = signal(false);

  readonly cycle = computed<ElTimeHourCycle>(
    () => this.hourCycle() ?? localeHourCycle(this.locale() || this.appLocale),
  );
  private readonly minSeconds = computed(() => parseTimeValue(this.min()));
  private readonly maxSeconds = computed(() => parseTimeValue(this.max()));
  protected readonly selectedSeconds = computed(() => parseTimeValue(this.value()));

  protected readonly options = computed(() =>
    buildTimeOptions({
      stepMinutes: this.step(),
      min: this.minSeconds(),
      max: this.maxSeconds(),
      hourCycle: this.cycle(),
      withSeconds: this.seconds(),
    }),
  );

  protected readonly format = computed(() => {
    const base = this.cycle() === 24 ? 'HH:mm' : 'hh:mm';
    const withSeconds = this.seconds() ? `${base}:ss` : base;
    return this.cycle() === 24 ? withSeconds : `${withSeconds} AM`;
  });

  protected readonly shownPlaceholder = computed(
    () => this.placeholder() || this.format(),
  );

  /** "Choose a time between 08:00 and 18:00", or with one bound only. */
  readonly rangeMessage = computed(() => {
    const min = this.minSeconds();
    const max = this.maxSeconds();
    const show = (s: number) => formatTimeText(s, this.cycle(), this.seconds());
    if (min !== null && max !== null) {
      return `Choose a time between ${show(min)} and ${show(max)}.`;
    }
    if (min !== null) {
      return `Choose ${show(min)} or later.`;
    }
    if (max !== null) {
      return `Choose ${show(max)} or earlier.`;
    }
    return '';
  });

  /**
   * The text in the field. Setting it reads the text: a time inside the range becomes the
   * value; anything else is a parse error for the form and leaves the value as it was.
   */
  private readonly text = transformedValue<string | null, string>(this.value, {
    parse: (text) => {
      const seconds = readTypedTime(text);
      if (seconds === 'empty') {
        return { value: null };
      }
      if (seconds === null) {
        return {
          error: {
            kind: 'parse',
            message: `${text.trim()} is not a time. Use ${this.format()}.`,
          },
        };
      }
      if (!isTimeInRange(seconds, this.minSeconds(), this.maxSeconds())) {
        return { error: { kind: 'timeRange', message: this.rangeMessage() } };
      }
      return { value: toTimeValue(seconds, this.seconds()) };
    },
    format: (value) => this.display(value),
  });

  /**
   * The message for text that is not a time or a time out of range, typed or set, while
   * it shows. Inside `el-field` the field shows it; on its own the picker does.
   */
  readonly ownMessage = computed(() => {
    const parse = this.text.parseErrors()[0];
    if (parse) {
      return parse.message ?? 'This value is not a time.';
    }
    const selected = this.selectedSeconds();
    if (
      selected !== null &&
      !isTimeInRange(selected, this.minSeconds(), this.maxSeconds())
    ) {
      return this.rangeMessage();
    }
    return '';
  });

  readonly showError = computed(
    () =>
      this.error() ||
      !!this.ownMessage() ||
      (this.invalid() && this.touched()) ||
      (this.field?.showError() ?? false),
  );

  protected readonly controlId = computed(
    () => this.inputId() || this.field?.controlId() || `${this.baseId}-input`,
  );
  protected readonly showOwnMessage = computed(
    () => !this.field && !!this.ownMessage(),
  );
  protected readonly describedBy = computed(
    () =>
      [
        this.ariaDescribedby(),
        this.field?.describedBy() ?? '',
        this.showOwnMessage() ? this.messageId : '',
      ]
        .filter(Boolean)
        .join(' ') || null,
  );
  protected readonly errorMessageId = computed(() =>
    this.showOwnMessage() ? this.messageId : (this.field?.errorMessageId() ?? null),
  );
  protected readonly activeDescendant = computed(() =>
    this.open() ? (this.list()?.activeId() ?? null) : null,
  );

  private readonly locked = computed(() => this.disabled() || this.readonly());

  constructor() {
    if (this.field) {
      // The field reads the picker's own message too, so a typed "25:00" shows there.
      const control: ElFieldControl = {
        invalid: computed(() => this.invalid() || !!this.ownMessage()),
        touched: computed(() => this.touched() || !!this.ownMessage()),
        errors: computed(() => {
          const own = this.ownMessage();
          const errors = this.errors();
          return own
            ? [{ kind: 'parse', message: own }, ...errors.filter((e) => e.message !== own)]
            : errors;
        }),
        required: this.required,
        inputId: this.inputId,
      };
      inject(DestroyRef).onDestroy(this.field.register(control));
    }

    // Show the value as text, unless the person is typing.
    effect(() => {
      const text = this.text();
      if (this.editing()) {
        return;
      }
      const el = this.inputRef().nativeElement;
      if (el.value !== text) {
        el.value = text;
      }
    });
  }

  /** Focuses the field. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.inputRef().nativeElement.focus(options);
  }

  /** Opens the list of times, with the picked time (or the nearest one) in view. */
  openList(): void {
    if (this.locked() || this.open()) {
      return;
    }
    this.open.set(true);
    afterNextRender(
      () => {
        const list = this.list();
        if (!list) {
          return;
        }
        list.active.set(list.nearestIndex(this.typedSeconds() ?? this.selectedSeconds()));
        list.scrollActiveIntoView(true);
      },
      { injector: this.injector },
    );
  }

  closeList(): void {
    this.open.set(false);
    this.activeIndex.set(-1);
  }

  protected toggleList(): void {
    if (this.open()) {
      this.closeList();
    } else {
      this.openList();
    }
    this.focus();
  }

  protected onFocus(): void {
    this.editing.set(true);
  }

  protected onInput(): void {
    const list = this.list();
    if (!this.open() || !list) {
      return;
    }
    const seconds = this.typedSeconds();
    if (seconds !== null) {
      list.active.set(list.nearestIndex(seconds));
      list.scrollActiveIntoView(true);
    }
  }

  protected onBlur(): void {
    this.commit();
    this.editing.set(false);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }
    const list = this.list();
    if (event.altKey && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      if (event.key === 'ArrowDown') {
        this.openList();
      } else {
        this.closeList();
      }
      event.preventDefault();
      return;
    }

    if (this.open() && list) {
      switch (event.key) {
        case 'ArrowDown':
          list.move(1);
          break;
        case 'ArrowUp':
          list.move(-1);
          break;
        case 'PageDown':
          list.move(5);
          break;
        case 'PageUp':
          list.move(-5);
          break;
        case 'Enter':
          if (!list.pickActive()) {
            this.commit();
            this.closeList();
          }
          break;
        case 'Escape':
          this.closeList();
          break;
        case 'Tab':
          this.closeList();
          return;
        default:
          return;
      }
      event.preventDefault();
      return;
    }

    if (this.readonly()) {
      return;
    }
    switch (event.key) {
      case 'ArrowUp':
        this.stepAtCaret(1);
        break;
      case 'ArrowDown':
        this.stepAtCaret(-1);
        break;
      case 'Enter':
        // Reads what was typed; the form still gets the Enter.
        this.commit();
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  protected onPicked(seconds: number): void {
    this.setSeconds(seconds);
    this.closeList();
    this.focus();
  }

  onDocumentClick(event: Event): void {
    if (!this.open()) {
      return;
    }
    const target = event.target as Node | null;
    if (target && this.host.nativeElement.contains(target)) {
      return;
    }
    this.closeList();
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.host.nativeElement.contains(next)) {
      return;
    }
    this.closeList();
    this.touch.emit();
  }

  /** The time in the field as typed, or null when it is empty or not a time. */
  private typedSeconds(): number | null {
    const typed = readTypedTime(this.inputRef().nativeElement.value);
    return typeof typed === 'number' ? typed : null;
  }

  /** Steps the segment under the caret, and selects it again. */
  private stepAtCaret(delta: number): void {
    const el = this.inputRef().nativeElement;
    let segment: ElTimeSegment = segmentAt(el.value, el.selectionStart ?? 0);
    if (segment === 'seconds' && !this.seconds()) {
      segment = 'minutes';
    }
    if (segment === 'period' && this.cycle() === 24) {
      segment = 'hours';
    }
    const typed = readTypedTime(el.value);
    let next: number;
    if (typeof typed === 'number') {
      next = stepSegment(typed, segment, delta);
    } else {
      // An empty field starts at the value, the earliest time allowed, or midnight.
      next = this.selectedSeconds() ?? this.minSeconds() ?? 0;
    }
    this.setSeconds(next);
    const [start, end] = segmentRange(el.value, segment);
    el.setSelectionRange(start, end);
  }

  private setSeconds(seconds: number): void {
    const text = formatTimeText(seconds, this.cycle(), this.seconds());
    this.inputRef().nativeElement.value = text;
    this.text.set(text);
  }

  /** Reads the typed text into the value, and shows it formatted when it is a time. */
  private commit(): void {
    if (this.locked()) {
      return;
    }
    const el = this.inputRef().nativeElement;
    const typed = el.value;
    const seconds = readTypedTime(typed);
    if (typeof seconds === 'number' && isTimeInRange(seconds, this.minSeconds(), this.maxSeconds())) {
      this.setSeconds(seconds);
      return;
    }
    this.text.set(typed);
  }

  private display(value: string | null): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }
    const seconds = parseTimeValue(value);
    return seconds === null
      ? value
      : formatTimeText(seconds, this.cycle(), this.seconds());
  }
}
