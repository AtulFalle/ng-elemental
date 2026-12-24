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
import { elIconCalendar, elIconClock } from '../icon/icons';
import {
  ElSegmentedButton,
  ElSegmentedButtonItem,
} from '../segmented-button/segmented-button';
import { ElCalendar } from '../calendar/calendar';
import { ElClock } from './clock';
import { ElDateFields, type ElDateFieldsInvalid } from './date-fields';
import {
  combineDateAndTime,
  formatDateTime,
  formatDdMmYyyy,
  formatTime,
  startOfDay,
  startOfMonth,
  type ElDatePickerError,
  type ElDatePickerMode,
  type ElDatePickerSize,
  type ElHourCycle,
} from '../calendar/date';

let nextDatePickerId = 0;

/** What the picker shows: a date (or none), or typed text that is not a date. */
interface ElDateDraft {
  readonly value: Date | null;
  readonly text: string | null;
}

export type {
  ElCalendarMode,
  ElDatePickerError,
  ElDatePickerMode,
  ElDatePickerSize,
  ElHourCycle,
} from '../calendar/date';
export { ElCalendar } from '../calendar/calendar';
export { ElClock } from './clock';
export {
  ElDateFields,
  type ElDateFieldsBound,
  type ElDateFieldsInvalid,
} from './date-fields';
export {
  formatDateRange,
  formatDateTime,
  formatDdMmYyyy,
  formatTime,
} from '../calendar/date';

@Component({
  selector: 'el-date-picker',
  imports: [
    ElIcon,
    ElCalendar,
    ElClock,
    ElDateFields,
    ElSegmentedButton,
    ElSegmentedButtonItem,
  ],
  templateUrl: './date-picker.html',
  styleUrl: './date-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-date-picker',
    '[class.el-date-picker--sm]': 'size() === "sm"',
    '[class.el-date-picker--md]': 'size() === "md"',
    '[class.el-date-picker--lg]': 'size() === "lg"',
    '[class.el-date-picker--open]': 'open()',
    '[class.el-date-picker--disabled]': 'disabled()',
    '[class.el-date-picker--readonly]': 'readonly()',
    '[class.el-date-picker--error]': 'showError()',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown)': 'onDocumentKeydown($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElDatePicker {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly clock = viewChild(ElClock);

  /**
   * The picked date, or `null`. Two-way with `[(value)]`, and the value Angular forms read
   * and write: the picker is a signal forms `FormValueControl`, so `[formField]`,
   * `formControlName`, `[formControl]` and `ngModel` bind to it without a
   * `ControlValueAccessor`. Dates are local midnight (local time in `datetime` and `time`
   * mode); the picker reads the local day, month and year, never UTC.
   */
  readonly value = model<Date | null>(null);
  readonly mode = input<ElDatePickerMode>('date');
  readonly hourCycle = input<ElHourCycle>('h12');
  readonly minuteStep = input(5);
  /** Earliest day that can be picked. Signal forms set it from `minDate()`. */
  readonly min = input<Date | null | undefined>(null);
  /** Latest day that can be picked. Signal forms set it from `maxDate()`. */
  readonly max = input<Date | null | undefined>(null);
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
  readonly placeholder = input('Select date');
  readonly ariaLabel = input<string>();

  /**
   * Fires when the panel closes, or when focus leaves the closed picker, so forms mark it
   * touched. Opening the panel does not count.
   */
  readonly touch = output<void>();

  private readonly triggerRef =
    viewChild<ElementRef<HTMLButtonElement>>('trigger');

  /**
   * The date shown, or text typed into the day, month and year fields that is not a date.
   * Such text is a `parse` error for the form and leaves `value` as it was; it does not
   * become `null`.
   */
  protected readonly draft = transformedValue<Date | null, ElDateDraft>(
    this.value,
    {
      parse: (draft) =>
        draft.text === null
          ? { value: draft.value }
          : {
              error: {
                kind: 'parse',
                message: `${draft.text} is not a date. Use DD-MM-YYYY.`,
              },
            },
      format: (value) => ({ value: value ?? null, text: null }),
    },
  );

  /** Typed text that is not a date, while it is shown. */
  protected readonly draftText = computed(() => this.draft().text);

  /** `error`, text that is not a date, or an invalid value the user has already left. */
  readonly showError = computed(
    () =>
      this.error() ||
      this.draftText() !== null ||
      (this.invalid() && this.touched()),
  );

  protected readonly panelId = `el-date-picker-panel-${nextDatePickerId++}`;

  protected readonly open = signal(false);
  protected readonly section = signal('date');
  protected readonly viewMonth = signal(startOfMonth(new Date()));

  protected readonly triggerIcon = computed(() =>
    this.mode() === 'time' ? elIconClock : elIconCalendar,
  );

  protected readonly isPlaceholder = computed(
    () => this.value() == null && this.draftText() === null,
  );

  protected readonly triggerLabel = computed(() => {
    const text = this.draftText();
    if (text !== null) {
      return text;
    }

    const value = this.value();
    if (!value) {
      return this.placeholder();
    }

    const mode = this.mode();
    if (mode === 'time') {
      return formatTime(value, this.hourCycle());
    }

    if (mode === 'datetime') {
      return formatDateTime(value, this.hourCycle());
    }

    return formatDdMmYyyy(value);
  });

  protected readonly showCalendar = computed(() => {
    const mode = this.mode();
    return mode === 'date' || (mode === 'datetime' && this.section() === 'date');
  });

  protected readonly showClock = computed(() => {
    const mode = this.mode();
    return mode === 'time' || (mode === 'datetime' && this.section() === 'time');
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

  protected onDateSelected(date: Date): void {
    const mode = this.mode();
    const current = this.value();
    this.viewMonth.set(startOfMonth(date));

    if (mode === 'date') {
      this.setDate(startOfDay(date));
      this.closePanel(false, true);
      return;
    }

    this.setDate(combineDateAndTime(date, current ?? date));
    this.section.set('time');
  }

  protected onTimeSelected(date: Date): void {
    const current = this.value();
    this.setDate(current ? combineDateAndTime(current, date) : date);
    this.closePanel(false, true);
  }

  protected onEntryInvalid(entry: ElDateFieldsInvalid): void {
    this.draft.set({ value: this.value() ?? null, text: entry.text });
  }

  protected onEntryCleared(): void {
    if (this.value() == null && this.draftText() === null) {
      return;
    }
    this.setDate(null);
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
      this.closePanel(true, true);
    }
  }

  private openPanel(): void {
    this.section.set(this.mode() === 'time' ? 'time' : 'date');
    this.viewMonth.set(startOfMonth(this.value() ?? new Date()));
    this.open.set(true);
  }

  private setDate(date: Date | null): void {
    this.draft.set({ value: date, text: null });
  }

  private closePanel(flushClock = true, refocus = false): void {
    if (!this.open()) {
      return;
    }

    if (flushClock && this.showClock()) {
      const flushed = this.clock()?.flush();
      if (flushed) {
        const current = this.value();
        this.setDate(current ? combineDateAndTime(current, flushed) : flushed);
      }
    }

    // Also when focus was lost to the page because the focused part of the panel went away.
    const active = document.activeElement;
    const focusInside =
      active === document.body || this.elementRef.nativeElement.contains(active);
    this.open.set(false);
    this.touch.emit();
    if (refocus && focusInside) {
      this.focus();
    }
  }
}
