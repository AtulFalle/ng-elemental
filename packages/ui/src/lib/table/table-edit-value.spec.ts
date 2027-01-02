import { tableEditText, tableEditValueText, tableParseEdit, tableSameValue } from './table-edit-value';

describe('tableEditText', () => {
  it('starts empty for missing values', () => {
    expect(tableEditText('text', null)).toBe('');
    expect(tableEditText('number', undefined)).toBe('');
  });

  it('writes numbers and text as they are', () => {
    expect(tableEditText('number', 240.5)).toBe('240.5');
    expect(tableEditText('select', 'paid')).toBe('paid');
  });

  it('writes dates as YYYY-MM-DD in local time, from a Date or an ISO string', () => {
    expect(tableEditText('date', new Date(2027, 0, 9))).toBe('2027-01-09');
    expect(tableEditText('date', '2027-03-14T10:00:00Z')).toBe('2027-03-14');
    expect(tableEditText('date', new Date('not a date'))).toBe('');
  });
});

describe('tableParseEdit', () => {
  it('reads numbers, and empty as null', () => {
    expect(tableParseEdit('number', ' 42 ', 1)).toEqual({ value: 42 });
    expect(tableParseEdit('number', '-0.5', 1)).toEqual({ value: -0.5 });
    expect(tableParseEdit('number', '', 1)).toEqual({ value: null });
  });

  it('rejects text that is not a number', () => {
    expect(tableParseEdit('number', '12abc', 1)).toEqual({ error: 'Enter a number' });
    expect(tableParseEdit('number', 'Infinity', 1)).toEqual({ error: 'Enter a number' });
  });

  it('keeps a date string a string and a Date a Date', () => {
    expect(tableParseEdit('date', '2027-02-01', '2027-01-01')).toEqual({ value: '2027-02-01' });
    const parsed = tableParseEdit('date', '2027-02-01', new Date(2027, 0, 1));
    expect(parsed).toEqual({ value: new Date(2027, 1, 1) });
  });

  it('rejects dates that do not exist', () => {
    expect(tableParseEdit('date', '2027-02-30', null)).toEqual({ error: 'Enter a date' });
    expect(tableParseEdit('date', '01/02/2027', null)).toEqual({ error: 'Enter a date' });
    expect(tableParseEdit('date', '', '2027-01-01')).toEqual({ value: null });
  });

  it('keeps text as typed and trims select values', () => {
    expect(tableParseEdit('text', '  Ada ', 'x')).toEqual({ value: '  Ada ' });
    expect(tableParseEdit('select', ' paid ', 'x')).toEqual({ value: 'paid' });
  });
});

describe('tableSameValue', () => {
  it('compares values and dates by time', () => {
    expect(tableSameValue(3, 3)).toBe(true);
    expect(tableSameValue(null, undefined)).toBe(true);
    expect(tableSameValue(new Date(2027, 0, 1), new Date(2027, 0, 1))).toBe(true);
    expect(tableSameValue('3', 3)).toBe(false);
  });
});

describe('tableEditValueText', () => {
  it('reads empty values as "empty"', () => {
    expect(tableEditValueText('')).toBe('empty');
    expect(tableEditValueText(null)).toBe('empty');
    expect(tableEditValueText(240)).toBe('240');
  });
});
