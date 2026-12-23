import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add kanban e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElKanban', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'sortable-list');
      runCli('add', 'kanban');

      const ts = await readFile(
        componentUiPath(tmp, 'kanban', 'kanban.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-kanban'");
      expect(ts).toContain('export class ElKanban');
      expect(ts).toContain('export interface ElKanbanColumn');
      expect(ts).toContain("from '../sortable-list/sortable-list'");

      const def = await readFile(
        componentUiPath(tmp, 'kanban', 'kanban-card-def.ts'),
        'utf8',
      );
      expect(def).toContain("selector: 'ng-template[elKanbanCard]'");

      const html = await readFile(
        componentUiPath(tmp, 'kanban', 'kanban.html'),
        'utf8',
      );
      expect(html).toContain('elSortableGroup');
      expect(html).toContain('el-sortable-list');

      const scss = await readFile(
        componentUiPath(tmp, 'kanban', 'kanban.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-kanban');

      const header = await readFile(
        componentUiPath(tmp, 'kanban', 'kanban-column-header.ts'),
        'utf8',
      );
      expect(header).toContain("selector: 'el-kanban-column-header'");
      expect(
        existsSync(componentUiPath(tmp, 'kanban', 'kanban-lane-header.scss')),
      ).toBe(true);

      expect(
        existsSync(componentUiPath(tmp, 'sortable-list', 'sortable-group.ts')),
      ).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'kanban', 'kanban.stories.ts')),
      ).toBe(false);
    });
  });
});
