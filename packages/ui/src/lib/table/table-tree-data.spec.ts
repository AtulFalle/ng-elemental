import { tableApplyTreeQuery, tableTreeParentIds, tableTreeRowId, tableTreeRows } from './table-tree-data';

interface Line {
  id?: string;
  name: string;
  amount: number;
  children?: Line[];
}

const DATA: Line[] = [
  {
    id: 'eng',
    name: 'Engineering',
    amount: 900,
    children: [
      { id: 'web', name: 'Web', amount: 500 },
      { id: 'app', name: 'Apps', amount: 400, children: [{ id: 'ios', name: 'iOS', amount: 400 }] },
    ],
  },
  { id: 'ops', name: 'Operations', amount: 300 },
];

const children = (row: object) => {
  const list = (row as Line).children;
  return Array.isArray(list) ? list : null;
};

const rows = (expanded: string[], states = new Map<string, 'loading' | 'error'>()) =>
  tableTreeRows({
    data: DATA,
    track: 'id',
    children,
    hasChildren: null,
    expanded: new Set(expanded),
    states,
  });

describe('tableTreeRows', () => {
  it('shows the top rows while nothing is open', () => {
    const list = rows([]);
    expect(list.map((row) => row.id)).toEqual(['eng', 'ops']);
    expect(list[0].tree).toEqual({
      parentId: null,
      posinset: 1,
      setsize: 2,
      expandable: true,
      expanded: false,
      state: 'idle',
    });
    expect(list[1].tree.expandable).toBe(false);
  });

  it('shows the children of open rows, depth first, with levels', () => {
    const list = rows(['eng', 'app']);
    expect(list.map((row) => `${row.id}:${row.level}`)).toEqual([
      'eng:1',
      'web:2',
      'app:2',
      'ios:3',
      'ops:1',
    ]);
    expect(list[2].tree).toMatchObject({ parentId: 'eng', posinset: 2, setsize: 2, expanded: true });
  });

  it('skips the children of a closed row even when its child is open', () => {
    expect(rows(['app']).map((row) => row.id)).toEqual(['eng', 'ops']);
  });

  it('uses hasChildren and the loading state for rows without loaded children', () => {
    const list = tableTreeRows({
      data: [{ id: 'a', name: 'Folder' }],
      track: 'id',
      children: () => null,
      hasChildren: () => true,
      expanded: new Set(['a']),
      states: new Map([['a', 'loading']]),
    });
    expect(list).toHaveLength(1);
    expect(list[0].tree).toMatchObject({ expandable: true, expanded: true, state: 'loading' });
  });
});

describe('tableTreeRowId', () => {
  it('uses the track field, or the parent id and position', () => {
    expect(tableTreeRowId({ id: 7 }, 0, 'id', null)).toBe('7');
    expect(tableTreeRowId({}, 2, 'id', null)).toBe('2');
    expect(tableTreeRowId({}, 1, 'id', '2')).toBe('2.1');
  });
});

describe('tableTreeParentIds', () => {
  it('lists every row with known children', () => {
    expect(tableTreeParentIds({ data: DATA, track: 'id', children, hasChildren: null })).toEqual([
      'eng',
      'app',
    ]);
  });
});

describe('tableApplyTreeQuery', () => {
  const types = { name: 'text', amount: 'range' } as const;

  it('keeps the parents of matching children', () => {
    const result = tableApplyTreeQuery(DATA, { sort: null, filters: { name: 'ios' } }, types);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Engineering');
    expect(result[0].children?.map((row) => row.name)).toEqual(['Apps']);
    expect(result[0].children?.[0].children?.map((row) => row.name)).toEqual(['iOS']);
  });

  it('drops rows where neither the row nor a child matches', () => {
    const result = tableApplyTreeQuery(DATA, { sort: null, filters: { name: 'oper' } }, types);
    expect(result.map((row) => row.name)).toEqual(['Operations']);
  });

  it('sorts each level by itself', () => {
    const result = tableApplyTreeQuery(
      DATA,
      { sort: { name: 'amount', direction: 'asc' }, filters: {} },
      types,
    );
    expect(result.map((row) => row.name)).toEqual(['Operations', 'Engineering']);
    expect(result[1].children?.map((row) => row.name)).toEqual(['Apps', 'Web']);
  });

  it('leaves the input untouched', () => {
    tableApplyTreeQuery(DATA, { sort: null, filters: { name: 'web' } }, types);
    expect(DATA[0].children).toHaveLength(2);
  });
});
