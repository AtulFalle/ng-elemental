import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add sortable-list e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElSortableList', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'sortable-list');

      const ts = await readFile(
        componentUiPath(tmp, 'sortable-list', 'sortable-list.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-sortable-list'");
      expect(ts).toContain('export class ElSortableList');
      expect(ts).toContain('ElSortableListReorder');

      const def = await readFile(
        componentUiPath(tmp, 'sortable-list', 'sortable-item-def.ts'),
        'utf8',
      );
      expect(def).toContain("selector: 'ng-template[elSortableItem]'");

      const utils = await readFile(
        componentUiPath(tmp, 'sortable-list', 'sortable-list-utils.ts'),
        'utf8',
      );
      expect(utils).toContain('export function moveSortableItem');
      expect(utils).toContain('export function transferSortableItem');

      const group = await readFile(
        componentUiPath(tmp, 'sortable-list', 'sortable-group.ts'),
        'utf8',
      );
      expect(group).toContain("selector: '[elSortableGroup]'");

      const html = await readFile(
        componentUiPath(tmp, 'sortable-list', 'sortable-list.html'),
        'utf8',
      );
      expect(html).toContain('el-sortable-list__handle');
      expect(html).toContain('aria-live="assertive"');

      const scss = await readFile(
        componentUiPath(tmp, 'sortable-list', 'sortable-list.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-sortable-list');
      expect(scss).toContain('prefers-reduced-motion');

      expect(
        existsSync(
          componentUiPath(tmp, 'sortable-list', 'sortable-list.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
