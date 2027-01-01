import { meterGroupParts } from './meter-group';

describe('meterGroupParts', () => {
  it('sizes each part against max', () => {
    const { parts, total, max } = meterGroupParts(
      [
        { label: 'Photos', value: 12 },
        { label: 'Apps', value: 30 },
      ],
      100,
    );
    expect(parts.map((p) => p.percent)).toEqual([12, 30]);
    expect(total).toBe(42);
    expect(max).toBe(100);
  });

  it('uses the sum when max is not set', () => {
    const { parts, max } = meterGroupParts(
      [
        { label: 'A', value: 1 },
        { label: 'B', value: 3 },
      ],
      null,
    );
    expect(parts.map((p) => p.percent)).toEqual([25, 75]);
    expect(max).toBe(4);
  });

  it('never runs past the end when the values add up to more than max', () => {
    const { parts, total, max } = meterGroupParts(
      [
        { label: 'A', value: 60 },
        { label: 'B', value: 60 },
      ],
      100,
    );
    expect(parts.map((p) => p.percent)).toEqual([50, 50]);
    expect(total).toBe(120);
    expect(max).toBe(100);
  });

  it('counts negative and missing values as 0', () => {
    const { parts, total } = meterGroupParts(
      [
        { label: 'A', value: -5 },
        { label: 'B', value: Number.NaN },
        { label: 'C', value: 10 },
      ],
      20,
    );
    expect(parts.map((p) => p.value)).toEqual([0, 0, 10]);
    expect(total).toBe(10);
  });

  it('gives chart colours in order, and a role when one is set', () => {
    const { parts } = meterGroupParts(
      [
        { label: 'A', value: 1 },
        { label: 'B', value: 1, color: 'warning' },
        { label: 'C', value: 1 },
      ],
      null,
    );
    expect(parts.map((p) => p.color)).toEqual([
      'var(--el-color-chart-1)',
      'var(--el-color-warning)',
      'var(--el-color-chart-3)',
    ]);
  });

  it('draws nothing for no values', () => {
    const { parts, total, max } = meterGroupParts([], null);
    expect(parts).toEqual([]);
    expect(total).toBe(0);
    expect(max).toBe(0);
  });
});
