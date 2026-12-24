import { cleanOtp } from './otp-input';

describe('cleanOtp', () => {
  it('keeps digits and drops spaces, dashes and text around the code', () => {
    expect(cleanOtp(' 12 34-56 ', 'digits', 6)).toBe('123456');
    expect(cleanOtp('Your code: 731-024', 'digits', 6)).toBe('731024');
  });

  it('cuts the code to its length', () => {
    expect(cleanOtp('1234567', 'digits', 6)).toBe('123456');
  });

  it('keeps letters in capitals for alphanumeric codes', () => {
    expect(cleanOtp('ab-12c', 'alphanumeric', 4)).toBe('AB12');
    expect(cleanOtp('k7pq x2m9', 'alphanumeric', 8)).toBe('K7PQX2M9');
  });
});
