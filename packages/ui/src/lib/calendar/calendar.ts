import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  output,
  signal,
  TemplateRef,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import { elIconChevronLeft, elIconChevronRight } from '../icon/icons';
import {
  addDays,
  addMonths,
  addMonthsKeepDay,
  compareDays,
  getMonthGrid,
  getWeekStart,
  isDayDisabled,
  isDayInRange,
  isSameDay,
  lastDayOfMonth,
  monthLabel,
  monthLabels,
  monthYearTitle,
  reduceRangePick,
  startOfMonth,
  startOfWeek,
  weekdayLabels,
  YEAR_LIST,
  YEAR_MAX,
  YEAR_MIN,
  type ElCalendarCell,
  type ElCalendarMode,
  type ElDateRange,
} from './date';

/** What a day template gets: `let-day` is the date, the rest are named fields. */
export interface ElCalendarDayContext {
  readonly $implicit: Date;
  readonly date: Date;
  readonly selected: boolean;
  readonly disabled: boolean;
  readonly today: boolean;
}

/**
 * Extra content under the day number, such as a price or event dots:
 * `<ng-template elCalendarDay let-day>…</ng-template>`. It is part of the day button, so
 * screen readers read it with the date. Keep it short and not interactive.
 */
@Directive({ selector: 'ng-template[elCalendarDay]' })
export class ElCalendarDay {
  readonly template = inject<TemplateRef<ElCalendarDayContext>>(TemplateRef);
}

interface ElCalendarDayCell extends ElCalendarCell {
  day: number;
  today: boolean;
  selected: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  inRange: boolean;
  disabled: boolean;
  focused: boolean;
  context: ElCalendarDayContext;
}

interface ElCalendarMonthView {
  month: Date;
  key: string;
  title: string;
  weeks: ElCalendarDayCell[][];
}

interface ElCalendarPickerItem<T> {
  value: T;
  label: string;
  selected: boolean;
  today: boolean;
  disabled: boolean;
}

const EMPTY_RANGE: ElDateRange = { start: null, end: null };

/**
 * A calendar on the page for one date, several dates or a range, over one or more months.
 * The date pickers use it inside their panels.
 */
