import {
  addMonths,
  addMonthsKeepDay,
  assignRangeBound,
  clampDateParts,
  clampPairMonth,
  compareDays,
  daysInMonth,
  formatDateRange,
  formatDdMmYyyy,
  formatTime,
  getMonthGrid,
  hoursFromDisplay,
  isDayDisabled,
  isDayInRange,
  minuteTicks,
  parseDdMmYyyy,
  readDateEntry,
  reduceRangePick,
  splitDateText,
  startOfWeek,
  displayHour,
} from './date';

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d);

describe('readDateEntry', () => {
  it('reads DD, MM and YYYY as local midnight', () => {
    const entry = readDateEntry('14', '12', '2026');
    expect(entry.kind).toBe('date');
    if (entry.kind === 'date') {
      expect(entry.date).toEqual(day(2026, 12, 14));
      expect(entry.date.getHours()).toBe(0);
    }
  });

  it('is empty when all three fields are empty or spaces', () => {
    expect(readDateEntry('', ' ', '')).toEqual({ kind: 'empty' });
  });

  it('keeps an impossible date as invalid text instead of moving it', () => {
    expect(readDateEntry('31', '02', '2026')).toEqual({
      kind: 'invalid',
      text: '31-02-2026',
    });
    expect(readDateEntry('29', '2', '2025')).toEqual({
      kind: 'invalid',
      text: '29-02-2025',
    });
  });

  it('accepts 29 February in a leap year', () => {
    expect(readDateEntry('29', '02', '2028').kind).toBe('date');
  });

  it('marks a half-filled date invalid and puts back the leading zero', () => {
    expect(readDateEntry('3', '', '2026')).toEqual({
      kind: 'invalid',
      text: '03--2026',
    });
  });

  it('marks a year outside 1900–2100 invalid', () => {
    expect(readDateEntry('01', '01', '1899').kind).toBe('invalid');
    expect(readDateEntry('01', '01', '2101').kind).toBe('invalid');
    expect(readDateEntry('01', '13', '2026').kind).toBe('invalid');
  });

  it('round-trips the invalid text through splitDateText', () => {
    expect(splitDateText('03--2026')).toEqual(['03', '', '2026']);
  });
});

describe('parseDdMmYyyy', () => {
  it('moves an out-of-range day to the last day of the month', () => {
    expect(parseDdMmYyyy('31', '02', '2026')).toEqual(day(2026, 2, 28));
  });

  it('gives null for a missing part or a two-digit year', () => {
    expect(parseDdMmYyyy('', '02', '2026')).toBeNull();
    expect(parseDdMmYyyy('01', '02', '26')).toBeNull();
  });

  it('clamps the year to 1900–2100 and the month to 1–12', () => {
    expect(clampDateParts(1500, 0, 1)).toEqual(day(1900, 1, 1));
    expect(clampDateParts(2200, 14, 40)).toEqual(day(2100, 12, 31));
  });
});

describe('day arithmetic', () => {
  it('compares days and ignores the time', () => {
    expect(compareDays(new Date(2026, 0, 5, 23), new Date(2026, 0, 5, 1))).toBe(
      0,
    );
    expect(compareDays(day(2025, 12, 31), day(2026, 1, 1))).toBe(-1);
    expect(compareDays(day(2026, 3, 1), day(2026, 2, 28))).toBe(1);
  });

  it('counts the days of February', () => {
    expect(daysInMonth(2024, 1)).toBe(29);
    expect(daysInMonth(2026, 1)).toBe(28);
    expect(daysInMonth(2100, 1)).toBe(28);
  });

  it('adds months from the first of the month, so 31 January + 1 is February', () => {
    expect(addMonths(day(2026, 1, 31), 1)).toEqual(day(2026, 2, 1));
  });

  it('keeps the pair of calendars inside 1900–2100', () => {
    expect(clampPairMonth(day(1899, 6, 1))).toEqual(day(1900, 1, 1));
    expect(clampPairMonth(day(2100, 12, 15))).toEqual(day(2100, 11, 1));
  });

  it('disables days before min and after max, and not the bounds themselves', () => {
    const min = day(2026, 3, 10);
    const max = day(2026, 3, 20);
    expect(isDayDisabled(day(2026, 3, 9), min, max)).toBe(true);
    expect(isDayDisabled(day(2026, 3, 10), min, max)).toBe(false);
    expect(isDayDisabled(day(2026, 3, 20), min, max)).toBe(false);
    expect(isDayDisabled(day(2026, 3, 21), min, max)).toBe(true);
    expect(isDayDisabled(day(1950, 1, 1), null, null)).toBe(false);
  });
});

