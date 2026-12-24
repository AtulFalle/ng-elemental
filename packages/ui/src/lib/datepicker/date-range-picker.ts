import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { transformedValue } from '@angular/forms/signals';
import { ElIcon } from '../icon/icon';
import {
  elIconCalendar,
  elIconChevronLeft,
  elIconChevronRight,
} from '../icon/icons';
import { ElCalendar } from '../calendar/calendar';
import {
  ElDateFields,
  type ElDateFieldsBound,
  type ElDateFieldsInvalid,
} from './date-fields';
import {
  addMonths,
  assignRangeBound,
  clampPairMonth,
  formatDateRange,
  formatDdMmYyyy,
  isSameMonth,
  reduceRangePick,
  startOfMonth,
  YEAR_MAX,
  YEAR_MIN,
  type ElDatePickerError,
  type ElDatePickerSize,
  type ElDateRange,
} from '../calendar/date';

let nextDateRangePickerId = 0;

const EMPTY_RANGE: ElDateRange = { start: null, end: null };

function boundDate(
  value: Date | ElDateRange | null | undefined,
  end: 'start' | 'end',
): Date | null {
  if (value instanceof Date) {
    return value;
  }
  return value?.[end] ?? null;
}

/** What the picker shows: the range, or typed text that is not a date for either end. */
interface ElDateRangeDraft {
  readonly value: ElDateRange;
  readonly startText: string | null;
  readonly endText: string | null;
}

export type { ElDateRange } from '../calendar/date';

