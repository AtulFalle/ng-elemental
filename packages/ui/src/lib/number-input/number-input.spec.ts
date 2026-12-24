import {
  clampNumber,
  numberSeparators,
  parseLocaleNumber,
  roundTo,
  stepNumber,
} from './number-input';

const opts = { step: 1, min: null, max: null, precision: null };

describe('numberSeparators', () => {
  it('reads the decimal and grouping signs of a locale', () => {
    expect(numberSeparators('en-US')).toEqual({ decimal: '.', group: ',' });
    expect(numberSeparators('de-DE')).toEqual({ decimal: ',', group: '.' });
  });
});

describe('parseLocaleNumber', () => {
  it('reads plain and grouped numbers', () => {
    expect(parseLocaleNumber('42', 'en-US')).toBe(42);
    expect(parseLocaleNumber('1,234.5', 'en-US')).toBe(1234.5);
    expect(parseLocaleNumber('-0.25', 'en-US')).toBe(-0.25);
  });

  it('uses the decimal sign of the locale', () => {
    expect(parseLocaleNumber('1.234,5', 'de-DE')).toBe(1234.5);
    expect(parseLocaleNumber('0,75', 'de-DE')).toBe(0.75);
    // A space or narrow no-break space groups thousands in French.
    expect(parseLocaleNumber('1\u202F234,5', 'fr-FR')).toBe(1234.5);
  });

  it('reads the digits of the locale and ASCII digits', () => {
    expect(parseLocaleNumber('١٬٢٥٠٫٥', 'ar-EG')).toBe(1250.5);
    expect(parseLocaleNumber('1250', 'ar-EG')).toBe(1250);
  });

  it('ignores currency and percent signs and reads the Unicode minus', () => {
    expect(parseLocaleNumber('€1,299.00', 'en-GB')).toBe(1299);
    expect(parseLocaleNumber('15 %', 'en-US')).toBe(15);
    expect(parseLocaleNumber('\u221212', 'en-US')).toBe(-12);
  });

  it('returns NaN for empty or half-typed text', () => {
    expect(parseLocaleNumber('', 'en-US')).toBeNaN();
    expect(parseLocaleNumber('-', 'en-US')).toBeNaN();
    expect(parseLocaleNumber('1.2.3', 'en-US')).toBeNaN();
    expect(parseLocaleNumber('abc', 'en-US')).toBeNaN();
  });
});

describe('roundTo and clampNumber', () => {
  it('removes floating point noise', () => {
    expect(roundTo(0.1 + 0.2, 2)).toBe(0.3);
    expect(roundTo(1.005, 2)).toBe(1.01);
  });

  it('keeps a value inside the limits', () => {
    expect(clampNumber(12, 0, 10)).toBe(10);
    expect(clampNumber(-3, 0, null)).toBe(0);
    expect(clampNumber(5, null, null)).toBe(5);
  });
});

describe('stepNumber', () => {
  it('steps up and down by the step', () => {
    expect(stepNumber(4, 1, opts)).toBe(5);
    expect(stepNumber(4, -10, opts)).toBe(-6);
    expect(stepNumber(0.2, 1, { ...opts, step: 0.1 })).toBe(0.3);
  });

  it('starts from the minimum, or zero, when empty', () => {
    expect(stepNumber(null, 1, opts)).toBe(0);
    expect(stepNumber(null, 1, { ...opts, min: 5 })).toBe(5);
    expect(stepNumber(null, -1, { ...opts, min: 0, max: 99 })).toBe(99);
  });

  it('snaps a value off the grid to the next step in that direction', () => {
    expect(stepNumber(2.4, 1, opts)).toBe(3);
    expect(stepNumber(2.4, -1, opts)).toBe(2);
    expect(stepNumber(1, 1, { ...opts, min: 0.5 })).toBe(1.5);
  });

  it('stops at the limits', () => {
    expect(stepNumber(9, 10, { ...opts, min: 0, max: 10 })).toBe(10);
    expect(stepNumber(1, -10, { ...opts, min: 0, max: 10 })).toBe(0);
  });

  it('rounds to the precision', () => {
    expect(stepNumber(1.25, 1, { ...opts, step: 0.5, precision: 1 })).toBe(1.5);
  });
});
