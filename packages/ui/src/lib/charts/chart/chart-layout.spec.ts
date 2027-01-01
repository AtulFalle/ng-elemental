import { chartValue, optionalNumber, sameRange, stackedAttribute } from './chart-layout';

describe('stackedAttribute', () => {
  it('keeps expand and reads anything else as a boolean attribute', () => {
    expect(stackedAttribute('expand')).toBe('expand');
    expect(stackedAttribute('')).toBe(true);
    expect(stackedAttribute(true)).toBe(true);
    expect(stackedAttribute('false')).toBe(false);
    expect(stackedAttribute(false)).toBe(false);
  });
});

describe('optionalNumber', () => {
  it('reads empty values as undefined', () => {
    expect(optionalNumber(undefined)).toBeUndefined();
    expect(optionalNumber(null)).toBeUndefined();
    expect(optionalNumber('')).toBeUndefined();
  });

  it('reads numbers and numeric text', () => {
    expect(optionalNumber(0)).toBe(0);
    expect(optionalNumber('12.5')).toBe(12.5);
  });
});

describe('sameRange', () => {
  it('compares dates by their time', () => {
    expect(
      sameRange(
        { from: new Date(2026, 0, 1), to: new Date(2026, 0, 31) },
        { from: new Date(2026, 0, 1), to: new Date(2026, 0, 31) },
      ),
    ).toBe(true);
    expect(
      sameRange(
        { from: new Date(2026, 0, 1), to: new Date(2026, 0, 31) },
        { from: new Date(2026, 0, 2), to: new Date(2026, 0, 31) },
      ),
    ).toBe(false);
  });

  it('treats null and undefined as no range', () => {
    expect(sameRange(null, undefined)).toBe(true);
    expect(sameRange(null, { from: 1, to: 2 })).toBe(false);
  });
});

describe('chartValue', () => {
  it('reads finite numbers and nothing else', () => {
    const row = { a: 4, b: 0, c: -2.5, d: '4', e: null, f: Number.NaN, g: Infinity };
    expect(chartValue(row, 'a')).toBe(4);
    expect(chartValue(row, 'b')).toBe(0);
    expect(chartValue(row, 'c')).toBe(-2.5);
    expect(chartValue(row, 'd')).toBeNull();
    expect(chartValue(row, 'e')).toBeNull();
    expect(chartValue(row, 'f')).toBeNull();
    expect(chartValue(row, 'g')).toBeNull();
    expect(chartValue(row, 'missing')).toBeNull();
  });
});
