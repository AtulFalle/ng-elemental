import { applyInputMask } from './input';

describe('applyInputMask', () => {
  it('returns the value unchanged without a mask', () => {
    expect(applyInputMask('abc 123', '')).toBe('abc 123');
  });

  it('formats a phone number and adds the literals as the user types', () => {
    const mask = '(000) 000-0000';
    expect(applyInputMask('5551234567', mask)).toBe('(555) 123-4567');
    expect(applyInputMask('555', mask)).toBe('(555');
    expect(applyInputMask('5551', mask)).toBe('(555) 1');
  });

  it('does not add a literal before any input', () => {
    expect(applyInputMask('', '(000) 000-0000')).toBe('');
  });

  it('skips characters that do not fit the token', () => {
    expect(applyInputMask('55a5-12x3', '000-000')).toBe('555-123');
  });

  it('accepts already formatted text without doubling the literals', () => {
    expect(applyInputMask('(555) 123-4567', '(000) 000-0000')).toBe(
      '(555) 123-4567',
    );
  });

  it('stops at the end of the mask', () => {
    expect(applyInputMask('123456789', '00-00')).toBe('12-34');
  });

  it('reads A as a letter and * as a letter or digit', () => {
    expect(applyInputMask('ab12cd', 'AA-00-AA')).toBe('ab-12-cd');
    expect(applyInputMask('1a2b', '****')).toBe('1a2b');
    expect(applyInputMask('12ab', 'AA00')).toBe('ab');
  });

  it('formats a card number in groups of four', () => {
    expect(applyInputMask('4111 1111 1111 1111', '0000 0000 0000 0000')).toBe(
      '4111 1111 1111 1111',
    );
  });
});