@Component({
  selector: 'el-date-range-picker',
  imports: [ElIcon, ElCalendar, ElDateFields],
  templateUrl: './date-range-picker.html',
  styleUrl: './date-range-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-date-range-picker',
    '[class.el-date-range-picker--sm]': 'size() === "sm"',
    '[class.el-date-range-picker--md]': 'size() === "md"',
    '[class.el-date-range-picker--lg]': 'size() === "lg"',
    '[class.el-date-range-picker--open]': 'open()',
    '[class.el-date-range-picker--disabled]': 'disabled()',
    '[class.el-date-range-picker--readonly]': 'readonly()',
    '[class.el-date-range-picker--error]': 'showError()',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown)': 'onDocumentKeydown($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElDateRangePicker {
  protected readonly calendarIcon = elIconCalendar;
  protected readonly chevronLeftIcon = elIconChevronLeft;
  protected readonly chevronRightIcon = elIconChevronRight;

  private readonly elementRef = inject(ElementRef<HTMLElement>);

  /**
   * The range as `{ start, end }`; either end can be `null`. Two-way with `[(value)]`, and
   * the value Angular forms read and write: the picker is a signal forms
   * `FormValueControl`, so `[formField]`, `formControlName`, `[formControl]` and `ngModel`
   * bind to it without a `ControlValueAccessor`. `null` (as `reset()` writes it) is read as
   * an empty range. Both ends are local midnight.
   */
  readonly value = model<ElDateRange>({ start: null, end: null });
  /**
   * First day that can be picked. Also takes a range, as signal forms type it, and then
   * reads its start.
   */
  readonly min = input<Date | null, Date | ElDateRange | null | undefined>(null, {
    transform: (value) => boundDate(value, 'start'),
  });
  /** Last day that can be picked. A range given here is read by its end. */
  readonly max = input<Date | null, Date | ElDateRange | null | undefined>(null, {
    transform: (value) => boundDate(value, 'end'),
  });
  readonly locale = input<string>();
  readonly size = input<ElDatePickerSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the panel was closed, or focus left the picker, at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElDatePickerError[]>([]);
  /** Set by Angular forms. Say "required" in the label too: a button has no required state. */
  readonly required = input(false, { transform: booleanAttribute });
  /** The trigger can be focused and read, but the panel does not open. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly placeholder = input('Select date range');
  readonly ariaLabel = input<string>();

  /**
   * Fires when the panel closes, or when focus leaves the closed picker, so forms mark it
   * touched. Opening the panel does not count.
   */
  readonly touch = output<void>();

  private readonly triggerRef =
    viewChild<ElementRef<HTMLButtonElement>>('trigger');

  /**
   * The range shown, or text typed into the From or To fields that is not a date. Such text
   * is a `parse` error for the form and leaves `value` as it was.
   */
  protected readonly draft = transformedValue<ElDateRange, ElDateRangeDraft>(
    this.value,
    {
      parse: (draft) => {
        const text = draft.startText ?? draft.endText;
        if (text === null) {
          return { value: draft.value };
        }
        const end = draft.startText === null ? 'end' : 'start';
        return {
          error: {
            kind: 'parse',
            message: `The ${end} date ${text} is not a date. Use DD-MM-YYYY.`,
          },
        };
      },
      format: (value) => ({
        value: value ?? EMPTY_RANGE,
        startText: null,
        endText: null,
      }),
    },
  );

  /** The range, with `null` from a form reset read as empty. */
  protected readonly range = computed(() => this.draft().value ?? EMPTY_RANGE);
  protected readonly startText = computed(() => this.draft().startText);
  protected readonly endText = computed(() => this.draft().endText);

  /** `error`, text that is not a date, or an invalid value the user has already left. */
  readonly showError = computed(
    () =>
      this.error() ||
      this.startText() !== null ||
      this.endText() !== null ||
      (this.invalid() && this.touched()),
  );
  protected readonly panelId =
    `el-date-range-picker-panel-${nextDateRangePickerId++}`;

  protected readonly open = signal(false);
  protected readonly leftMonth = signal(startOfMonth(new Date()));
  protected readonly hovered = signal<Date | null>(null);

  protected readonly rightMonth = computed(() => addMonths(this.leftMonth(), 1));

  protected readonly canGoPrev = computed(() => {
    const left = this.leftMonth();
    return left.getFullYear() > YEAR_MIN || left.getMonth() > 0;
  });

  protected readonly canGoNext = computed(() => {
    const left = this.leftMonth();
    return left.getFullYear() < YEAR_MAX || left.getMonth() < 10;
  });

  protected readonly isPlaceholder = computed(() => {
    const value = this.range();
    return (
      !value.start &&
      !value.end &&
      this.startText() === null &&
      this.endText() === null
    );
  });

  protected readonly triggerLabel = computed(() => {
    const startText = this.startText();
    const endText = this.endText();
    if (startText !== null || endText !== null) {
      const value = this.range();
      const start = startText ?? (value.start ? formatDdMmYyyy(value.start) : '');
      const end = endText ?? (value.end ? formatDdMmYyyy(value.end) : '');
      return `${start} – ${end}`;
    }

    const value = this.range();
    const label = formatDateRange(value.start, value.end);
    return label || this.placeholder();
  });

  protected toggleOpen(event: Event): void {
    event.stopPropagation();
    if (this.disabled() || this.readonly()) {
      return;
    }

    if (this.open()) {
      this.closePanel();
      return;
    }

    this.openPanel();
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) {
      return;
    }

    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault();
      this.openPanel();
    }
  }

  protected shiftMonth(delta: number): void {
    this.leftMonth.set(clampPairMonth(addMonths(this.leftMonth(), delta)));
  }

  protected onLeftMonth(month: Date): void {
    this.leftMonth.set(clampPairMonth(month));
  }

  protected onRightMonth(month: Date): void {
    this.leftMonth.set(clampPairMonth(addMonths(month, -1)));
  }

  protected onDaySelected(date: Date): void {
    const next = reduceRangePick(this.range(), date);
    this.setRange(next);
    if (next.start && !next.end && !this.monthIsVisible(next.start)) {
      this.leftMonth.set(clampPairMonth(next.start));
    }

    if (next.start && next.end) {
      this.closePanel(true);
    }
  }

  protected onStartCommit(date: Date): void {
    this.setRange(assignRangeBound(this.range(), 'start', date), 'start');
  }

  protected onEndCommit(date: Date): void {
    const next = assignRangeBound(this.range(), 'end', date);
    this.setRange(next, 'end');
    if (next.start && next.end && this.startText() === null) {
      this.closePanel(true);
    }
  }

  protected onEntryInvalid(entry: ElDateFieldsInvalid): void {
    const draft = this.draft();
    this.draft.set({
      value: this.range(),
      startText: entry.bound === 'start' ? entry.text : draft.startText,
      endText: entry.bound === 'end' ? entry.text : draft.endText,
    });
  }

  protected onEntryCleared(bound: ElDateFieldsBound): void {
    const value = this.range();
    const key = bound === 'end' ? 'end' : 'start';
    const text = key === 'start' ? this.startText() : this.endText();
    if (value[key] === null && text === null) {
      return;
    }
    this.setRange({ ...value, [key]: null }, key);
  }

  protected onFocusOut(event: FocusEvent): void {
    const host = this.elementRef.nativeElement;
    const next = event.relatedTarget as Node | null;
    if (next) {
      if (!host.contains(next)) {
        this.onFocusLeft();
      }
      return;
    }

    // No new target: focus went outside the page, or the focused part of the panel was
    // removed (a calendar giving way to the clock). Only the first one leaves the picker.
    const target = event.target as Node;
    setTimeout(() => {
      const active = document.activeElement;
      if ((active && host.contains(active)) || !target.isConnected) {
        return;
      }
      this.onFocusLeft();
    });
  }

  private onFocusLeft(): void {
    if (this.open()) {
      this.closePanel();
      return;
    }
    this.touch.emit();
  }

  /** Focuses the trigger. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.triggerRef()?.nativeElement.focus(options);
  }

  onDocumentClick(event: Event): void {
    if (!this.open()) {
      return;
    }

    const target = event.target as Node | null;
    if (target && this.elementRef.nativeElement.contains(target)) {
      return;
    }

    this.closePanel();
  }

  onDocumentKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.open()) {
      event.preventDefault();
      this.closePanel(true);
    }
  }

  private openPanel(): void {
    const start = this.range().start;
    this.leftMonth.set(clampPairMonth(start ?? new Date()));
    this.hovered.set(null);
    this.open.set(true);
  }

  /**
   * Sets the range. A committed end clears its own kept text; a pick in the calendar
   * (no `bound`) clears both.
   */
  private setRange(range: ElDateRange, bound?: 'start' | 'end'): void {
    const draft = this.draft();
    this.draft.set({
      value: range,
      startText: bound === 'end' ? draft.startText : null,
      endText: bound === 'start' ? draft.endText : null,
    });
  }

  private closePanel(refocus = false): void {
    if (!this.open()) {
      return;
    }

    // Also when focus was lost to the page because the focused part of the panel went away.
    const active = document.activeElement;
    const focusInside =
      active === document.body || this.elementRef.nativeElement.contains(active);
    this.open.set(false);
    this.hovered.set(null);
    this.touch.emit();
    if (refocus && focusInside) {
      this.focus();
    }
  }

  private monthIsVisible(date: Date): boolean {
    const left = this.leftMonth();
    return isSameMonth(date, left) || isSameMonth(date, addMonths(left, 1));
  }
}
