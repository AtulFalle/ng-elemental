import { tableApplyQuery } from './table-query';

describe('tableApplyQuery', () => {
  it('sorts Date cells chronologically in both directions, leaving empty cells last', () => {
    const rows = [
      { id: 'jan-2026', value: new Date(2026, 0, 5) },
      { id: 'null', value: null },
      { id: 'jan-2025', value: new Date(2025, 0, 8) },
      { id: 'empty', value: '' },
      { id: 'july-2026', value: new Date(2026, 6, 1) },
      { id: 'missing', value: undefined },
      { id: 'invalid', value: new Date(NaN) },
      { id: 'afternoon', value: new Date(2026, 0, 5, 15) },
    ];
    const ids = (direction: 'asc' | 'desc') =>
      tableApplyQuery(
        rows,
        { sort: { name: 'value', direction }, filters: {} },
        {},
      ).map((row) => row.id);
    const empty = ['null', 'empty', 'missing', 'invalid'];

    expect(ids('asc')).toEqual([
      'jan-2025',
      'jan-2026',
      'afternoon',
      'july-2026',
      ...empty,
    ]);
    expect(ids('desc')).toEqual([
      'july-2026',
      'afternoon',
      'jan-2026',
      'jan-2025',
      ...empty,
    ]);
    expect(rows[0].id).toBe('jan-2026');
  });

  it('matches a Date against its local ISO calendar day rather than its UTC day', () => {
    const previous = process.env['TZ'];
    process.env['TZ'] = 'America/New_York';
    try {
      const rows = [
        { id: 'date', value: new Date(2026, 0, 5, 23, 45) },
        { id: 'iso', value: '2026-01-05T12:00:00Z' },
        { id: 'before', value: new Date(2026, 0, 4, 23, 59) },
        { id: 'after', value: new Date(2026, 0, 6) },
        { id: 'null', value: null },
        { id: 'missing', value: undefined },
        { id: 'empty', value: '' },
        { id: 'invalid', value: new Date(NaN) },
      ];
      const ids = (filter: { from?: string; to?: string }) =>
        tableApplyQuery(
          rows,
          { sort: null, filters: { value: filter } },
          {
            value: 'date-range',
          },
        ).map((row) => row.id);

      expect(ids({ from: '2026-01-05', to: '2026-01-05' })).toEqual([
        'date',
        'iso',
      ]);
      expect(ids({ to: '2026-01-05' })).toEqual(['date', 'iso', 'before']);
      expect(ids({ from: '2026-01-05' })).toEqual(['date', 'iso', 'after']);
    } finally {
      if (previous === undefined) {
        delete process.env['TZ'];
      } else {
        process.env['TZ'] = previous;
      }
    }
  });

  it('uses the local calendar day in a positive-offset timezone, too', () => {
    const previous = process.env['TZ'];
    process.env['TZ'] = 'Asia/Tokyo';
    try {
      const row = { value: new Date(2026, 0, 5, 0, 15) };
      expect(
        tableApplyQuery(
          [row],
          {
            sort: null,
            filters: { value: { from: '2026-01-05', to: '2026-01-05' } },
          },
          { value: 'date-range' },
        ),
      ).toEqual([row]);
    } finally {
      if (previous === undefined) {
        delete process.env['TZ'];
      } else {
        process.env['TZ'] = previous;
      }
    }
  });

  it('excludes empty cells from number ranges while keeping actual zero values', () => {
    const rows = [
      { value: null },
      { value: '' },
      { value: undefined },
      { value: 0 },
      { value: '0' },
      { value: -2 },
      { value: 3 },
      { value: 8 },
      { value: NaN },
    ];
    const values = (filter: { min?: number; max?: number }) =>
      tableApplyQuery(
        rows,
        { sort: null, filters: { value: filter } },
        {
          value: 'range',
        },
      ).map((row) => row.value);

    expect(values({ max: 5 })).toEqual([0, '0', -2, 3]);
    expect(values({ min: 0 })).toEqual([0, '0', 3, 8]);
    expect(values({ min: 0, max: 0 })).toEqual([0, '0']);
    expect(values({})).toEqual(rows.map((row) => row.value));
  });

  it('preserves text and choice filter semantics and input order', () => {
    const rows = [
      { value: 'Alpha' },
      { value: 'Beta' },
      { value: null },
      { value: '' },
    ];
    expect(
      tableApplyQuery(
        rows,
        { sort: null, filters: { value: ' ALP ' } },
        {
          value: 'text',
        },
      ),
    ).toEqual([rows[0]]);
    expect(
      tableApplyQuery(
        rows,
        { sort: null, filters: { value: 'Beta' } },
        {
          value: 'choice',
        },
      ),
    ).toEqual([rows[1]]);
    expect(rows).toEqual([
      { value: 'Alpha' },
      { value: 'Beta' },
      { value: null },
      { value: '' },
    ]);
  });

  it('sorts ordinary numbers and strings without moving empty cells to the front', () => {
    const numbers = [
      { value: 10 },
      { value: null },
      { value: 2 },
      { value: '' },
    ];
    const strings = [
      { value: 'B' },
      { value: '' },
      { value: 'A' },
      { value: undefined },
    ];
    expect(
      tableApplyQuery(
        numbers,
        { sort: { name: 'value', direction: 'asc' }, filters: {} },
        {},
      ).map((row) => row.value),
    ).toEqual([2, 10, null, '']);
    expect(
      tableApplyQuery(
        numbers,
        { sort: { name: 'value', direction: 'desc' }, filters: {} },
        {},
      ).map((row) => row.value),
    ).toEqual([10, 2, null, '']);
    expect(
      tableApplyQuery(
        strings,
        { sort: { name: 'value', direction: 'desc' }, filters: {} },
        {},
      ).map((row) => row.value),
    ).toEqual(['B', 'A', '', undefined]);
    expect(
      tableApplyQuery(
        strings,
        { sort: { name: 'value', direction: 'asc' }, filters: {} },
        {},
      ).map((row) => row.value),
    ).toEqual(['A', 'B', '', undefined]);
  });
});
