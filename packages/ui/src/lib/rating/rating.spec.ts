import { formatRating, ratingFills } from './rating';

describe('ratingFills', () => {
  it('fills whole icons, then the fraction, then none', () => {
    expect(ratingFills(3.4, 5).map((f) => Math.round(f * 10) / 10)).toEqual([
      1, 1, 1, 0.4, 0,
    ]);
  });

  it('keeps every fill between 0 and 1', () => {
    expect(ratingFills(7, 5)).toEqual([1, 1, 1, 1, 1]);
    expect(ratingFills(-2, 3)).toEqual([0, 0, 0]);
    expect(ratingFills(Number.NaN, 2)).toEqual([0, 0]);
  });
});

describe('formatRating', () => {
  it('rounds to one decimal and drops a trailing zero', () => {
    expect(formatRating(4.25)).toBe('4.3');
    expect(formatRating(4)).toBe('4');
    expect(formatRating(3.5)).toBe('3.5');
  });
});
