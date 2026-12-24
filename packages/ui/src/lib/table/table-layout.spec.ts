import {
  tableClampWidth,
  tableLayoutOrder,
  tableMoveColumn,
  tableSameList,
} from './table-layout';

describe('tableLayoutOrder', () => {
  const names = ['id', 'customer', 'status', 'amount'];

  it('keeps the template order without a saved order', () => {
    expect(tableLayoutOrder(names, undefined)).toEqual(names);
  });

  it('puts listed names first and the rest after, in template order', () => {
    expect(tableLayoutOrder(names, ['amount', 'customer'])).toEqual([
      'amount',
      'customer',
      'id',
      'status',
    ]);
  });

  it('drops names that no longer exist and repeated names', () => {
    expect(tableLayoutOrder(names, ['plan', 'status', 'status', 'id'])).toEqual(
      ['status', 'id', 'customer', 'amount'],
    );
  });
});

describe('tableMoveColumn', () => {
  const order = ['id', 'customer', 'status', 'amount'];

  it('moves a column before or after another', () => {
    expect(tableMoveColumn(order, 'amount', 'customer', 'before')).toEqual([
      'id',
      'amount',
      'customer',
      'status',
    ]);
    expect(tableMoveColumn(order, 'id', 'status', 'after')).toEqual([
      'customer',
      'status',
      'id',
      'amount',
    ]);
  });

  it('leaves the order alone for unknown names or the same column', () => {
    expect(tableMoveColumn(order, 'plan', 'id', 'before')).toEqual(order);
    expect(tableMoveColumn(order, 'id', 'id', 'after')).toEqual(order);
  });
});

describe('tableClampWidth', () => {
  it('rounds and keeps the width between the minimum and the maximum', () => {
    expect(tableClampWidth(40, 64)).toBe(64);
    expect(tableClampWidth(180.6, 64)).toBe(181);
    expect(tableClampWidth(5000, 64)).toBe(1200);
    expect(tableClampWidth(-Infinity, 120)).toBe(120);
  });
});

describe('tableSameList', () => {
  it('compares items and order, treating missing lists as empty', () => {
    expect(tableSameList(['a', 'b'], ['a', 'b'])).toBe(true);
    expect(tableSameList(['a', 'b'], ['b', 'a'])).toBe(false);
    expect(tableSameList(undefined, [])).toBe(true);
  });
});
