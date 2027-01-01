import { tooltipPlacement } from './chart-tooltip-place';

describe('tooltipPlacement', () => {
  it('goes after a band in the first half when there is room', () => {
    expect(
      tooltipPlacement({ start: 100, width: 40, centre: 120 }, 600, 240, false),
    ).toEqual({
      start: (140 / 600) * 100,
      end: null,
      room: 460,
      top: null,
      bottom: null,
    });
  });

  it('goes before a band in the second half when there is room', () => {
    expect(
      tooltipPlacement({ start: 400, width: 40, centre: 420 }, 600, 240, false),
    ).toEqual({
      start: null,
      end: 100 - (400 / 600) * 100,
      room: 400,
      top: null,
      bottom: null,
    });
  });

  it('goes to the far edge when the side is narrower than a tooltip', () => {
    expect(
      tooltipPlacement({ start: 20, width: 40, centre: 40 }, 200, 240, false),
    ).toEqual({
      start: null,
      end: 0,
      room: null,
      top: null,
      bottom: null,
    });
    expect(
      tooltipPlacement({ start: 140, width: 40, centre: 160 }, 200, 240, false),
    ).toEqual({
      start: 0,
      end: null,
      room: null,
      top: null,
      bottom: null,
    });
  });

  it('sits below a row in the top half of a horizontal chart and above one in the bottom half', () => {
    expect(
      tooltipPlacement({ start: 10, width: 20, centre: 20 }, 600, 240, true),
    ).toEqual({
      start: null,
      end: 0,
      room: null,
      top: 34,
      bottom: null,
    });
    expect(
      tooltipPlacement({ start: 200, width: 20, centre: 210 }, 600, 240, true),
    ).toEqual({
      start: null,
      end: 0,
      room: null,
      top: null,
      bottom: 44,
    });
  });
});
