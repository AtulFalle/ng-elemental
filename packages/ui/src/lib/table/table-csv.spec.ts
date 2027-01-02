import { tableCsv, tableCsvCell, tableCsvFileName } from './table-csv';

describe('tableCsvCell', () => {
  it('leaves plain text as it is', () => {
    expect(tableCsvCell('Harbor Bakery')).toBe('Harbor Bakery');
    expect(tableCsvCell(420)).toBe('420');
    expect(tableCsvCell(-12.5)).toBe('-12.5');
  });

  it('quotes cells with the separator, quotes or line breaks, and doubles the quotes', () => {
    expect(tableCsvCell('Lindenhof, Cafe')).toBe('"Lindenhof, Cafe"');
    expect(tableCsvCell('The "Nord" room')).toBe('"The ""Nord"" room"');
    expect(tableCsvCell('Line one\nLine two')).toBe('"Line one\nLine two"');
    expect(tableCsvCell('Line one\r\nLine two')).toBe('"Line one\r\nLine two"');
  });

  it('quotes by the separator in use', () => {
    expect(tableCsvCell('1,5', ';')).toBe('1,5');
    expect(tableCsvCell('a;b', ';')).toBe('"a;b"');
  });

  it('keeps non-Latin text unchanged', () => {
    expect(tableCsvCell('東京スタジオ')).toBe('東京スタジオ');
    expect(tableCsvCell('Ελληνικά, Кириллица')).toBe('"Ελληνικά, Кириллица"');
    expect(tableCsvCell('مرحبا')).toBe('مرحبا');
    expect(tableCsvCell('👩🏽‍💻 team')).toBe('👩🏽‍💻 team');
  });

  it('writes empty cells for null, undefined and NaN, and dates as ISO 8601', () => {
    expect(tableCsvCell(null)).toBe('');
    expect(tableCsvCell(undefined)).toBe('');
    expect(tableCsvCell(NaN)).toBe('');
    expect(tableCsvCell(new Date(Date.UTC(2026, 10, 2, 9, 30)))).toBe(
      '2026-11-02T09:30:00.000Z',
    );
  });

  it('puts an apostrophe before text a spreadsheet would run as a formula', () => {
    expect(tableCsvCell('=SUM(A1:A9)')).toBe("'=SUM(A1:A9)");
    expect(tableCsvCell('+1 call')).toBe("'+1 call");
    expect(tableCsvCell('@team')).toBe("'@team");
    expect(tableCsvCell('-cmd')).toBe("'-cmd");
    expect(tableCsvCell('-42')).toBe('-42');
  });
});

describe('tableCsv', () => {
  const columns = [
    { name: 'customer', header: 'Customer' },
    {
      name: 'amount',
      header: 'Amount (EUR)',
      value: (row: object) => (row as { amount: number }).amount / 100,
    },
  ];

  it('writes a header line and one line per row, separated by CRLF', () => {
    const text = tableCsv(
      [
        { customer: 'Atelier Nord', amount: 26000 },
        { customer: 'Maison "Lumen"', amount: 38850 },
      ],
      columns,
    );
    expect(text).toBe(
      'Customer,Amount (EUR)\r\nAtelier Nord,260\r\n"Maison ""Lumen""",388.5',
    );
  });

  it('gives only the header for no rows', () => {
    expect(tableCsv([], columns)).toBe('Customer,Amount (EUR)');
  });

  it('uses the separator given', () => {
    expect(
      tableCsv([{ customer: 'Kumo; Studio', amount: 100 }], columns, ';'),
    ).toBe('Customer;Amount (EUR)\r\n"Kumo; Studio";1');
  });
});

describe('tableCsvFileName', () => {
  it('turns a label into a file name', () => {
    expect(tableCsvFileName('Orders this week, by region')).toBe(
      'orders-this-week-by-region',
    );
    expect(tableCsvFileName('Заказы 2026')).toBe('заказы-2026');
    expect(tableCsvFileName('  ')).toBe('table');
  });
});
