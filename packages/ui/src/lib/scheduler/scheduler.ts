import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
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
  viewChild,
} from '@angular/core';
import {
  addDays,
  getWeekStart,
  isSameDay,
  startOfDay,
  toIsoDate,
  type ElHourCycle,
} from '../calendar/date';
import { ElIcon } from '../icon/icon';
import { elIconChevronLeft, elIconChevronRight } from '../icon/icons';
import { schedulerDrag } from './scheduler-drag';
import { schedulerKeys } from './scheduler-keys';
import {
  layoutDay,
  minuteInDay,
  visibleDays,
  withPreview,
  type ElSchedulerEvent,
  type ElSchedulerEventChange,
  type ElSchedulerEventCreate,
  type ElSchedulerPreview,
  type ElSchedulerView,
} from './scheduler-layout';

export type {
  ElSchedulerColor,
  ElSchedulerEvent,
  ElSchedulerEventChange,
  ElSchedulerEventCreate,
  ElSchedulerView,
} from './scheduler-layout';

/** What an event template gets: `let-event` is the event, `time` its times as text. */
export interface ElSchedulerEventContext {
  readonly $implicit: ElSchedulerEvent;
  readonly time: string;
}

/**
 * Content of each event, such as the room or the patient's name:
 * `<ng-template elSchedulerEvent let-event let-time="time">…</ng-template>`. It sits inside the
 * event's button, so keep it short and not interactive.
 */
@Directive({ selector: 'ng-template[elSchedulerEvent]' })
export class ElSchedulerEventDef {
  readonly template = inject<TemplateRef<ElSchedulerEventContext>>(TemplateRef);
}

let nextSchedulerId = 0;

/**
 * Day and week views of timed events. Drag an event to move it, drag its bottom edge to resize
 * it and drag on empty space to draw a new one; with the keyboard, Enter picks an event up and
 * the arrow keys move it. The scheduler reports changes and the app updates `events`.
 */
@Component({
  selector: 'el-scheduler',
  imports: [ElIcon, NgTemplateOutlet],
  templateUrl: './scheduler.html',
  styleUrl: './scheduler.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-scheduler',
    '[class.el-scheduler--day]': 'view() === "day"',
    '[class.el-scheduler--moving]': 'preview() !== null',
  },
})
export class ElScheduler {
  /** The events to show. Moves, resizes and new events are reported; update this list to apply them. */
  readonly events = input<readonly ElSchedulerEvent[]>([]);
  /** A day in the range shown. Previous, Today and Next change it. */
  readonly date = model<Date>(startOfDay(new Date()));
  readonly view = model<ElSchedulerView>('week');
  /** Minutes every move, resize and new event snaps to. */
  readonly step = input(15, { transform: numberAttribute });
  /** First hour on the grid (0–23). Events before it are cut at the top. */
  readonly startHour = input(0, { transform: numberAttribute });
  /** Hour the grid ends at (1–24). */
  readonly endHour = input(24, { transform: numberAttribute });
  /** Hour the grid scrolls to when it first shows. */
  readonly scrollToHour = input(8, { transform: numberAttribute });
  /** Locale for day names, the title and times. Defaults to the browser's. */
  readonly locale = input<string | undefined>(undefined);
  /** First day of the week, 0 for Sunday to 6. Defaults to the locale's. */
  readonly weekStartsOn = input<number | undefined>(undefined);
  /** 12- or 24-hour times. Defaults to the locale's. */
  readonly hourCycle = input<ElHourCycle | undefined>(undefined);
  /** Events can be moved and resized. One event opts out with `editable: false`. */
  readonly editable = input(true, { transform: booleanAttribute });
  /** Dragging on empty space emits `eventCreate`. */
  readonly creatable = input(true, { transform: booleanAttribute });
  readonly ariaLabel = input('Schedule');

  readonly eventChange = output<ElSchedulerEventChange>();
  readonly eventCreate = output<ElSchedulerEventCreate>();
  /** An event was clicked, or Space was pressed on it. */
  readonly eventClick = output<ElSchedulerEvent>();

  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly scroller = viewChild<ElementRef<HTMLElement>>('scroller');
  private readonly daysRef = viewChild<ElementRef<HTMLElement>>('days');
  protected readonly eventDef = contentChild(ElSchedulerEventDef);
  protected readonly hintId = `el-scheduler-${nextSchedulerId++}-hint`;
  protected readonly previousIcon = elIconChevronLeft;
  protected readonly nextIcon = elIconChevronRight;

  protected readonly preview = signal<ElSchedulerPreview | null>(null);
  protected readonly selected = signal<string | null>(null);
  protected readonly announcement = signal('');
  private readonly now = signal(new Date());

  protected readonly days = computed(() =>
    visibleDays(
      this.date(),
      this.view(),
      this.weekStartsOn() ?? getWeekStart(this.locale()),
    ),
  );

