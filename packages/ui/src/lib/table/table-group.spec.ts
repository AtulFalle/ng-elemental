import {
  tableAggregate,
  tableGroupChecked,
  tableGroupItems,
  tableGroupKey,
  tableGroupKeys,
  tableGroupRows,
  tableToggleIds,
} from './table-group';

const rows = [
  { id: 'a', region: 'North', team: 'Blue', hours: 4 },
  { id: 'b', region: 'South', team: 'Red', hours: 2 },
  { id: 'c', region: 'North', team: 'Red', hours: null },
  { id: 'd', region: '', team: 'Blue', hours: '6' },
];

describe('tableAggregate', () => {
  it('sums, averages and finds the extremes of numeric values, skipping empty ones', () => {
    expect(tableAggregate(rows, 'hours', 'sum')).toBe((12).toLocaleString());
    expect(tableAggregate(rows, 'hours', 'avg')).toBe((4).toLocaleString());
    expect(tableAggregate(rows, 'hours', 'min')).toBe((2).toLocaleString());
    expect(tableAggregate(rows, 'hours', 'max')).toBe((6).toLocaleString());
  });

  it('counts rows, and gives no text when nothing is numeric', () => {
    expect(tableAggregate(rows, 'hours', 'count')).toBe('4');
    expect(tableAggregate(rows, 'team', 'sum')).toBe('');
  });

  it('passes the rows and the column to a function', () => {
    expect(
      tableAggregate(rows, 'team', (list, name) => `${list.length} ${name}`),
    ).toBe('4 team');
  });
});

describe('tableGroupRows', () => {
  const grouping = tableGroupRows({
    data: rows,
    fields: ['region', 'team'],
    track: 'id',
    aggregates: [['hours', 'sum']],
  });

  it('keeps groups in the order of their first row, with empty values as their own group', () => {
    expect(grouping.groups.map((group) => group.value)).toEqual([
      'North',
      'South',
      '',
    ]);
    expect(grouping.groups[0].groups.map((group) => group.value)).toEqual([
      'Blue',
      'Red',
    ]);
  });

  it('gives each group its level, position, ids and totals', () => {
    const north = grouping.groups[0];
    expect(north).toMatchObject({
      key: tableGroupKey(['North']),
      level: 1,
      posinset: 1,
      setsize: 3,
    });
    expect(north.ids).toEqual(['a', 'c']);
    expect(north.totals).toEqual({ hours: (4).toLocaleString() });
    expect(north.groups[1].key).toBe('["North","Red"]');
  });

  it('numbers the rows in grouped order', () => {
    expect(grouping.leaves.map((leaf) => `${leaf.index}:${leaf.id}`)).toEqual([
      '0:a',
      '1:c',
      '2:b',
      '3:d',
    ]);
  });

  it('flattens open groups and skips the rows of folded ones', () => {
    const open = tableGroupItems(grouping.groups, new Set());
    expect(open).toHaveLength(11);
    const folded = tableGroupItems(
      grouping.groups,
      new Set([tableGroupKey(['North'])]),
    );
    expect(folded.map((item) => item.id)).toEqual([
      'group:["North"]',
      'group:["South"]',
      'group:["South","Red"]',
      'b',
      'group:[""]',
      'group:["","Blue"]',
      'd',
    ]);
    expect(tableGroupKeys(grouping.groups)).toHaveLength(7);
  });
});

describe('group selection', () => {
  it('reports all, some or none selected', () => {
    expect(tableGroupChecked(['a', 'c'], new Set(['a', 'c']))).toBe('all');
    expect(tableGroupChecked(['a', 'c'], new Set(['c']))).toBe('some');
    expect(tableGroupChecked(['a', 'c'], new Set())).toBe('none');
  });

  it('adds missing ids once and removes them all', () => {
    expect(tableToggleIds(['c'], ['a', 'c'], true)).toEqual(['c', 'a']);
    expect(tableToggleIds(['a', 'b', 'c'], ['a', 'c'], false)).toEqual(['b']);
  });
});
