import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add tree-select e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElTreeSelect with tree and chip', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'tree-select');

      const ts = await readFile(
        componentUiPath(tmp, 'tree-select', 'tree-select.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-tree-select'");
      expect(ts).toContain('export class ElTreeSelect');
      expect(ts).toContain("from '../tree/tree'");
      expect(ts).toContain("from '../chip/chip'");

      const utils = await readFile(
        componentUiPath(tmp, 'tree-select', 'tree-select-utils.ts'),
        'utf8',
      );
      expect(utils).toContain('export function filterTreeNodes');

      const html = await readFile(
        componentUiPath(tmp, 'tree-select', 'tree-select.html'),
        'utf8',
      );
      expect(html).toContain('role="combobox"');
      expect(html).toContain('<el-tree');

      expect(
        existsSync(componentUiPath(tmp, 'tree-select', 'tree-select.scss')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'tree', 'tree.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'chip', 'chip.ts'))).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'tree-select', 'tree-select.stories.ts')),
      ).toBe(false);
    });
  });
});