  /** "09:00" on a 24-hour clock, "9:00 AM" on a 12-hour one. */
  private readonly timeFormat = computed(() => {
    const cycle = this.hourCycle() ? { hourCycle: this.hourCycle() } : {};
    // A 12-hour clock writes a day period (AM, PM) beside the hour.
    const h12 = new Intl.DateTimeFormat(this.locale(), {
      hour: 'numeric',
      ...cycle,
    })
      .formatToParts(new Date(2000, 0, 1, 15))
      .some((part) => part.type === 'dayPeriod');
    return new Intl.DateTimeFormat(this.locale(), {
      hour: h12 ? 'numeric' : '2-digit',
      minute: '2-digit',
      ...cycle,
    });
  });
  private readonly dayFormat = computed(
    () =>
      new Intl.DateTimeFormat(this.locale(), {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
  );

  protected readonly columns = computed(() => {
    const shown = withPreview(this.events(), this.preview());
    const draft = this.preview()?.id === null ? this.preview() : null;
    const weekday = new Intl.DateTimeFormat(this.locale(), {
      weekday: 'short',
    });
    const range = (this.endHour() - this.startHour()) * 60;
    const top = (date: Date, day: Date) =>
      ((minuteInDay(date, day) - this.startHour() * 60) / range) * 100;
    return this.days().map((day, index) => ({
      day,
      index,
      iso: toIsoDate(day),
      label: this.dayFormat().format(day),
      weekday: weekday.format(day),
      number: day.getDate(),
      today: isSameDay(day, this.now()),
      segments: layoutDay(shown, day, this.startHour(), this.endHour()),
      draft:
        draft && isSameDay(draft.start, day)
          ? {
              top: top(draft.start, day),
              height: top(draft.end, day) - top(draft.start, day),
              time: this.times(draft.start, draft.end),
            }
          : null,
      now: isSameDay(day, this.now()) ? top(this.now(), day) : null,
    }));
  });

  /** Hour labels down the side, as a share of the grid's height. */
  protected readonly hours = computed(() => {
    const count = this.endHour() - this.startHour();
    const day = startOfDay(this.date());
    return Array.from({ length: count }, (_, index) => ({
      top: (index / count) * 100,
      label: this.timeFormat().format(
        new Date(
          day.getFullYear(),
          day.getMonth(),
          day.getDate(),
          this.startHour() + index,
        ),
      ),
    }));
  });

  protected readonly title = computed(() => {
    const days = this.days();
    const first = days[0];
    const last = days[days.length - 1];
    if (this.view() === 'day') {
      return new Intl.DateTimeFormat(this.locale(), {
        dateStyle: 'full',
      }).format(first);
    }
    // formatRange is in every supported browser; the TypeScript lib this build uses predates it.
    const format = new Intl.DateTimeFormat(this.locale(), {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }) as Intl.DateTimeFormat & { formatRange(start: Date, end: Date): string };
    return format.formatRange(first, last);
  });

  private readonly moveHost = {
    days: this.days,
    events: this.events,
    startHour: this.startHour,
    endHour: this.endHour,
    step: this.step,
    canEdit: (event: ElSchedulerEvent) =>
      this.editable() && event.editable !== false,
    creatable: () => this.editable() && this.creatable(),
    preview: this.preview,
    selected: this.selected,
    change: (change: ElSchedulerEventChange) => this.eventChange.emit(change),
    create: (create: ElSchedulerEventCreate) => this.eventCreate.emit(create),
  };
  protected readonly drag = schedulerDrag(
    this.moveHost,
    () => this.daysRef()?.nativeElement,
  );
  protected readonly keys = schedulerKeys(this.moveHost, {
    rtl: () => getComputedStyle(this.host).direction === 'rtl',
    announce: (text) => this.announcement.set(text),
    describe: (title, start, end) => this.describe(title, start, end),
    follow: (id, date) => this.follow(id, date),
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const scroller = this.scroller()?.nativeElement;
      const grid = this.daysRef()?.nativeElement;
      const hours = this.endHour() - this.startHour();
      if (scroller && grid && hours > 0) {
        // Half a line higher, so the hour's label is not under the day names.
        const top =
          (grid.offsetHeight * (this.scrollToHour() - this.startHour())) /
          hours;
        scroller.scrollTop = Math.max(0, top - 8);
      }
      const timer = setInterval(() => this.now.set(new Date()), 60000);
      destroyRef.onDestroy(() => clearInterval(timer));
    });
  }

  /** "10:00 to 11:00". */
  protected times(start: Date, end: Date): string {
    return `${this.timeFormat().format(start)} to ${this.timeFormat().format(end)}`;
  }

  /** "Design review, 10:00 to 11:00, Tuesday 12 January"; the end day is added when it differs. */
  protected describe(title: string, start: Date, end: Date): string {
    const lastMinute = new Date(end.getTime() - 60000);
    const days = isSameDay(start, lastMinute)
      ? this.dayFormat().format(start)
      : `${this.dayFormat().format(start)} to ${this.dayFormat().format(end)}`;
    return `${title}, ${this.times(start, end)}, ${days}`;
  }

  protected go(direction: -1 | 0 | 1): void {
    const size = this.view() === 'day' ? 1 : 7;
    this.date.set(
      direction === 0
        ? startOfDay(new Date())
        : addDays(this.date(), direction * size),
    );
  }

  protected onEventClick(event: ElSchedulerEvent): void {
    this.selected.set(event.id);
    this.eventClick.emit(event);
  }

  /** Keeps a key-moved event in view and focused, also when it moves to another day column. */
  private follow(id: string, date: Date): void {
    if (!this.days().some((day) => isSameDay(day, date))) {
      this.date.set(startOfDay(date));
    }
    afterNextRender(
      () =>
        this.host
          .querySelector<HTMLElement>(
            `[data-el-scheduler-event="${CSS.escape(id)}"]`,
          )
          ?.focus(),
      { injector: this.injector },
    );
  }
}