@Component({
  selector: 'el-calendar',
  imports: [NgTemplateOutlet, ElIcon],
  templateUrl: './calendar.html',
  styleUrl: './calendar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-calendar',
    '[class.el-calendar--range]': 'mode() === "range"',
    '[class.el-calendar--multi-month]': 'monthCount() > 1',
    '[class.el-calendar--custom-days]': '!!dayTemplate()',
    '[class.el-calendar--disabled]': 'disabled()',
    '(keydown)': 'onHostKeydown($event)',
    '(mouseleave)': 'hoverDate.set(null)',
  },
})
export class ElCalendar {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);

  protected readonly chevronLeftIcon = elIconChevronLeft;
  protected readonly chevronRightIcon = elIconChevronRight;

  /** The first month shown. */
  readonly month = model(startOfMonth(new Date()));
  /** `single` picks one date, `multiple` toggles dates, `range` picks a start and an end. */
  readonly mode = input<ElCalendarMode>('single');
  /** How many months to show side by side, 1 to 12. They wrap on narrow screens. */
  readonly months = input(1, { transform: numberAttribute });
  /** Shows previous and next month buttons. */
  readonly navigation = input(true, { transform: booleanAttribute });

  /** The picked date in `single` mode. */
  readonly value = model<Date | null>(null);
  /** The picked dates in `multiple` mode, in the order they were picked. */
  readonly values = model<readonly Date[]>([]);
  /** The picked range in `range` mode. `end` is null until the second click. */
  readonly range = model<ElDateRange>(EMPTY_RANGE);

  /** Shows this date as picked instead of `value`. Used by the date picker. */
  readonly selected = input<Date | null | undefined>(undefined);
  /** Shows this start instead of `range().start`. Used by the date range picker. */
  readonly rangeStart = input<Date | null | undefined>(undefined);
  /** Shows this end instead of `range().end`. Used by the date range picker. */
  readonly rangeEnd = input<Date | null | undefined>(undefined);
  /** The day under the pointer while a range is picked, from outside. */
  readonly hover = input<Date | null | undefined>(undefined);

  readonly min = input<Date | null>(null);
  readonly max = input<Date | null>(null);
  /** Days this returns true for cannot be picked, such as weekends or booked days. */
  readonly dateDisabled = input<((date: Date) => boolean) | null>(null);
  /** Month names, weekday names and the first day of the week follow this locale. */
  readonly locale = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Emits every day that is clicked or picked with the keyboard. */
  readonly daySelected = output<Date>();
  /** Emits the day under the pointer in `range` mode. */
  readonly dateHover = output<Date>();

  protected readonly dayTemplate = contentChild(ElCalendarDay);

  protected readonly focusedDate = signal<Date | null>(null);
  protected readonly view = signal<'day' | 'month' | 'year'>('day');
  protected readonly hoverDate = signal<Date | null>(null);

  protected readonly monthCount = computed(() => {
    const count = Math.trunc(this.months() || 1);
    return Math.min(12, Math.max(1, count));
  });

  private readonly weekStartsOn = computed(() => getWeekStart(this.locale()));

  private readonly shownSingle = computed(() => {
    const fromPicker = this.selected();
    return fromPicker !== undefined ? fromPicker : this.value();
  });

  private readonly shownStart = computed(() => {
    const fromPicker = this.rangeStart();
    return fromPicker !== undefined ? fromPicker : this.range().start;
  });

  private readonly shownEnd = computed(() => {
    const fromPicker = this.rangeEnd();
    return fromPicker !== undefined ? fromPicker : this.range().end;
  });

  private readonly shownHover = computed(() => {
    const fromPicker = this.hover();
    return fromPicker !== undefined ? fromPicker : this.hoverDate();
  });

  /**
   * The day that holds the grid's one tab stop until the user moves: the picked day, else
   * today, else the first day that can be picked, as long as it is on screen.
   */
  private readonly startFocus = computed((): Date => {
    const candidates = [
      this.mode() === 'range'
        ? this.shownStart()
        : this.mode() === 'multiple'
          ? (this.values()[0] ?? null)
          : this.shownSingle(),
      new Date(),
    ];
    for (const date of candidates) {
      if (date && this.isShown(date) && !this.isUnavailable(date)) {
        return date;
      }
    }
    const first = this.month();
    const last = lastDayOfMonth(addMonths(first, this.monthCount() - 1));
    for (let day = first; compareDays(day, last) <= 0; day = addDays(day, 1)) {
      if (!this.isUnavailable(day)) {
        return day;
      }
    }
    return first;
  });

  protected readonly weekdayLabels = computed(() =>
    weekdayLabels(this.locale(), this.weekStartsOn()),
  );

  protected readonly monthTitle = computed(() =>
    monthYearTitle(this.month(), this.locale()),
  );

  protected readonly monthName = computed(() =>
    monthLabel(this.month(), this.locale()),
  );

  protected readonly yearName = computed(() =>
    String(this.month().getFullYear()),
  );

  protected readonly canGoPrev = computed(() => {
    const min = this.min();
    return !min || compareDays(addDays(this.month(), -1), min) >= 0;
  });

  protected readonly canGoNext = computed(() => {
    const max = this.max();
    const after = addMonths(this.month(), this.monthCount());
    return !max || compareDays(after, max) <= 0;
  });

  protected readonly monthItems = computed(
    (): ElCalendarPickerItem<number>[] => {
      if (this.view() !== 'month') {
        return [];
      }

      const month = this.month();
      const now = new Date();
      const thisYear = now.getFullYear() === month.getFullYear();
      const currentMonth = month.getMonth();

      return monthLabels(this.locale()).map((label, index) => ({
        value: index,
        label,
        selected: index === currentMonth,
        today: thisYear && now.getMonth() === index,
        disabled: this.isMonthDisabled(index),
      }));
    },
  );

  protected readonly yearItems = computed(
    (): ElCalendarPickerItem<number>[] => {
      if (this.view() !== 'year') {
        return [];
      }

      const currentYear = this.month().getFullYear();
      const thisYear = new Date().getFullYear();

      return YEAR_LIST.map((year) => ({
        value: year,
        label: String(year),
        selected: year === currentYear,
        today: year === thisYear,
        disabled: this.isYearDisabled(year),
      }));
    },
  );

  protected readonly monthViews = computed((): ElCalendarMonthView[] => {
    if (this.view() !== 'day') {
      return [];
    }

    const first = this.month();
    return Array.from({ length: this.monthCount() }, (_, offset) => {
      const month = addMonths(first, offset);
      return {
        month,
        key: `${month.getFullYear()}-${month.getMonth()}`,
        title: monthYearTitle(month, this.locale()),
        weeks: this.buildWeeks(month),
      };
    });
  });

  /**
   * A week made only of next month's days shows nothing, so it is hidden and
   * taken out of the accessibility tree: a grid row must contain cells.
   */
  protected isEmptyWeek(row: ElCalendarDayCell[]): boolean {
    return row.every((cell) => !cell.inCurrentMonth);
  }

  protected shiftMonth(step: number): void {
    if (this.disabled()) {
      return;
    }
    const next = addMonths(this.month(), step);
    this.month.set(next);
    const focused = this.focusedDate();
    if (focused && !this.isShown(focused)) {
      this.focusedDate.set(null);
    }
  }

  protected openMonthView(): void {
    if (!this.disabled()) {
      this.view.set('month');
    }
  }

  protected openYearView(): void {
    if (this.disabled()) {
      return;
    }

    this.view.set('year');
    afterNextRender(
      () => {
        const selected = this.elementRef.nativeElement.querySelector(
          '.el-calendar__picker-item--selected',
        ) as HTMLElement | null;
        selected?.scrollIntoView({ block: 'center' });
      },
      { injector: this.injector },
    );
  }

  protected selectMonth(monthIndex: number): void {
    if (this.disabled() || this.isMonthDisabled(monthIndex)) {
      return;
    }

    this.month.set(new Date(this.month().getFullYear(), monthIndex, 1));
    this.view.set('day');
  }

  protected selectYear(year: number): void {
    if (this.disabled() || this.isYearDisabled(year)) {
      return;
    }

    this.month.set(new Date(year, this.month().getMonth(), 1));
    this.view.set('month');
  }

  protected onDayClick(date: Date): void {
    if (!this.isShown(date) || this.isUnavailable(date)) {
      return;
    }

    this.focusedDate.set(date);
    this.pick(date);
    this.daySelected.emit(date);
  }

  protected onDayEnter(date: Date): void {
    if (this.mode() === 'range' && !this.disabled()) {
      this.hoverDate.set(date);
      this.dateHover.emit(date);
    }
  }

  onHostKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.el-calendar__day')) {
      return;
    }

    if (this.disabled() || this.view() !== 'day') {
      return;
    }

    const focused = this.currentFocus();
    const rtl =
      getComputedStyle(this.elementRef.nativeElement).direction === 'rtl';
    const forward = rtl ? -1 : 1;
    let next: Date | null = null;

    switch (event.key) {
      case 'ArrowLeft':
        next = addDays(focused, -forward);
        break;
      case 'ArrowRight':
        next = addDays(focused, forward);
        break;
      case 'ArrowUp':
        next = addDays(focused, -7);
        break;
      case 'ArrowDown':
        next = addDays(focused, 7);
        break;
      case 'PageUp':
        next = addMonthsKeepDay(focused, event.shiftKey ? -12 : -1);
        break;
      case 'PageDown':
        next = addMonthsKeepDay(focused, event.shiftKey ? 12 : 1);
        break;
      case 'Home':
        next = startOfWeek(focused, this.weekStartsOn());
        break;
      case 'End':
        next = addDays(startOfWeek(focused, this.weekStartsOn()), 6);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.onDayClick(focused);
        return;
    }

    if (!next) {
      return;
    }

    event.preventDefault();
    this.focusedDate.set(next);
    if (!this.isShown(next)) {
      const target = startOfMonth(next);
      this.month.set(
        compareDays(target, this.month()) < 0
          ? target
          : addMonths(target, 1 - this.monthCount()),
      );
    }

    // After the render that moved the tab stop, not before it.
    afterNextRender(
      () => {
        const day = this.elementRef.nativeElement.querySelector(
          '.el-calendar__day[tabindex="0"]',
        ) as HTMLButtonElement | null;
        day?.focus();
      },
      { injector: this.injector },
    );
  }

  private pick(date: Date): void {
    switch (this.mode()) {
      case 'multiple': {
        const current = this.values();
        const has = current.some((day) => isSameDay(day, date));
        this.values.set(
          has
            ? current.filter((day) => !isSameDay(day, date))
            : [...current, date],
        );
        break;
      }
      case 'range':
        this.range.set(reduceRangePick(this.range(), date));
        break;
      default:
        this.value.set(date);
    }
  }

  private buildWeeks(month: Date): ElCalendarDayCell[][] {
    const mode = this.mode();
    const single = this.shownSingle();
    const many = this.values();
    const rangeStart = this.shownStart();
    const rangeEnd = this.shownEnd();
    const previewEnd = rangeEnd ?? this.shownHover();
    const focused = this.currentFocus();
    const today = new Date();
    const cells = getMonthGrid(month, this.weekStartsOn());
    const rows: ElCalendarDayCell[][] = [];
    const isRange = mode === 'range';

    for (let index = 0; index < cells.length; index += 7) {
      rows.push(
        cells.slice(index, index + 7).map((cell) => {
          const inMonth = cell.inCurrentMonth;
          const rangeStartDay = isRange && isSameDay(cell.date, rangeStart);
          const rangeEndDay = isRange && isSameDay(cell.date, rangeEnd);
          const selected = isRange
            ? rangeStartDay || rangeEndDay
            : mode === 'multiple'
              ? many.some((day) => isSameDay(day, cell.date))
              : isSameDay(cell.date, single);
          const disabled = !inMonth || this.isUnavailable(cell.date);
          const isToday = isSameDay(cell.date, today);

          return {
            ...cell,
            day: cell.date.getDate(),
            today: isToday,
            selected,
            rangeStart: rangeStartDay,
            rangeEnd: rangeEndDay,
            inRange:
              isRange &&
              !!rangeStart &&
              !!previewEnd &&
              !isSameDay(rangeStart, previewEnd) &&
              isDayInRange(cell.date, rangeStart, previewEnd),
            disabled,
            focused: inMonth && isSameDay(cell.date, focused),
            context: {
              $implicit: cell.date,
              date: cell.date,
              selected,
              disabled,
              today: isToday,
            },
          };
        }),
      );
    }

    return rows;
  }

  private currentFocus(): Date {
    const focused = this.focusedDate();
    return focused && this.isShown(focused) ? focused : this.startFocus();
  }

  private isShown(date: Date): boolean {
    const first = this.month();
    const last = lastDayOfMonth(addMonths(first, this.monthCount() - 1));
    return compareDays(date, first) >= 0 && compareDays(date, last) <= 0;
  }

  private isUnavailable(date: Date): boolean {
    return (
      this.disabled() ||
      isDayDisabled(date, this.min(), this.max()) ||
      !!this.dateDisabled()?.(date)
    );
  }

  private isMonthDisabled(monthIndex: number): boolean {
    const year = this.month().getFullYear();
    const start = new Date(year, monthIndex, 1);
    return this.isPeriodDisabled(start, lastDayOfMonth(start));
  }

  private isYearDisabled(year: number): boolean {
    if (year < YEAR_MIN || year > YEAR_MAX) {
      return true;
    }

    return this.isPeriodDisabled(new Date(year, 0, 1), new Date(year, 11, 31));
  }

  private isPeriodDisabled(start: Date, end: Date): boolean {
    const min = this.min();
    const max = this.max();
    if (min && compareDays(end, min) < 0) {
      return true;
    }

    if (max && compareDays(start, max) > 0) {
      return true;
    }

    return false;
  }
}
