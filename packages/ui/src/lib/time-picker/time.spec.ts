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
} from './time';

const at = (h: number, m: number, s = 0) => h * 3600 + m * 60 + s;

describe('parseTimeValue and toTimeValue', () => {
  it('reads HH:mm and HH:mm:ss', () => {
    expect(parseTimeValue('14:30')).toBe(at(14, 30));
    expect(parseTimeValue('08:05:09')).toBe(at(8, 5, 9));
    expect(parseTimeValue('9:00')).toBe(at(9, 0));
  });

  it('rejects anything else', () => {
    expect(parseTimeValue('24:00')).toBeNull();
    expect(parseTimeValue('12:60')).toBeNull();
    expect(parseTimeValue('2:30 PM')).toBeNull();
    expect(parseTimeValue('')).toBeNull();
    expect(parseTimeValue(null)).toBeNull();
  });

  it('writes the value with or without seconds', () => {
    expect(toTimeValue(at(9, 5))).toBe('09:05');
    expect(toTimeValue(at(23, 59, 7), true)).toBe('23:59:07');
  });
});

describe('formatTimeText', () => {
  it('writes 24-hour and 12-hour text', () => {
    expect(formatTimeText(at(14, 30), 24)).toBe('14:30');
    expect(formatTimeText(at(14, 30), 12)).toBe('02:30 PM');
    expect(formatTimeText(at(0, 15), 12)).toBe('12:15 AM');
    expect(formatTimeText(at(12, 0), 12)).toBe('12:00 PM');
    expect(formatTimeText(at(9, 0, 30), 12, true)).toBe('09:00:30 AM');
  });
});

describe('readTypedTime', () => {
  it('reads separators and compact digits', () => {
    expect(readTypedTime('14:30')).toBe(at(14, 30));
    expect(readTypedTime('14.30')).toBe(at(14, 30));
    expect(readTypedTime('1430')).toBe(at(14, 30));
    expect(readTypedTime('930')).toBe(at(9, 30));
    expect(readTypedTime('9')).toBe(at(9, 0));
    expect(readTypedTime('143015')).toBe(at(14, 30, 15));
    expect(readTypedTime('14:30:15')).toBe(at(14, 30, 15));
  });

  it('reads AM and PM', () => {
    expect(readTypedTime('2:30 pm')).toBe(at(14, 30));
    expect(readTypedTime('2PM')).toBe(at(14, 0));
    expect(readTypedTime('12:10 am')).toBe(at(0, 10));
    expect(readTypedTime('12 p.m.')).toBe(at(12, 0));
    expect(readTypedTime('02:30 PM')).toBe(at(14, 30));
  });

  it('tells empty text from text that is not a time', () => {
    expect(readTypedTime('  ')).toBe('empty');
    expect(readTypedTime('25:00')).toBeNull();
    expect(readTypedTime('13 pm')).toBeNull();
    expect(readTypedTime('noon')).toBeNull();
    expect(readTypedTime('14:3')).toBeNull();
  });
});

describe('segments', () => {
  it('finds the segment at the caret', () => {
    expect(segmentAt('14:30', 0)).toBe('hours');
    expect(segmentAt('14:30', 2)).toBe('hours');
    expect(segmentAt('14:30', 3)).toBe('minutes');
    expect(segmentAt('14:30:15', 7)).toBe('seconds');
    expect(segmentAt('02:30 PM', 7)).toBe('period');
  });

  it('gives the range of a segment', () => {
    expect(segmentRange('02:30 PM', 'minutes')).toEqual([3, 5]);
    expect(segmentRange('02:30 PM', 'period')).toEqual([6, 8]);
  });

  it('steps one segment and wraps inside it', () => {
    expect(stepSegment(at(23, 30), 'hours', 1)).toBe(at(0, 30));
    expect(stepSegment(at(14, 59), 'minutes', 1)).toBe(at(14, 0));
    expect(stepSegment(at(14, 0, 0), 'seconds', -1)).toBe(at(14, 0, 59));
    expect(stepSegment(at(9, 15), 'period', 1)).toBe(at(21, 15));
    expect(stepSegment(at(21, 15), 'period', -1)).toBe(at(9, 15));
  });
});

describe('buildTimeOptions', () => {
  it('lists the day in steps and disables times outside the range', () => {
    const options = buildTimeOptions({
      stepMinutes: 30,
      min: at(8, 0),
      max: at(18, 0),
      hourCycle: 24,
    });
    expect(options).toHaveLength(48);
    expect(options[16]).toEqual({ seconds: at(8, 0), label: '08:00', disabled: false });
    expect(options[15].disabled).toBe(true);
    expect(options[36].disabled).toBe(false);
    expect(options[37].disabled).toBe(true);
  });

  it('treats a step below one minute as one', () => {
    expect(
      buildTimeOptions({ stepMinutes: 0, min: null, max: null, hourCycle: 12 }),
    ).toHaveLength(1440);
  });

  it('checks a range', () => {
    expect(isTimeInRange(at(7, 59), at(8, 0), null)).toBe(false);
    expect(isTimeInRange(at(18, 0), null, at(18, 0))).toBe(true);
  });
});

describe('localeHourCycle', () => {
  it('follows the locale', () => {
    expect(localeHourCycle('en-US')).toBe(12);
    expect(localeHourCycle('de-DE')).toBe(24);
  });
});
