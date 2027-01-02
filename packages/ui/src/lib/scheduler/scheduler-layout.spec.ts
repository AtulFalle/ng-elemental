import {
  atMinute,
  layoutDay,
  minuteInDay,
  snapMinutes,
  visibleDays,
  withPreview,
  type ElSchedulerEvent,
} from './scheduler-layout';

const at = (d: number, h: number, m = 0) => new Date(2027, 0, d, h, m);
const event = (id: string, start: Date, end: Date): ElSchedulerEvent => ({
  id,
  title: id,
  start,
  end,
});
const monday = new Date(2027, 0, 11);

describe('visibleDays', () => {
  it('starts the week on the given day', () => {
    const days = visibleDays(new Date(2027, 0, 13, 15), 'week', 1);
    expect(days).toHaveLength(7);
    expect(days[0]).toEqual(monday);
    expect(days[6]).toEqual(new Date(2027, 0, 17));
  });

  it('starts on Sunday when the week does', () => {
    expect(visibleDays(new Date(2027, 0, 13), 'week', 0)[0]).toEqual(
      new Date(2027, 0, 10),
    );
  });

  it('shows one day in the day view', () => {
    expect(visibleDays(new Date(2027, 0, 13, 9), 'day', 1)).toEqual([
      new Date(2027, 0, 13),
    ]);
  });
});

describe('minutes', () => {
  it('counts minutes inside the day and clamps outside it', () => {
    expect(minuteInDay(at(11, 9, 30), monday)).toBe(570);
    expect(minuteInDay(at(10, 23), monday)).toBe(0);
    expect(minuteInDay(at(12, 1), monday)).toBe(1440);
  });

  it('snaps to the step', () => {
    expect(snapMinutes(67, 15)).toBe(60);
    expect(snapMinutes(68, 15)).toBe(75);
    expect(snapMinutes(68, 0)).toBe(68);
  });

  it('builds a date from minutes, past midnight too', () => {
    expect(atMinute(monday, 90)).toEqual(at(11, 1, 30));
    expect(atMinute(monday, 1440)).toEqual(new Date(2027, 0, 12));
  });
});

describe('layoutDay', () => {
  it('places an event as a share of the visible hours', () => {
    const [segment] = layoutDay(
      [event('a', at(11, 9), at(11, 10))],
      monday,
      8,
      18,
    );
    expect(segment.top).toBeCloseTo(10);
    expect(segment.height).toBeCloseTo(10);
    expect(segment.left).toBe(0);
    expect(segment.width).toBe(100);
    expect(segment.last).toBe(true);
  });

  it('puts overlapping events side by side and keeps the rest full width', () => {
    const segments = layoutDay(
      [
        event('a', at(11, 9), at(11, 11)),
        event('b', at(11, 10), at(11, 12)),
        event('c', at(11, 11), at(11, 12)),
        event('d', at(11, 14), at(11, 15)),
      ],
      monday,
      0,
      24,
    );
    const byId = Object.fromEntries(segments.map((s) => [s.event.id, s]));
    expect(byId['a'].width).toBe(50);
    expect(byId['b'].width).toBe(50);
    expect(byId['a'].left).toBe(0);
    expect(byId['b'].left).toBe(50);
    // c starts when a ends, so it takes a's column.
    expect(byId['c'].left).toBe(0);
    expect(byId['d'].width).toBe(100);
  });

  it('cuts an event that crosses midnight into one segment per day', () => {
    const night = event('n', at(11, 22), at(12, 2));
    const first = layoutDay([night], monday, 0, 24)[0];
    const second = layoutDay([night], new Date(2027, 0, 12), 0, 24)[0];
    expect(first.height).toBeCloseTo((120 / 1440) * 100);
    expect(first.last).toBe(false);
    expect(second.top).toBe(0);
    expect(second.last).toBe(true);
  });

  it('clips to the visible hours and drops events outside them', () => {
    const segments = layoutDay(
      [
        event('early', at(11, 6), at(11, 9)),
        event('night', at(11, 20), at(11, 21)),
      ],
      monday,
      8,
      18,
    );
    expect(segments).toHaveLength(1);
    expect(segments[0].top).toBe(0);
    expect(segments[0].height).toBeCloseTo(10);
  });

  it('gives an event ending at midnight its handle on its own day', () => {
    const late = event('late', at(11, 23), new Date(2027, 0, 12));
    expect(layoutDay([late], monday, 0, 24)[0].last).toBe(true);
    expect(layoutDay([late], new Date(2027, 0, 12), 0, 24)).toHaveLength(0);
  });
});

describe('withPreview', () => {
  it('applies a pending move to its event only', () => {
    const events = [
      event('a', at(11, 9), at(11, 10)),
      event('b', at(11, 9), at(11, 10)),
    ];
    const moved = withPreview(events, {
      id: 'a',
      start: at(12, 9),
      end: at(12, 10),
    });
    expect(moved[0].start).toEqual(at(12, 9));
    expect(moved[1]).toBe(events[1]);
    expect(
      withPreview(events, { id: null, start: at(12, 9), end: at(12, 10) }),
    ).toBe(events);
  });
});
