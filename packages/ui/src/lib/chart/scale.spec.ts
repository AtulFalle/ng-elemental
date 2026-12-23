import {
  bandIndexAt,
  bandScale,
  barPath,
  chartColor,
  linearScale,
  linePath,
  niceDomain,
  niceStep,
  niceTicks,
  tickCountFor,
  tickLabelStep,
  valueExtent,
} from './scale';

describe('niceStep', () => {
  it('rounds to 1, 2 or 5 times a power of ten', () => {
    expect(niceStep(100, 5)).toBe(20);
    expect(niceStep(4200, 4)).toBe(2000);
    expect(niceStep(7, 5)).toBe(2);
    expect(niceStep(0.9, 4)).toBe(0.5);
    expect(niceStep(31, 4)).toBe(10);
  });

  it('falls back to 1 for an empty span', () => {
    expect(niceStep(0, 5)).toBe(1);
    expect(niceStep(Number.NaN, 5)).toBe(1);
  });
});

describe('niceDomain', () => {
  it('widens to whole steps', () => {
    expect(niceDomain(0, 4280, 4)).toEqual([0, 6000]);
    expect(niceDomain(0, 97, 5)).toEqual([0, 100]);
    expect(niceDomain(-130, 410, 5)).toEqual([-200, 600]);
  });

  it('opens an empty span from zero', () => {
    expect(niceDomain(0, 0)).toEqual([0, 1]);
    expect(niceDomain(40, 40, 4)).toEqual([0, 40]);
    expect(niceDomain(-8, -8, 4)).toEqual([-8, 0]);
  });

  it('accepts min and max in either order', () => {
    expect(niceDomain(97, 0, 5)).toEqual([0, 100]);
  });
});

describe('niceTicks', () => {
  it('returns round values from the domain start to its end', () => {
    expect(niceTicks(0, 97, 5)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(niceTicks(0, 4280, 4)).toEqual([0, 2000, 4000, 6000]);
  });

  it('has no float noise on decimal steps', () => {
    expect(niceTicks(0, 0.7, 4)).toEqual([0, 0.2, 0.4, 0.6, 0.8]);
    expect(niceTicks(0.1, 0.3, 2)).toEqual([0.1, 0.2, 0.3]);
  });

  it('crosses zero for negative values', () => {
    expect(niceTicks(-130, 410, 5)).toEqual([-200, 0, 200, 400, 600]);
    expect(niceTicks(-130, 410, 8)).toEqual([
      -200, -100, 0, 100, 200, 300, 400, 500,
    ]);
  });
});

describe('linearScale', () => {
  it('maps the domain onto the range, including an inverted range', () => {
    const y = linearScale([0, 100], [200, 0]);
    expect(y(0)).toBe(200);
    expect(y(100)).toBe(0);
    expect(y(25)).toBe(150);
  });

  it('maps everything to the range start when the domain is empty', () => {
    expect(linearScale([5, 5], [0, 10])(5)).toBe(0);
  });
});

describe('bandScale', () => {
  it('splits the range into equal bands with gaps', () => {
    const bands = bandScale(4, [0, 400], 0.2, 0.1);
    expect(bands).toHaveLength(4);
    const step = 400 / (4 - 0.2 + 0.2);
    expect(bands[0].start).toBeCloseTo(step * 0.1);
    expect(bands[0].width).toBeCloseTo(step * 0.8);
    expect(bands[1].start - bands[0].start).toBeCloseTo(step);
    expect(bands[3].start + bands[3].width).toBeCloseTo(400 - step * 0.1);
    expect(bands[2].centre).toBeCloseTo(bands[2].start + bands[2].width / 2);
  });

  it('returns no bands for no categories', () => {
    expect(bandScale(0, [0, 100])).toEqual([]);
  });
});

describe('bandIndexAt', () => {
  it('finds the slot under a position and clamps to the ends', () => {
    expect(bandIndexAt(0, 4, [0, 400])).toBe(0);
    expect(bandIndexAt(150, 4, [0, 400])).toBe(1);
    expect(bandIndexAt(399, 4, [0, 400])).toBe(3);
    expect(bandIndexAt(-20, 4, [0, 400])).toBe(0);
    expect(bandIndexAt(900, 4, [0, 400])).toBe(3);
    expect(bandIndexAt(10, 0, [0, 400])).toBe(-1);
  });
});

describe('tickLabelStep', () => {
  it('keeps every label when they fit', () => {
    expect(tickLabelStep(12, 960, 30)).toBe(1);
  });

  it('skips labels on a narrow axis', () => {
    // 12 months on 260 px: 21.7 px a slot, labels 28 px + 8 px gap.
    expect(tickLabelStep(12, 260, 28)).toBe(2);
    expect(tickLabelStep(31, 260, 40)).toBe(6);
  });

  it('returns 1 when nothing can be measured', () => {
    expect(tickLabelStep(12, 0, 30)).toBe(1);
    expect(tickLabelStep(1, 100, 300)).toBe(1);
  });
});

describe('valueExtent', () => {
  it('reads finite numbers under the given keys only', () => {
    const rows = [
      { month: 'Jan', paid: 4200, overdue: 300 },
      { month: 'Feb', paid: null, overdue: -50 },
      { month: 'Mar', paid: Number.NaN, overdue: 610, notes: 9000 },
    ];
    expect(valueExtent(rows, ['paid', 'overdue'])).toEqual([-50, 4200]);
  });

  it('is null when there are no numbers', () => {
    expect(valueExtent([{ paid: null }], ['paid'])).toBeNull();
    expect(valueExtent([], ['paid'])).toBeNull();
  });
});

describe('tickCountFor', () => {
  it('fits about one step per 56 px, never fewer than 2', () => {
    expect(tickCountFor(240)).toBe(4);
    expect(tickCountFor(60)).toBe(2);
  });
});

describe('chartColor', () => {
  it('uses the eight chart tokens in order', () => {
    expect(chartColor(0)).toBe('var(--el-color-chart-1)');
    expect(chartColor(7)).toBe('var(--el-color-chart-8)');
    expect(chartColor(8)).toBe('var(--el-color-chart-1)');
  });
});

describe('barPath', () => {
  it('rounds the top of a bar going up and keeps the base square', () => {
    expect(barPath(10, 20, 100, 40, 4)).toBe(
      'M10,100V44Q10,40 14,40H26Q30,40 30,44V100Z',
    );
  });

  it('rounds the bottom of a bar going down', () => {
    expect(barPath(10, 20, 50, 90, 4)).toBe(
      'M10,50V86Q10,90 14,90H26Q30,90 30,86V50Z',
    );
  });

  it('shrinks the radius for thin or short bars and skips empty ones', () => {
    expect(barPath(0, 4, 10, 8, 4)).toBe('M0,10V10Q0,8 2,8H2Q4,8 4,10V10Z');
    expect(barPath(0, 20, 50, 50)).toBe('');
    expect(barPath(0, 0, 50, 10)).toBe('');
  });
});

describe('linePath', () => {
  it('joins points and breaks at null', () => {
    expect(
      linePath([
        { x: 0, y: 10 },
        { x: 10, y: 5.556 },
        null,
        { x: 30, y: 2 },
        { x: 40, y: 1 },
      ]),
    ).toBe('M0,10L10,5.56M30,2L40,1');
    expect(linePath([])).toBe('');
  });
});
