import {
  formatColor,
  hsvToRgb,
  oklchToRgb,
  parseColor,
  rgbToHex,
  rgbToHsv,
  rgbToOklch,
  sameColor,
} from './color';

describe('parseColor', () => {
  it('reads hex in every length', () => {
    expect(parseColor('#2563EB')).toEqual({ r: 37, g: 99, b: 235, a: 1 });
    expect(parseColor('2563eb')).toEqual({ r: 37, g: 99, b: 235, a: 1 });
    expect(parseColor('#f00')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    expect(parseColor('#ff000080')?.a).toBeCloseTo(0.502, 3);
  });

  it('reads rgb() with commas, spaces and alpha', () => {
    expect(parseColor('rgb(37, 99, 235)')).toEqual({ r: 37, g: 99, b: 235, a: 1 });
    expect(parseColor('rgb(37 99 235 / 50%)')).toEqual({ r: 37, g: 99, b: 235, a: 0.5 });
    expect(parseColor('rgba(0,0,0,0.25)')).toEqual({ r: 0, g: 0, b: 0, a: 0.25 });
  });

  it('reads oklch()', () => {
    expect(sameColor(parseColor('oklch(62.8% 0.2577 29.23)'), { r: 255, g: 0, b: 0, a: 1 })).toBe(
      true,
    );
  });

  it('rejects other text', () => {
    expect(parseColor('#12')).toBeNull();
    expect(parseColor('blue')).toBeNull();
    expect(parseColor('rgb(1 2)')).toBeNull();
    expect(parseColor('')).toBeNull();
  });
});

describe('conversions', () => {
  it('goes from HSV to RGB and back', () => {
    const rgb = { r: 37, g: 99, b: 235, a: 1 };
    expect(hsvToRgb(rgbToHsv(rgb))).toEqual(rgb);
    expect(hsvToRgb({ h: 0, s: 1, v: 1, a: 1 })).toEqual({ r: 255, g: 0, b: 0, a: 1 });
  });

  it('keeps the hue for greys', () => {
    expect(rgbToHsv({ r: 128, g: 128, b: 128, a: 1 }, 210).h).toBe(210);
  });

  it('goes to OKLCH and back', () => {
    const rgb = { r: 37, g: 99, b: 235, a: 1 };
    const { l, c, h } = rgbToOklch(rgb);
    expect(oklchToRgb(l, c, h)).toEqual(rgb);
    expect(rgbToOklch({ r: 255, g: 255, b: 255, a: 1 }).l).toBeCloseTo(1, 3);
  });
});

describe('formatColor', () => {
  const blue = { r: 37, g: 99, b: 235, a: 1 };
  it('writes each format', () => {
    expect(formatColor(blue, 'hex')).toBe('#2563eb');
    expect(formatColor(blue, 'rgb')).toBe('rgb(37 99 235)');
    expect(formatColor(blue, 'oklch')).toMatch(/^oklch\(54\.\d% 0\.2\d+ 26\d\.\d\)$/);
  });

  it('adds alpha below 1', () => {
    expect(formatColor({ ...blue, a: 0.5 }, 'rgb')).toBe('rgb(37 99 235 / 0.5)');
    expect(rgbToHex({ ...blue, a: 0.5 })).toBe('#2563eb80');
  });
});