describe('ranges', () => {
  const a = day(2026, 5, 4);
  const b = day(2026, 5, 9);

  it('starts a new range on the first pick, and orders the second', () => {
    expect(reduceRangePick({ start: null, end: null }, b)).toEqual({
      start: b,
      end: null,
    });
    expect(reduceRangePick({ start: b, end: null }, a)).toEqual({
      start: a,
      end: b,
    });
    expect(reduceRangePick({ start: a, end: b }, b)).toEqual({
      start: b,
      end: null,
    });
  });

  it('swaps the bounds when a typed start is after the end', () => {
    expect(assignRangeBound({ start: null, end: a }, 'start', b)).toEqual({
      start: a,
      end: b,
    });
    expect(assignRangeBound({ start: b, end: null }, 'end', a)).toEqual({
      start: a,
      end: b,
    });
  });

  it('finds days inside a range given in either order', () => {
    expect(isDayInRange(day(2026, 5, 6), b, a)).toBe(true);
    expect(isDayInRange(day(2026, 5, 10), a, b)).toBe(false);
    expect(isDayInRange(a, a, null)).toBe(false);
  });

  it('formats one or both bounds', () => {
    expect(formatDateRange(a, b)).toBe('04-05-2026 – 09-05-2026');
    expect(formatDateRange(null, b)).toBe('09-05-2026');
    expect(formatDateRange(null, null)).toBe('');
  });
});

describe('time', () => {
  it('formats 12- and 24-hour clocks', () => {
    expect(formatTime(new Date(2026, 0, 1, 0, 5), 'h12')).toBe('12:05 AM');
    expect(formatTime(new Date(2026, 0, 1, 12, 30), 'h12')).toBe('12:30 PM');
    expect(formatTime(new Date(2026, 0, 1, 18, 0), 'h23')).toBe('18:00');
  });

  it('converts the displayed hour and AM/PM back to 0–23', () => {
    expect(hoursFromDisplay(12, 'am', 'h12')).toBe(0);
    expect(hoursFromDisplay(12, 'pm', 'h12')).toBe(12);
    expect(hoursFromDisplay(7, 'pm', 'h12')).toBe(19);
    expect(hoursFromDisplay(30, 'am', 'h23')).toBe(23);
    expect(displayHour(0, 'h12')).toBe(12);
  });

  it('gives minute ticks every 5 minutes for small steps', () => {
    expect(minuteTicks(1)).toHaveLength(12);
    expect(minuteTicks(15)).toEqual([0, 15, 30, 45]);
  });
});

describe('getMonthGrid', () => {
  it('is 6 weeks that start on the given weekday', () => {
    const grid = getMonthGrid(day(2026, 2, 10), 1);
    expect(grid).toHaveLength(42);
    expect(grid[0].date).toEqual(day(2026, 1, 26));
    expect(grid[0].date.getDay()).toBe(1);
    expect(grid[0].inCurrentMonth).toBe(false);
    expect(grid.find((cell) => cell.iso === '2026-02-01')?.inCurrentMonth).toBe(
      true,
    );
  });

  it('starts the week on Sunday with weekStartsOn 0', () => {
    expect(startOfWeek(day(2026, 2, 4), 0)).toEqual(day(2026, 2, 1));
    expect(formatDdMmYyyy(getMonthGrid(day(2026, 2, 1), 0)[0].date)).toBe(
      '01-02-2026',
    );
  });
});

describe('addMonthsKeepDay', () => {
  it('keeps the day of the month, clamped to shorter months', () => {
    expect(addMonthsKeepDay(new Date(2026, 2, 21), 1)).toEqual(new Date(2026, 3, 21));
    expect(addMonthsKeepDay(new Date(2026, 0, 31), 1)).toEqual(new Date(2026, 1, 28));
    expect(addMonthsKeepDay(new Date(2024, 1, 29), 12)).toEqual(new Date(2025, 1, 28));
    expect(addMonthsKeepDay(new Date(2026, 2, 31), -1)).toEqual(new Date(2026, 1, 28));
  });
});
