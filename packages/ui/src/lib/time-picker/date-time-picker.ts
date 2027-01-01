import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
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
import { ElCalendar } from '../calendar/calendar';
import { EL_FIELD } from '../field/field.token';
import { isSameDay, startOfDay, startOfMonth } from '../calendar/date';
import { ElIcon } from '../icon/icon';
import { elIconCalendar } from '../icon/icons';
import { ElTimeList } from './time-list';
import {
  buildTimeOptions,
  formatTimeText,
  localeHourCycle,
  type ElTimeHourCycle,
} from './time';
import type { ElTimePickerError, ElTimePickerSize } from './time-picker';

let nextDateTimePickerId = 0;

const secondsOfDay = (date: Date): number =>
  date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();

const atSeconds = (day: Date, seconds: number): Date =>
  new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  );

/**
 * A date and a time together: the calendar and a list of times side by side in one panel.
 * Pick a day, then a time. The value is a `Date` in local time, or `null`.
 */
@Component({
  selector: 'el-date-time-picker',
  imports: [ElIcon, ElCalendar, ElTimeList],
  templateUrl: './date-time-picker.html',
  styleUrl: './date-time-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-date-time-picker',
    '[class.el-date-time-picker--sm]': 'size() === "sm"',
    '[class.el-date-time-picker--lg]': 'size() === "lg"',
    '[class.el-date-time-picker--open]': 'open()',
    '[class.el-date-time-picker--disabled]': 'disabled()',
    '[class.el-date-time-picker--readonly]': 'readonly()',
    '[class.el-date-time-picker--error]': 'showError()',
    '(document:click)': 'onDocumentClick($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElDateTimePicker {
  /**
   * The picked date and time in local time, or `null`. Two-way with `[(value)]`, and the
   * value Angular forms read and write (a signal forms `FormValueControl`).
   */
  readonly value = model<Date | null>(null);
  /** Earliest date and time. Earlier days and, on that day, earlier times are disabled. */
  readonly min = input<Date | null | undefined>(null);
  /** Latest date and time. */
  readonly max = input<Date | null | undefined>(null);
  /** Minutes between the times in the list. */
  readonly step = input(30, { transform: numberAttribute });
  /** 12 shows `02:30 PM`, 24 shows `14:30`. Unset follows `locale`. */
  readonly hourCycle = input<ElTimeHourCycle | undefined, unknown>(undefined, {
    transform: (v: unknown) =>
      v === 12 || v === '12' ? 12 : v === 24 || v === '24' ? 24 : undefined,
  });
  /** Locale for the date text, the calendar and the default hour cycle. Defaults to `LOCALE_ID`. */
  readonly locale = input('');
  readonly size = input<ElTimePickerSize>('md');
  readonly placeholder = input('Select date and time');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The trigger can be focused and read, but the panel does not open. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. Say "required" in the label too: a button has no required state. */
  readonly required = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the panel was closed, or focus left the picker, at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElTimePickerError[]>([]);
  readonly ariaLabel = input<string>();

  /** Fires when the panel closes, or focus leaves the closed picker, so forms mark it touched. */
  readonly touch = output<void>();

  protected readonly calendarIcon = elIconCalendar;

  private readonly appLocale = inject(LOCALE_ID);
  protected readonly field = inject(EL_FIELD, { optional: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly triggerRef =
    viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly list = viewChild(ElTimeList);

  private readonly baseId = `el-date-time-picker-${nextDateTimePickerId++}`;
  protected readonly panelId = `${this.baseId}-panel`;
  protected readonly listId = `${this.baseId}-times`;
  protected readonly valueId = `${this.baseId}-value`;

  protected readonly controlId = computed(() => this.field?.controlId() ?? null);
  /** Inside `el-field`: the field's label, then the date and time shown. */
  protected readonly labelledBy = computed(() => {
    const labelId = this.field?.labelId();
    return !this.ariaLabel() && labelId ? `${labelId} ${this.valueId}` : null;
  });
  protected readonly describedBy = computed(() => this.field?.describedBy() || null);
  protected readonly errorMessageId = computed(
    () => this.field?.errorMessageId() ?? null,
  );

  protected readonly open = signal(false);
  protected readonly viewMonth = signal(startOfMonth(new Date()));
  /** The day picked in the calendar, before a time is picked. */
  protected readonly day = signal<Date | null>(null);
  protected readonly activeIndex = signal(-1);

  protected readonly activeLocale = computed(() => this.locale() || this.appLocale);
  readonly cycle = computed<ElTimeHourCycle>(
    () => this.hourCycle() ?? localeHourCycle(this.activeLocale()),
  );

  protected readonly minDay = computed(() => {
    const min = this.min();
    return min ? startOfDay(min) : null;
  });
  protected readonly maxDay = computed(() => {
    const max = this.max();
    return max ? startOfDay(max) : null;
  });

  /** Times for the picked day: `min` and `max` only limit the times of their own day. */
  protected readonly options = computed(() => {
    const day = this.day() ?? this.value() ?? null;
    const min = this.min();
    const max = this.max();
    return buildTimeOptions({
      stepMinutes: this.step(),
      min: min && day && isSameDay(day, min) ? secondsOfDay(min) : null,
      max: max && day && isSameDay(day, max) ? secondsOfDay(max) : null,
      hourCycle: this.cycle(),
    });
  });

  protected readonly selectedSeconds = computed(() => {
    const value = this.value();
    const day = this.day();
    if (!value || (day && !isSameDay(day, value))) {
      return null;
    }
    return secondsOfDay(value);
  });

  protected readonly label = computed(() => {
    const value = this.value();
    if (!value) {
      return this.placeholder();
    }
    const date = new Intl.DateTimeFormat(this.activeLocale(), {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(value);
    return `${date}, ${formatTimeText(secondsOfDay(value), this.cycle())}`;
  });

  readonly showError = computed(
    () =>
      this.error() ||
      (this.invalid() && this.touched()) ||
      (this.field?.showError() ?? false),
  );

  constructor() {
    const unregister = this.field?.register(this);
    if (unregister) {
      inject(DestroyRef).onDestroy(unregister);
    }
  }

  /** Focuses the trigger. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.triggerRef().nativeElement.focus(options);
  }

  protected toggle(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    if (this.open()) {
      this.close();
    } else {
      this.openPanel();
    }
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.openPanel();
    }
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
    }
  }

  protected onDaySelected(date: Date): void {
    const day = startOfDay(date);
    this.day.set(day);
    const value = this.value();
    if (value) {
      // Keep the time when the new day allows it.
      const next = atSeconds(day, secondsOfDay(value));
      if (this.inLimits(next)) {
        this.value.set(next);
      }
    }
    afterNextRender(
      () => {
        const list = this.list();
        if (!list) {
          return;
        }
        list.active.set(list.nearestIndex(this.selectedSeconds()));
        list.scrollActiveIntoView(true);
        list.focus();
      },
      { injector: this.injector },
    );
  }

  protected onTimePicked(seconds: number): void {
    const day = this.day() ?? this.value() ?? startOfDay(new Date());
    this.value.set(atSeconds(day, seconds));
    this.close(true);
  }

  onDocumentClick(event: Event): void {
    if (!this.open()) {
      return;
    }
    const target = event.target as Node | null;
    if (target && (this.host.nativeElement.contains(target) || !target.isConnected)) {
      return;
    }
    this.close();
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next) {
      if (!this.host.nativeElement.contains(next)) {
        this.leave();
      }
      return;
    }
    // No new target: focus left the page, or the focused part of the panel was re-rendered.
    const target = event.target as Node;
    setTimeout(() => {
      const active = document.activeElement;
      if ((active && this.host.nativeElement.contains(active)) || !target.isConnected) {
        return;
      }
      this.leave();
    });
  }

  private leave(): void {
    if (this.open()) {
      this.close();
      return;
    }
    this.touch.emit();
  }

  private openPanel(): void {
    const value = this.value();
    this.day.set(value ? startOfDay(value) : null);
    this.viewMonth.set(startOfMonth(value ?? this.min() ?? new Date()));
    this.activeIndex.set(-1);
    this.open.set(true);
    afterNextRender(
      () => {
        const list = this.list();
        if (list) {
          list.active.set(list.nearestIndex(this.selectedSeconds()));
          list.scrollActiveIntoView(true);
        }
        const day = this.host.nativeElement.querySelector<HTMLElement>(
          '.el-date-time-picker__panel [tabindex="0"]',
        );
        day?.focus();
      },
      { injector: this.injector },
    );
  }

  private close(refocus = false): void {
    if (!this.open()) {
      return;
    }
    this.open.set(false);
    this.touch.emit();
    if (refocus) {
      this.focus();
    }
  }

  private inLimits(date: Date): boolean {
    const min = this.min();
    const max = this.max();
    return (!min || date >= min) && (!max || date <= max);
  }
}
