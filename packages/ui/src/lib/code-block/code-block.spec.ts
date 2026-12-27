// code-block.ts imports el-button, which reaches @angular/common through el-loader and the
// motion foundation. This runner has no Angular linker, so load the JIT compiler for its
// partially compiled declarations.
import '@angular/compiler';
import { parseCodeLines, splitCodeLines } from './code-block';

describe('parseCodeLines', () => {
  it('reads single lines and ranges', () => {
    expect([...parseCodeLines('2,4-6')]).toEqual([2, 4, 5, 6]);
    expect([...parseCodeLines(' 3 ')]).toEqual([3]);
  });

  it('reads reversed ranges and arrays, and skips bad parts', () => {
    expect([...parseCodeLines('5-3')]).toEqual([3, 4, 5]);
    expect([...parseCodeLines('a, 0, 2')]).toEqual([2]);
    expect([...parseCodeLines([1, 1.5, -2, 4])]).toEqual([1, 4]);
    expect(parseCodeLines('').size).toBe(0);
  });
});

describe('splitCodeLines', () => {
  it('cuts tokens at line breaks and keeps their kind', () => {
    expect(
      splitCodeLines([
        { text: 'const', kind: 'keyword' },
        { text: ' a = 1;\nlet' },
        { text: ' b', kind: 'name' },
      ]),
    ).toEqual([
      [{ text: 'const', kind: 'keyword' }, { text: ' a = 1;' }],
      [{ text: 'let' }, { text: ' b', kind: 'name' }],
    ]);
  });

  it('keeps empty lines inside the code and drops trailing ones', () => {
    expect(splitCodeLines([{ text: 'a\n\nb\n\n' }])).toEqual([
      [{ text: 'a' }],
      [],
      [{ text: 'b' }],
    ]);
    expect(splitCodeLines([{ text: '' }])).toEqual([[]]);
  });
});
