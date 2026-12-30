/** 12-hour clock with AM and PM, or 24-hour clock. */
export type ElTimeHourCycle = 12 | 24;

/** A part of the time text that the arrow keys change. */
export type ElTimeSegment = 'hours' | 'minutes' | 'seconds' | 'period';

/** One time in a list of times. */
export interface ElTimeOption {
  /** Seconds since midnight. */
  readonly seconds: number;
  readonly label: string;
  /** Outside `min` or `max`. */
  readonly disabled: boolean;
}

export const SECONDS_PER_DAY = 86_400;

const pad = (value: number): string => String(value).padStart(2, '0');

/** Builds seconds since midnight, or `null` when a part is out of range. */
function secondsOf(hours: number, minutes: number, seconds: number): number | null {
  if (hours > 23 || minutes > 59 || seconds > 59) {
    return null;
  }
  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Reads a value such as `14:30` or `14:30:15` (24-hour, the format of `<input type="time">`)
 * into seconds since midnight. Returns `null` for anything else.
 */
export function parseTimeValue(value: string | null | undefined): number | null {
  if (!value) {
    return null;
  }
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) {
    return null;
  }
  return secondsOf(Number(match[1]), Number(match[2]), Number(match[3] ?? 0));
}

/** Writes seconds since midnight as `HH:mm`, or `HH:mm:ss` with `withSeconds`. */
export function toTimeValue(seconds: number, withSeconds = false): string {
  const s = ((Math.floor(seconds) % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
  const text = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}`;
  return withSeconds ? `${text}:${pad(s % 60)}` : text;
}

/**
 * Shows seconds since midnight as people read it: `14:30` on a 24-hour clock, `02:30 PM`
 * on a 12-hour clock, with `:ss` when `withSeconds` is set.
 */
export function formatTimeText(
  seconds: number,
  hourCycle: ElTimeHourCycle,
  withSeconds = false,
): string {
  const value = toTimeValue(seconds, withSeconds);
  if (hourCycle === 24) {
    return value;
  }
  const hours = Number(value.slice(0, 2));
  const shown = hours % 12 === 0 ? 12 : hours % 12;
  return `${pad(shown)}${value.slice(2)} ${hours < 12 ? 'AM' : 'PM'}`;
}

/**
 * Reads what someone typed: `14:30`, `14.30`, `1430`, `9:05`, `2:30 pm`, `2pm`, `14:30:15`.
 * With AM or PM the hour is 1 to 12. Returns seconds since midnight, `'empty'` for blank
 * text and `null` for text that is not a time.
 */
export function readTypedTime(text: string): number | 'empty' | null {
  const clean = text.trim().toLowerCase().replace(/\s+/g, ' ');
  if (clean === '') {
    return 'empty';
  }

  const periodMatch = /\s?([ap])\.?\s?(m\.?)?$/.exec(clean);
  const period = periodMatch ? periodMatch[1] : null;
  const body = periodMatch ? clean.slice(0, periodMatch.index).trim() : clean;

  let hours: number;
  let minutes = 0;
  let seconds = 0;
  const separated = /^(\d{1,2})(?:[:.](\d{2}))?(?:[:.](\d{2}))?$/.exec(body);
  const compact = /^(\d{3,6})$/.exec(body);
  if (separated) {
    hours = Number(separated[1]);
    minutes = Number(separated[2] ?? 0);
    seconds = Number(separated[3] ?? 0);
  } else if (compact) {
    const digits = compact[1];
    // 930 is 9:30, 1430 is 14:30, 93015 is 9:30:15, 143015 is 14:30:15.
    const hourDigits = digits.length % 2 === 1 ? 1 : 2;
    hours = Number(digits.slice(0, hourDigits));
    minutes = Number(digits.slice(hourDigits, hourDigits + 2));
    seconds = Number(digits.slice(hourDigits + 2) || 0);
  } else {
    return null;
  }

  if (period) {
    if (hours < 1 || hours > 12) {
      return null;
    }
    hours = (hours % 12) + (period === 'p' ? 12 : 0);
  }
  return secondsOf(hours, minutes, seconds);
}

/**
 * The segment the caret is in: hours before the first colon, then minutes, then seconds,
 * and the period after a space.
 */
export function segmentAt(text: string, caret: number): ElTimeSegment {
  const space = text.indexOf(' ');
  if (space >= 0 && caret > space) {
    return 'period';
  }
  const colons = text.slice(0, caret).split(':').length - 1;
  // The caret right after a colon belongs to the next segment.
  return colons === 0 ? 'hours' : colons === 1 ? 'minutes' : 'seconds';
}

/** Start and end of a segment in text written by `formatTimeText`. */
export function segmentRange(text: string, segment: ElTimeSegment): [number, number] {
  switch (segment) {
    case 'hours':
      return [0, 2];
    case 'minutes':
      return [3, 5];
    case 'seconds':
      return [6, 8];
    case 'period': {
      const space = text.indexOf(' ');
      return space < 0 ? [text.length, text.length] : [space + 1, text.length];
    }
  }
}

/**
 * Moves one segment up or down by `delta`, wrapping inside that segment: 23 → 00 for hours,
 * 59 → 00 for minutes, without changing the other segments. The period moves 12 hours.
 */
export function stepSegment(seconds: number, segment: ElTimeSegment, delta: number): number {
  let hours = Math.floor(seconds / 3600);
  let minutes = Math.floor(seconds / 60) % 60;
  let secs = seconds % 60;
  const wrap = (value: number, size: number) => ((value % size) + size) % size;
  switch (segment) {
    case 'hours':
      hours = wrap(hours + delta, 24);
      break;
    case 'minutes':
      minutes = wrap(minutes + delta, 60);
      break;
    case 'seconds':
      secs = wrap(secs + delta, 60);
      break;
    case 'period':
      hours = wrap(hours + 12, 24);
      break;
  }
  return hours * 3600 + minutes * 60 + secs;
}

/** True when `seconds` is not before `min` and not after `max`. */
export function isTimeInRange(
  seconds: number,
  min: number | null,
  max: number | null,
): boolean {
  return (min === null || seconds >= min) && (max === null || seconds <= max);
}

/**
 * Every `stepMinutes` from midnight to the end of the day, with the times outside
 * `min` and `max` disabled. A step below one minute counts as one.
 */
export function buildTimeOptions(options: {
  stepMinutes: number;
  min: number | null;
  max: number | null;
  hourCycle: ElTimeHourCycle;
  withSeconds?: boolean;
}): ElTimeOption[] {
  const step = Math.max(1, Math.round(options.stepMinutes || 1)) * 60;
  const list: ElTimeOption[] = [];
  for (let seconds = 0; seconds < SECONDS_PER_DAY; seconds += step) {
    list.push({
      seconds,
      label: formatTimeText(seconds, options.hourCycle, options.withSeconds),
      disabled: !isTimeInRange(seconds, options.min, options.max),
    });
  }
  return list;
}

/**
 * The hour cycle a locale uses: 12 for `en-US`, 24 for `de-DE` and `en-GB`.
 * Falls back to 24 when the runtime cannot tell.
 */
export function localeHourCycle(locale: string): ElTimeHourCycle {
  try {
    // `hourCycle` is in ES2021's resolved options; the library compiles against ES2020 types.
    const options = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions() as {
      hourCycle?: string;
    };
    const cycle = options.hourCycle;
    return cycle === 'h11' || cycle === 'h12' ? 12 : 24;
  } catch {
    return 24;
  }
}
