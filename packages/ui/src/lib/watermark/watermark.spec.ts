import { watermarkGap, watermarkTile } from './watermark';

describe('watermarkTile', () => {
  it('adds the gap to the mark when it is not rotated', () => {
    const tile = watermarkTile(100, 20, 0, [40, 30]);
    expect(tile.width).toBe(140);
    // Two rows of 20 + 30.
    expect(tile.height).toBe(100);
  });

  it('uses the bounding box of the rotated mark', () => {
    const tile = watermarkTile(100, 20, 90, [0, 0]);
    expect(tile.width).toBe(20);
    expect(tile.height).toBe(200);
    expect(watermarkTile(100, 20, -90, [0, 0]).width).toBe(20);
  });

  it('staggers the second row by half a tile', () => {
    const tile = watermarkTile(100, 20, 0, [40, 30]);
    expect(tile.centres).toEqual([
      [70, 25],
      [0, 75],
      [140, 75],
    ]);
  });
});

describe('watermarkGap', () => {
  it('takes one number or a pair, never below 0', () => {
    expect(watermarkGap(24)).toEqual([24, 24]);
    expect(watermarkGap([10, 20])).toEqual([10, 20]);
    expect(watermarkGap([10])).toEqual([10, 10]);
    expect(watermarkGap([-5, Number.NaN])).toEqual([0, 0]);
  });
});
