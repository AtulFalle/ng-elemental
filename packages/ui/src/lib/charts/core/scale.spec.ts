import {
  areaPath,
  bandIndexAt,
  bandScale,
  barPath,
  barPathH,
  indexRange,
  panIndexes,
  rangeIndexes,
  zoomIndexes,
  logDomain,
  logScale,
  logTicks,
  chartColor,
  linearScale,
  linePath,
  placeLabels,
  nearestIndex,
  niceDomain,
  niceStep,
  niceTicks,
  stackExtent,
  stackValues,
  tickCountFor,
  tickLabelStep,
  timeTicks,
  toTime,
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
    expect(barPath(0, 20, 50, 30, 0)).toBe('M0,50V30H20V50Z');
    expect(barPath(0, 20, 50, 50)).toBe('');
    expect(barPath(0, 0, 50, 10)).toBe('');
  });
});

describe('barPathH', () => {
  it('rounds the far end of a bar going right and keeps the base square', () => {
    expect(barPathH(10, 20, 0, 60, 4)).toBe(
      'M0,10H56Q60,10 60,14V26Q60,30 56,30H0Z',
    );
  });

  it('rounds the start of a bar going left from zero', () => {
    expect(barPathH(10, 20, 50, 20, 4)).toBe(
      'M50,10H24Q20,10 20,14V26Q20,30 24,30H50Z',
    );
  });

  it('draws square ends with no radius and skips empty bars', () => {
    expect(barPathH(0, 10, 0, 30, 0)).toBe('M0,0H30V10H0Z');
    expect(barPathH(0, 10, 20, 20)).toBe('');
    expect(barPathH(0, 0, 0, 20)).toBe('');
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

describe('areaPath', () => {
  it('closes the area along the bottom and breaks at null', () => {
    expect(
      areaPath(
        [{ x: 0, y: 2 }, { x: 10, y: 4 }, null, { x: 30, y: 1 }],
        [{ x: 0, y: 10 }, { x: 10, y: 10 }, { x: 20, y: 10 }, { x: 30, y: 10 }],
      ),
    ).toBe('M0,2L10,4L10,10L0,10ZM30,1L30,10Z');
    expect(areaPath([], [])).toBe('');
  });
});

describe('stackValues', () => {
  it('stacks positives up and negatives down, skipping missing values', () => {
    const stacks = stackValues(
      [
        { a: 2, b: 3, c: -1 },
        { a: null, b: 4, c: -2 },
      ],
      ['a', 'b', 'c'],
    );
    expect(stacks).toEqual([
      [[0, 2], [2, 5], [0, -1]],
      [null, [0, 4], [0, -2]],
    ]);
    expect(stackExtent(stacks)).toEqual([-2, 5]);
    expect(stackExtent([[null]])).toBeNull();
  });
});

describe('nearestIndex', () => {
  it('finds the closest position', () => {
    const xs = [0, 10, 20, 30];
    expect(nearestIndex(xs, -5)).toBe(0);
    expect(nearestIndex(xs, 14)).toBe(1);
    expect(nearestIndex(xs, 16)).toBe(2);
    expect(nearestIndex(xs, 99)).toBe(3);
    expect(nearestIndex([], 4)).toBe(-1);
  });
});

describe('toTime', () => {
  it('reads dates, timestamps and date strings', () => {
    expect(toTime(new Date(5))).toBe(5);
    expect(toTime(42)).toBe(42);
    expect(toTime('2026-03-01T00:00:00Z')).toBe(Date.UTC(2026, 2, 1));
    expect(toTime('')).toBeNaN();
    expect(toTime(null)).toBeNaN();
  });

  it('reads a date-only string as local midnight in any time zone', () => {
    expect(toTime('2026-03-01')).toBe(new Date(2026, 2, 1).getTime());
    expect(new Date(toTime('2026-03-01')).getDate()).toBe(1);
    expect(toTime('2026-02-30')).toBeNaN();
    expect(toTime('2026-13-01')).toBeNaN();
  });
});

describe('timeTicks', () => {
  it('steps down to a finer unit when the coarse one has fewer than two ticks', () => {
    // 2 to 31 March with room for two labels: no first of a month inside, so days or weeks.
    const { ticks, unit } = timeTicks(new Date(2026, 2, 2).getTime(), new Date(2026, 2, 31).getTime(), 2);
    expect(ticks.length).toBeGreaterThanOrEqual(2);
    expect(unit).toBe('day');
  });

  it('puts day ticks on local midnights', () => {
    const start = new Date(2026, 2, 1, 9).getTime();
    const end = new Date(2026, 2, 5, 18).getTime();
    const { ticks, unit } = timeTicks(start, end, 5);
    expect(unit).toBe('day');
    expect(ticks.map((t) => new Date(t).getDate())).toEqual([2, 3, 4, 5]);
    expect(ticks.every((t) => new Date(t).getHours() === 0)).toBe(true);
  });

  it('puts month ticks on the first of the month', () => {
    const start = new Date(2026, 0, 1).getTime();
    const end = new Date(2026, 11, 31).getTime();
    const { ticks, unit } = timeTicks(start, end, 5);
    expect(unit).toBe('month');
    expect(ticks.map((t) => new Date(t).getMonth())).toEqual([0, 3, 6, 9]);
    expect(ticks.every((t) => new Date(t).getDate() === 1)).toBe(true);
  });

  it('uses hours for a day and years for a decade', () => {
    const day = timeTicks(
      new Date(2026, 2, 1, 0).getTime(),
      new Date(2026, 2, 1, 23).getTime(),
      6,
    );
    expect(day.unit).toBe('hour');
    expect(day.ticks.map((t) => new Date(t).getHours())).toEqual([0, 6, 12, 18]);
    const decade = timeTicks(
      new Date(2015, 5, 1).getTime(),
      new Date(2026, 5, 1).getTime(),
      6,
    );
    expect(decade.unit).toBe('year');
    expect(decade.ticks.map((t) => new Date(t).getFullYear())).toEqual([
      2016, 2018, 2020, 2022, 2024, 2026,
    ]);
  });

  describe('local clock changes', () => {
    function inTimeZone(zone: string, run: () => void): void {
      const previous = process.env['TZ'];
      process.env['TZ'] = zone;
      try {
        run();
      } finally {
        if (previous === undefined) {
          delete process.env['TZ'];
        } else {
          process.env['TZ'] = previous;
        }
      }
    }

    function localHour(tick: number): string {
      const date = new Date(tick);
      return `${date.getDate()} ${date.getHours()}:${date.getMinutes()}`;
    }

    it('keeps six-hour ticks aligned across both New York clock changes', () => {
      inTimeZone('America/New_York', () => {
        const spring = timeTicks(
          new Date(2026, 2, 7, 12).getTime(),
          new Date(2026, 2, 9, 12).getTime(),
          8,
        );
        expect(spring.unit).toBe('hour');
        expect(spring.ticks.map(localHour)).toEqual([
          '7 12:0',
          '7 18:0',
          '8 0:0',
          '8 6:0',
          '8 12:0',
          '8 18:0',
          '9 0:0',
          '9 6:0',
          '9 12:0',
        ]);

        const autumn = timeTicks(
          new Date(2026, 9, 31, 12).getTime(),
          new Date(2026, 10, 2, 12).getTime(),
          9,
        );
        expect(autumn.unit).toBe('hour');
        expect(autumn.ticks.map(localHour)).toEqual([
          '31 12:0',
          '31 18:0',
          '1 0:0',
          '1 6:0',
          '1 12:0',
          '1 18:0',
          '2 0:0',
          '2 6:0',
          '2 12:0',
        ]);
      });
    });

    it('skips nonexistent spring hours and the duplicate autumn hour', () => {
      inTimeZone('America/New_York', () => {
        const spring = timeTicks(
          new Date(2026, 2, 8).getTime(),
          new Date(2026, 2, 8, 4).getTime(),
          4,
        );
        expect(spring.unit).toBe('hour');
        expect(spring.ticks.map(localHour)).toEqual([
          '8 0:0',
          '8 1:0',
          '8 3:0',
          '8 4:0',
        ]);

        const autumn = timeTicks(
          new Date(2026, 10, 1).getTime(),
          new Date(2026, 10, 1, 4).getTime(),
          5,
        );
        expect(autumn.unit).toBe('hour');
        expect(autumn.ticks.map(localHour)).toEqual([
          '1 0:0',
          '1 1:0',
          '1 2:0',
          '1 3:0',
          '1 4:0',
        ]);
        expect(autumn.ticks).toEqual(
          [...new Set(autumn.ticks)].sort((a, b) => a - b),
        );
      });
    });

    it('keeps three-hour ticks aligned from unaligned and reversed bounds', () => {
      inTimeZone('America/New_York', () => {
        const ranges = [
          [new Date(2026, 2, 7, 22, 17), new Date(2026, 2, 8, 18, 50), 7, '8'],
          [
            new Date(2026, 9, 31, 22, 17),
            new Date(2026, 10, 1, 18, 50),
            8,
            '1',
          ],
        ] as const;
        for (const [from, to, count, day] of ranges) {
          const start = from.getTime();
          const end = to.getTime();
          const result = timeTicks(start, end, count);
          expect(result.unit).toBe('hour');
          expect(result.ticks.map(localHour)).toEqual(
            [0, 3, 6, 9, 12, 15, 18].map((hour) => `${day} ${hour}:0`),
          );
          expect(
            result.ticks.every((tick) => tick >= start && tick <= end),
          ).toBe(true);
          expect(timeTicks(end, start, count)).toEqual(result);
        }
      });
    });

    it('includes the repeated hour when the domain starts at its later occurrence', () => {
      inTimeZone('America/New_York', () => {
        const start = Date.parse('2026-11-01T01:00:00-05:00');
        const end = new Date(2026, 10, 1, 4).getTime();
        const { ticks, unit } = timeTicks(start, end, 3);
        expect(unit).toBe('hour');
        expect(ticks[0]).toBe(start);
        expect(ticks.map(localHour)).toEqual([
          '1 1:0',
          '1 2:0',
          '1 3:0',
          '1 4:0',
        ]);
      });
    });

    it('uses a later repeated hour when the earlier one is outside the domain', () => {
      inTimeZone('America/New_York', () => {
        const start = Date.parse('2026-11-01T01:30:00-04:00');
        const end = Date.parse('2026-11-01T04:00:00-05:00');
        const result = timeTicks(start, end, 4);
        expect(result.unit).toBe('hour');
        expect(result.ticks).toEqual([
          Date.parse('2026-11-01T01:00:00-05:00'),
          Date.parse('2026-11-01T02:00:00-05:00'),
          Date.parse('2026-11-01T03:00:00-05:00'),
          end,
        ]);
      });
    });

    it('looks back far enough across a two-hour rollback', () => {
      inTimeZone('Antarctica/Troll', () => {
        const start = Date.parse('2026-10-25T02:30:00+02:00');
        const end = Date.parse('2026-10-25T04:00:00+00:00');
        const result = timeTicks(start, end, 4);
        expect(result.unit).toBe('hour');
        expect(result.ticks).toEqual([
          Date.parse('2026-10-25T01:00:00+00:00'),
          Date.parse('2026-10-25T02:00:00+00:00'),
          Date.parse('2026-10-25T03:00:00+00:00'),
          end,
        ]);
      });
    });

    it('orders earlier and later occurrences by actual time through a rollback', () => {
      inTimeZone('Antarctica/Troll', () => {
        const start = Date.parse('2026-10-25T02:00:00+02:00');
        const end = Date.parse('2026-10-25T04:00:00+00:00');
        const result = timeTicks(start, end, 4);
        expect(result.unit).toBe('hour');
        expect(result.ticks).toEqual([
          start,
          Date.parse('2026-10-25T01:00:00+00:00'),
          Date.parse('2026-10-25T03:00:00+00:00'),
          end,
        ]);
      });
    });

    it('recovers a later occurrence when the domain starts within the rolled-back interval', () => {
      inTimeZone('Antarctica/Troll', () => {
        const start = Date.parse('2026-10-25T01:15:00+00:00');
        const end = Date.parse('2026-10-25T04:00:00+00:00');
        const result = timeTicks(start, end, 3);
        expect(result.unit).toBe('hour');
        expect(result.ticks).toEqual([
          Date.parse('2026-10-25T02:00:00+00:00'),
          Date.parse('2026-10-25T03:00:00+00:00'),
          end,
        ]);
      });
    });

    it('keeps the in-range occurrence in a fractional-offset timezone', () => {
      inTimeZone('Pacific/Chatham', () => {
        const start = Date.parse('2026-04-05T03:30:00+13:45');
        const end = Date.parse('2026-04-05T06:00:00+12:45');
        const result = timeTicks(start, end, 4);
        expect(result.unit).toBe('hour');
        expect(result.ticks).toEqual([
          Date.parse('2026-04-05T03:00:00+12:45'),
          Date.parse('2026-04-05T04:00:00+12:45'),
          Date.parse('2026-04-05T05:00:00+12:45'),
          end,
        ]);
      });
    });

    it('stays on whole hours through a half-hour clock change', () => {
      inTimeZone('Australia/Lord_Howe', () => {
        const { ticks, unit } = timeTicks(
          new Date(2026, 9, 4).getTime(),
          new Date(2026, 9, 4, 5).getTime(),
          5,
        );
        expect(unit).toBe('hour');
        expect(ticks.map(localHour)).toEqual([
          '4 0:0',
          '4 1:0',
          '4 3:0',
          '4 4:0',
          '4 5:0',
        ]);
      });
    });
  });

  it('handles one point and bad input', () => {
    expect(timeTicks(5, 5).ticks).toEqual([5]);
    expect(timeTicks(NaN, 5).ticks).toEqual([]);
  });
});

describe('curves', () => {
  const points = [
    { x: 0, y: 80 },
    { x: 50, y: 60 },
    { x: 100, y: 70 },
    { x: 150, y: 10 },
    { x: 200, y: 12 },
    { x: 250, y: 90 },
  ];

  /** Points along each cubic of a path made of `C` commands. */
  function sampleCubics(d: string): { from: number; to: number; ys: number[] }[] {
    const start = /^M([\d.-]+),([\d.-]+)/.exec(d);
    let [px, py] = [Number(start?.[1]), Number(start?.[2])];
    const out: { from: number; to: number; ys: number[] }[] = [];
    for (const m of d.matchAll(/C([\d.-]+),([\d.-]+) ([\d.-]+),([\d.-]+) ([\d.-]+),([\d.-]+)/g)) {
      const [, , y1, , y2, x3, y3] = m.map(Number);
      const ys: number[] = [];
      for (let t = 0; t <= 1; t += 0.02) {
        const u = 1 - t;
        ys.push(u * u * u * py + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3);
      }
      out.push({ from: py, to: y3, ys });
      [px, py] = [x3, y3];
    }
    expect(px).toBe(250);
    return out;
  }

  it('draws the same straight path as before by default', () => {
    expect(linePath(points)).toBe(linePath(points, 'linear', 'gap'));
    expect(linePath([{ x: 0, y: 1 }, { x: 10, y: 2 }])).toBe('M0,1L10,2');
  });

  it('never goes above or below the points on either side with monotone', () => {
    const segments = sampleCubics(linePath(points, 'monotone'));
    expect(segments).toHaveLength(points.length - 1);
    for (const { from, to, ys } of segments) {
      const lo = Math.min(from, to) - 1e-6;
      const hi = Math.max(from, to) + 1e-6;
      for (const y of ys) {
        expect(y).toBeGreaterThanOrEqual(lo);
        expect(y).toBeLessThanOrEqual(hi);
      }
    }
  });

  it('draws steps that change halfway, before or after', () => {
    const two = [
      { x: 0, y: 10 },
      { x: 20, y: 30 },
    ];
    expect(linePath(two, 'step')).toBe('M0,10H10V30H20');
    expect(linePath(two, 'step-before')).toBe('M0,10V30H20');
    expect(linePath(two, 'step-after')).toBe('M0,10H20V30');
  });

  it('breaks at a missing point, or joins the points either side with connect', () => {
    const gappy = [{ x: 0, y: 1 }, null, { x: 20, y: 3 }];
    expect(linePath(gappy)).toBe('M0,1M20,3');
    expect(linePath(gappy, 'linear', 'connect')).toBe('M0,1L20,3');
    const bottom = [{ x: 0, y: 9 }, { x: 10, y: 9 }, { x: 20, y: 9 }];
    expect(areaPath(gappy, bottom, 'linear', 'connect')).toBe('M0,1L20,3L20,9L0,9Z');
  });

  it('draws the lower edge of a stepped area as the same steps', () => {
    const top = [{ x: 0, y: 1 }, { x: 10, y: 2 }];
    const bottom = [{ x: 0, y: 5 }, { x: 10, y: 6 }];
    expect(areaPath(top, bottom, 'step-after')).toBe('M0,1H10V2L10,6V5H0Z');
  });
});

describe('stackValues with expand', () => {
  it('turns each row into shares that add up to 1', () => {
    const stacks = stackValues(
      [
        { a: 30, b: 10 },
        { a: 0, b: 0 },
      ],
      ['a', 'b'],
      true,
    );
    expect(stacks[0]).toEqual([
      [0, 0.75],
      [0.75, 1],
    ]);
    expect(stacks[1]).toEqual([
      [0, 0],
      [0, 0],
    ]);
  });
});

describe('placeLabels', () => {
  it('keeps the higher priority label when two would overlap', () => {
    const placed = placeLabels(
      [
        { x: 100, y: 50, text: '1,200', priority: 0 },
        { x: 110, y: 52, text: '1,240', priority: 1 },
        { x: 300, y: 50, text: '900', priority: 0 },
      ],
      400,
    );
    expect(placed.map((label) => label.text)).toEqual(['1,240', '900']);
  });

  it('puts a label under its point near the top of the plot', () => {
    const [label] = placeLabels([{ x: 100, y: 4, text: '52', priority: 0 }], 400);
    expect(label.top).toBeGreaterThan(4);
  });
});

describe('log scale', () => {
  it('rounds the domain out to powers of ten', () => {
    expect(logDomain(3, 4200)).toEqual([1, 10000]);
    expect(logDomain(10, 10)).toEqual([10, 100]);
  });

  it('places each power of ten an equal step apart', () => {
    const y = logScale([1, 1000], [300, 0]);
    expect(y(1)).toBe(300);
    expect(y(10)).toBeCloseTo(200);
    expect(y(100)).toBeCloseTo(100);
    expect(y(1000)).toBeCloseTo(0);
    expect(y(0)).toBe(300);
  });

  it('ticks at powers of ten, with 2 and 5 when there are few decades', () => {
    expect(logTicks(1, 100000, 4)).toEqual([1, 10, 100, 1000, 10000, 100000]);
    expect(logTicks(1, 100, 5)).toEqual([1, 2, 5, 10, 20, 50, 100]);
  });
});

describe('rangeIndexes', () => {
  const day = 86_400_000;
  const times = Array.from({ length: 10 }, (_, i) => Date.UTC(2026, 2, 1) + i * day);

  it('gives every row without a range', () => {
    expect(rangeIndexes(null, 10, null)).toEqual([0, 9]);
  });

  it('reads row indexes on a category axis, in either order, clamped', () => {
    expect(rangeIndexes({ from: 2, to: 5 }, 10, null)).toEqual([2, 5]);
    expect(rangeIndexes({ from: 7, to: 3 }, 10, null)).toEqual([3, 7]);
    expect(rangeIndexes({ from: -4, to: 40 }, 10, null)).toEqual([0, 9]);
  });

  it('keeps at least two rows', () => {
    expect(rangeIndexes({ from: 4, to: 4 }, 10, null)).toEqual([4, 5]);
    expect(rangeIndexes({ from: 9, to: 9 }, 10, null)).toEqual([8, 9]);
  });

  it('finds the rows inside a date range on a time axis', () => {
    expect(rangeIndexes({ from: new Date(times[3]), to: times[6] + day / 2 }, 10, times)).toEqual([3, 6]);
    expect(rangeIndexes({ from: times[2] + 1, to: times[2] + 2 }, 10, times)).toEqual([2, 3]);
  });
});

describe('indexRange', () => {
  it('is null for every row, indexes on categories and dates on time', () => {
    expect(indexRange(0, 9, 10, null)).toBeNull();
    expect(indexRange(2, 5, 10, null)).toEqual({ from: 2, to: 5 });
    expect(indexRange(1, 2, 3, [10, 20, 30])).toEqual({ from: new Date(20), to: new Date(30) });
  });
});

describe('zoomIndexes and panIndexes', () => {
  it('zooms in around the anchor and out to every row', () => {
    expect(zoomIndexes([0, 99], 100, 0.5, 0.5)).toEqual([25, 74]);
    expect(zoomIndexes([0, 99], 100, 0.5, 0)).toEqual([0, 49]);
    expect(zoomIndexes([25, 74], 100, 4, 0.5)).toEqual([0, 99]);
  });

  it('moves by a row at least and stops at two rows', () => {
    expect(zoomIndexes([0, 2], 10, 0.9)).toEqual([1, 2]);
    expect(zoomIndexes([3, 4], 10, 0.5)).toEqual([3, 4]);
  });

  it('pans inside the data', () => {
    expect(panIndexes([2, 5], 10, 3)).toEqual([5, 8]);
    expect(panIndexes([2, 5], 10, 30)).toEqual([6, 9]);
    expect(panIndexes([2, 5], 10, -30)).toEqual([0, 3]);
  });
});
