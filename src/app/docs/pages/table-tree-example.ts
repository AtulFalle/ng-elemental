import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ElTable, ElTableCell, ElTableColumn } from '@ng-elemental/ui/table/table';

interface Line {
  id: string;
  name: string;
  owner: string;
  budget: number;
  children?: Line[];
  remote?: boolean;
}

/** Sample budget: the teams, people and amounts are made up. */
const BUDGET: Line[] = [
  {
    id: 'product',
    name: 'Product',
    owner: 'Priya Nair',
    budget: 420000,
    children: [
      { id: 'design', name: 'Design', owner: 'Lea Roux', budget: 140000 },
      {
        id: 'engineering',
        name: 'Engineering',
        owner: 'Tom Berg',
        budget: 280000,
        children: [
          { id: 'web', name: 'Web', owner: 'Ken Ito', budget: 160000 },
          { id: 'apps', name: 'Apps', owner: 'Ana Lima', budget: 120000 },
        ],
      },
    ],
  },
  { id: 'sales', name: 'Sales', owner: 'Sam Cole', budget: 210000, remote: true },
];

const euro = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

/** Code shown under the example. */
export const treeCode = `<el-table
  [data]="lines"
  childrenKey="children"
  [hasChildren]="canOpen"
  [loadChildren]="loadRegions"
  [(expandedRows)]="open"
  caption="Budget 2027"
>
  <el-table-column name="name" label="Team" />
  <el-table-column name="owner" label="Owner" />
  <el-table-column name="budget" label="Budget" align="end">
    <ng-template elTableCell let-line>{{ line.budget | currency: 'EUR' : 'symbol' : '1.0-0' }}</ng-template>
  </el-table-column>
</el-table>

// Rows with children in data open at once; Sales loads its rows when it first opens.
canOpen = (line: Line) => !!line.children?.length || !!line.remote;
loadRegions = (line: Line) => firstValueFrom(this.http.get<Line[]>(\`/api/budget/\${line.id}\`));

// Sort and filter nested rows, keeping the parents of matches:
rows = computed(() => tableApplyTreeQuery(this.lines, this.query(), { name: 'text' }));`;

/** The live example of tree rows, for the table page. */
@Component({
  selector: 'app-table-tree-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElTable, ElTableCell, ElTableColumn],
  template: `
    <el-table
      [data]="lines"
      childrenKey="children"
      [hasChildren]="canOpen"
      [loadChildren]="loadRegions"
      [(expandedRows)]="open"
      caption="Budget 2027"
    >
      <el-table-column name="name" label="Team" />
      <el-table-column name="owner" label="Owner" />
      <el-table-column name="budget" label="Budget" align="end">
        <ng-template elTableCell let-line>{{ format(line.budget) }}</ng-template>
      </el-table-column>
    </el-table>
  `,
})
export class TableTreeExample {
  protected readonly lines = BUDGET;
  protected readonly open = signal<readonly string[]>(['product']);
  protected readonly format = (amount: number) => euro.format(amount);
  protected readonly canOpen = (row: object) => {
    const line = row as Line;
    return !!line.children?.length || !!line.remote;
  };

  /** Stands in for a request: returns made-up regions after a short wait. */
  protected readonly loadRegions = (row: object): Promise<Line[]> =>
    new Promise((resolve) =>
      setTimeout(
        () =>
          resolve([
            { id: `${(row as Line).id}-emea`, name: 'EMEA', owner: 'Nora Vik', budget: 120000 },
            { id: `${(row as Line).id}-amer`, name: 'Americas', owner: 'Luis Prado', budget: 90000 },
          ]),
        600,
      ),
    );
}
