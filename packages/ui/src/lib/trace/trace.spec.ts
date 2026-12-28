// trace-step.ts imports el-loader and el-shiny-text, which reach @angular/common through the
// motion foundation. This runner has no Angular linker, so load the JIT compiler.
import '@angular/compiler';
import { formatTraceDuration } from './trace-step';

describe('formatTraceDuration', () => {
  it('shows milliseconds, seconds and minutes', () => {
    expect(formatTraceDuration(420)).toBe('420 ms');
    expect(formatTraceDuration(1000)).toBe('1 s');
    expect(formatTraceDuration(1400)).toBe('1.4 s');
    expect(formatTraceDuration(14200)).toBe('14 s');
    expect(formatTraceDuration(125000)).toBe('2 min 5 s');
    expect(formatTraceDuration(120000)).toBe('2 min');
  });

  it('passes text through and hides empty or bad values', () => {
    expect(formatTraceDuration('about 3 s')).toBe('about 3 s');
    expect(formatTraceDuration(null)).toBe('');
    expect(formatTraceDuration(-5)).toBe('');
    expect(formatTraceDuration(Number.NaN)).toBe('');
  });
});
