import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { ElIcon, type ElIconSource } from '../icon/icon';
import { ElLoader } from '../loader/loader';
import { EL_CHAT_LIST } from './chat.token';

/**
 * `date`: a rule with the day in the middle. `status`: a centred line for events such
 * as "Agent joined the conversation". `activity`: work in progress, with an icon and an
 * optional loader.
 */
export type ElChatMarkerVariant = 'date' | 'status' | 'activity';

const DAY = 24 * 60 * 60 * 1000;

function toDate(value: Date | string | number | null): Date | null {
  if (value === null || value === '') {
    return null;
  }
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date: Date): number {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();
}

/** `YYYY-MM-DD` in local time, for `<time datetime>`. */
export function elChatMarkerDatetime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * A separator or status line between messages in `el-chat-list`: a date break, an event
 * such as "Agent joined the conversation", or tool activity such as "Searching orders".
 *
 * ```html
 * <el-chat-marker variant="date" [date]="day" />
 * <el-chat-marker variant="activity" label="Searching orders" loading />
 * ```
 *
 * Status and activity markers that arrive after the list first rendered are read out once
 * through the list's live region, and again only when their label changes.
 */
@Component({
  selector: 'el-chat-marker',
  imports: [ElIcon, ElLoader],
  templateUrl: './chat-marker.html',
  styleUrl: './chat-marker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-chat-marker',
    '[class.el-chat-marker--date]': "variant() === 'date'",
    '[class.el-chat-marker--status]': "variant() === 'status'",
    '[class.el-chat-marker--activity]': "variant() === 'activity'",
    '[class.el-chat-marker--sticky]': "sticky() && variant() === 'date'",
  },
})
export class ElChatMarker {
  private readonly list = inject(EL_CHAT_LIST, { optional: true });

  readonly variant = input<ElChatMarkerVariant>('status');
  /** The text. For `date`, it replaces the formatted day. */
  readonly label = input('');
  /** The day of a `date` marker: a `Date`, an ISO string or a timestamp. */
  readonly date = input<Date | string | number | null>(null);
  /** Locale for the day name and month. Defaults to the browser's. */
  readonly locale = input<string>();
  /** Shown for a `date` marker on the current day. Empty shows the date instead. */
  readonly todayLabel = input('Today');
  /** Shown for a `date` marker on the day before. Empty shows the date instead. */
  readonly yesterdayLabel = input('Yesterday');
  /** Icon in front of a `status` or `activity` marker. */
  readonly icon = input<ElIconSource>('');
  /** Shows a small loader after an `activity` label, while the work runs. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** A `date` marker stays at the top of the list while its messages scroll by. */
  readonly sticky = input(false, { transform: booleanAttribute });

  /** Arrived after the list first rendered, so it was not there on load. */
  private readonly arrived = this.list?.rendered() ?? false;
  private lastAnnounced: string | null = null;

  protected readonly day = computed(() => toDate(this.date()));
  protected readonly datetime = computed(() => {
    const day = this.day();
    return day ? elChatMarkerDatetime(day) : null;
  });
  protected readonly text = computed(() => {
    if (this.label() || this.variant() !== 'date') {
      return this.label();
    }
    const day = this.day();
    if (!day) {
      return '';
    }
    const diff = Math.round((startOfDay(new Date()) - startOfDay(day)) / DAY);
    if (diff === 0 && this.todayLabel()) {
      return this.todayLabel();
    }
    if (diff === 1 && this.yesterdayLabel()) {
      return this.yesterdayLabel();
    }
    const sameYear = day.getFullYear() === new Date().getFullYear();
    return new Intl.DateTimeFormat(this.locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      ...(sameYear ? {} : { year: 'numeric' }),
    }).format(day);
  });

  constructor() {
    afterRenderEffect(() => {
      const text = this.text().trim();
      if (this.variant() === 'date' || !text || text === this.lastAnnounced) {
        return;
      }
      const isHistory = !this.arrived && this.lastAnnounced === null;
      this.lastAnnounced = text;
      if (!isHistory) {
        this.list?.announceLine(text);
      }
    });
  }
}
