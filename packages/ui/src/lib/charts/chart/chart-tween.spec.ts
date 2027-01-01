import { easeOut, parseDuration, sameRows, tweenDomain, tweenRows } from './chart-tween';

describe('sameRows', () => {
  const a = [
    { month: 'Jan', paid: 1 },
    { month: 'Feb', paid: 2 },
  ];

  it('is true for new rows with the same x values in the same order', () => {
    const b = [
      { month: 'Jan', paid: 5 },
      { month: 'Feb', paid: 6 },
    ];
    expect(sameRows(a, b, 'month')).toBe(true);
  });

  it('is false for the same array, a different length, no rows or another order', () => {
    expect(sameRows(a, a, 'month')).toBe(false);
    expect(sameRows(a, [{ month: 'Jan', paid: 5 }], 'month')).toBe(false);
    expect(sameRows([], [], 'month')).toBe(false);
    expect(
      sameRows(a, [{ month: 'Feb', paid: 2 }, { month: 'Jan', paid: 1 }], 'month'),
    ).toBe(false);
  });
});

describe('tweenRows', () => {
  const from = [{ month: 'Jan', paid: 100, note: 'a', gone: 4 }];
  const to = [{ month: 'Jan', paid: 200, note: 'b', fresh: 8 }];

  it('moves numbers that are finite on both sides', () => {
    expect(tweenRows(from, to, 0.25, 'month')[0]['paid']).toBe(125);
    expect(tweenRows(from, to, 1, 'month')[0]['paid']).toBe(200);
  });

  it('takes the new value at once for text, new keys and the x key', () => {
    const [row] = tweenRows(from, to, 0.5, 'month');
    expect(row['note']).toBe('b');
    expect(row['fresh']).toBe(8);
    expect(row['month']).toBe('Jan');
    expect('gone' in row).toBe(false);
  });

  it('does not move a value that is not finite on one side', () => {
    const [row] = tweenRows([{ x: 'a', v: Number.NaN }], [{ x: 'a', v: 10 }], 0.5, 'x');
    expect(row['v']).toBe(10);
  });
});

describe('tweenDomain', () => {
  it('mixes a linear range', () => {
    expect(tweenDomain([0, 100], [0, 200], 0.5, false)).toEqual([0, 150]);
  });

  it('mixes a log range in powers of ten', () => {
    const [low, high] = tweenDomain([1, 100], [1, 10000], 0.5, true);
    expect(low).toBeCloseTo(1);
    expect(high).toBeCloseTo(1000);
  });

  it('falls back to linear when a log range has a value at or below zero', () => {
    expect(tweenDomain([0, 100], [0, 300], 0.5, true)).toEqual([0, 200]);
  });
});

describe('easeOut', () => {
  it('starts at 0, ends at 1 and is past the midpoint halfway', () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(easeOut(0.5)).toBe(0.875);
  });
});

describe('parseDuration', () => {
  it('reads milliseconds, seconds and bare numbers', () => {
    expect(parseDuration('700ms')).toBe(700);
    expect(parseDuration(' 0.7s ')).toBe(700);
    expect(parseDuration('250')).toBe(250);
  });

  it('returns null for text that is not a number', () => {
    expect(parseDuration('')).toBeNull();
    expect(parseDuration('fast')).toBeNull();
  });
});
