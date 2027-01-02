import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { ElTable, ElTableColumn, tableApplyTreeQuery } from './table';

interface Line {
  id: string;
  name: string;
  owner: string;
  budget: number;
  children?: Line[];
  folder?: boolean;
}

/** Sample budget lines: the teams, people and numbers are made up. */
const BUDGET: Line[] = [
  {
    id: 'eng',
    name: 'Engineering',
    owner: 'Priya Nair',
    budget: 900,
    children: [
      { id: 'web', name: 'Web', owner: 'Tom Berg', budget: 500 },
      {
        id: 'apps',
        name: 'Apps',
        owner: 'Lea Roux',
        budget: 400,
        children: [{ id: 'ios', name: 'iOS', owner: 'Ken Ito', budget: 400 }],
      },
    ],
  },
  { id: 'ops', name: 'Operations', owner: 'Sam Cole', budget: 300 },
];

@Component({
  selector: 'el-table-tree-story-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElTable, ElTableColumn],
  host: { '[attr.dir]': 'dir()' },
  template: `
    <label>Filter <input data-testid="filter" (input)="filter.set($any($event.target).value)" /></label>
    <el-table
      #table
      [data]="rows()"
      childrenKey="children"
      [(expandedRows)]="open"
      caption="Budget"
    >
      <el-table-column name="name" label="Team" />
      <el-table-column name="owner" label="Owner" />
      <el-table-column name="budget" label="Budget" align="end" />
    </el-table>
    <button type="button" (click)="table.expandAllRows()">Expand all</button>
    <output data-testid="open">{{ open().join(',') }}</output>
  `,
})
class TableTreeStoryHost {
  readonly dir = input<'ltr' | 'rtl'>('ltr');
  protected readonly open = signal<readonly string[]>([]);
  protected readonly filter = signal('');
  protected readonly rows = computed(() =>
    tableApplyTreeQuery(BUDGET, { sort: null, filters: { name: this.filter() } }, { name: 'text' }),
  );
}

@Component({
  selector: 'el-table-lazy-story-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElTable, ElTableColumn],
  template: `
    <el-table [data]="folders" childrenKey="children" [hasChildren]="isFolder" [loadChildren]="load" caption="Files">
      <el-table-column name="name" label="Name" />
      <el-table-column name="owner" label="Owner" />
    </el-table>
  `,
})
class TableLazyStoryHost {
  protected readonly folders: Line[] = [
    { id: 'docs', name: 'Docs', owner: 'Priya Nair', budget: 0, folder: true },
    { id: 'broken', name: 'Archive', owner: 'Sam Cole', budget: 0, folder: true },
  ];
  private attempts = 0;
  protected readonly isFolder = (row: object) => !!(row as Line).folder;
  protected readonly load = (row: object): Promise<Line[]> =>
    new Promise((resolve, reject) =>
      setTimeout(() => {
        if ((row as Line).id === 'broken' && this.attempts++ === 0) {
          reject(new Error('offline'));
          return;
        }
        resolve([{ id: `${(row as Line).id}-1`, name: 'readme.md', owner: 'Ken Ito', budget: 0 }]);
      }, 150),
    );
}

const meta: Meta = {
  title: 'Components/Table/Tree rows',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

/** Nested rows open with a toggle or the arrow keys; a filter keeps the parents of matches. */
export const Nested: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableTreeStoryHost] },
    template: `<el-table-tree-story-host />`,
  }),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const names = () =>
      Array.from(canvasElement.querySelectorAll('tbody tr[aria-level]')).map(
        (row) => `${row.querySelector('td')?.textContent?.trim()}:${row.getAttribute('aria-level')}`,
      );

    await step('The table is a treegrid with levels and positions', async () => {
      await expect(canvas.getByRole('treegrid')).toBeInTheDocument();
      await expect(names()).toEqual(['Engineering:1', 'Operations:1']);
      const row = canvas.getByRole('row', { name: /Engineering/ });
      await expect(row).toHaveAttribute('aria-expanded', 'false');
      await expect(row).toHaveAttribute('aria-posinset', '1');
      await expect(row).toHaveAttribute('aria-setsize', '2');
      await expect(canvas.getByRole('row', { name: /Operations/ })).not.toHaveAttribute('aria-expanded');
    });

    await step('A click opens a row; Right and Left open and close with the keyboard', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Expand Engineering' }));
      await expect(names()).toEqual(['Engineering:1', 'Web:2', 'Apps:2', 'Operations:1']);
      const apps = canvas.getByRole('button', { name: 'Expand Apps' });
      apps.focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(names()).toContain('iOS:3');
      await expect(canvas.getByTestId('open').textContent).toBe('eng,apps');
      await userEvent.keyboard('{ArrowLeft}');
      await expect(names()).not.toContain('iOS:3');
    });

    await step('Left on a closed row moves to its parent', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(canvas.getByRole('button', { name: 'Collapse Engineering' })).toHaveFocus();
    });

    await step('Filtering a child keeps its parents', async () => {
      await userEvent.type(canvas.getByTestId('filter'), 'ios');
      await userEvent.click(canvas.getByRole('button', { name: 'Expand all' }));
      await waitFor(() => expect(names()).toEqual(['Engineering:1', 'Apps:2', 'iOS:3']));
    });
  },
};

/** Children load when a row first opens; a failed load offers Retry. */
export const LazyChildren: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableLazyStoryHost] },
    template: `<el-table-lazy-story-host />`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Expand Docs' }));
    await expect(canvas.getByText('Loading')).toBeInTheDocument();
    await expect(await canvas.findByText('readme.md')).toBeInTheDocument();
    const child = canvas.getByText('readme.md').closest('tr');
    await expect(child).toHaveAttribute('aria-level', '2');

    await userEvent.click(canvas.getByRole('button', { name: 'Expand Archive' }));
    await expect(await canvas.findByText('Could not load these rows.')).toBeInTheDocument();
    await waitFor(() =>
      expect(canvasElement.textContent).toContain('Could not load the rows under Archive'),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(canvas.getAllByText('readme.md')).toHaveLength(2));

    await userEvent.click(canvas.getByRole('button', { name: 'Collapse Docs' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Expand Docs' }));
    await expect(canvas.queryByText('Loading')).not.toBeInTheDocument();
  },
};

/** Right to left, the arrow keys swap. */
export const RightToLeft: Story = {
  render: () => ({
    moduleMetadata: { imports: [TableTreeStoryHost] },
    template: `<el-table-tree-story-host dir="rtl" />`,
  }),
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Expand Engineering' }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(await canvas.findByRole('button', { name: 'Collapse Engineering' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(await canvas.findByRole('button', { name: 'Expand Engineering' })).toBeInTheDocument();
  },
};
