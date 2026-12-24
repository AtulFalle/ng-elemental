import { isApplePlatform, parseKeys } from './kbd';

describe('parseKeys', () => {
  it('draws mod as Command on a Mac and Ctrl elsewhere', () => {
    expect(parseKeys('mod+k', 'mac')).toEqual([
      { label: '⌘', spoken: 'Command' },
      { label: 'K', spoken: 'K' },
    ]);
    expect(parseKeys('mod+k', 'other')).toEqual([
      { label: 'Ctrl', spoken: 'Control' },
      { label: 'K', spoken: 'K' },
    ]);
  });

  it('reads modifier names case-insensitively, with aliases', () => {
    expect(parseKeys('Ctrl+Alt+Delete', 'other').map((k) => k.label)).toEqual([
      'Ctrl',
      'Alt',
      'Del',
    ]);
    expect(
      parseKeys('option+shift+ArrowUp', 'mac').map((k) => k.spoken),
    ).toEqual(['Option', 'Shift', 'Up arrow']);
  });

  it('names symbols for screen readers and keeps a literal plus', () => {
    expect(parseKeys('shift+?', 'other')[1]).toEqual({
      label: '?',
      spoken: 'Question mark',
    });
    expect(parseKeys('mod++', 'other').map((k) => k.label)).toEqual([
      'Ctrl',
      '+',
    ]);
    expect(parseKeys('f5', 'other')).toEqual([{ label: 'F5', spoken: 'F5' }]);
    expect(parseKeys('  ', 'mac')).toEqual([]);
  });
});

describe('isApplePlatform', () => {
  it('detects macOS and iOS from the platform string', () => {
    expect(
      isApplePlatform({ platform: 'MacIntel', userAgent: '' } as Navigator),
    ).toBe(true);
    expect(
      isApplePlatform({ platform: 'Win32', userAgent: '' } as Navigator),
    ).toBe(false);
    expect(isApplePlatform(undefined)).toBe(false);
  });
});
