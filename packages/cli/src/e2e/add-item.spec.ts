import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add item e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElItem and ElItemGroup', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'item');

      const itemTs = await readFile(componentUiPath(tmp, 'item', 'item.ts'), 'utf8');
      expect(itemTs).toContain("selector: 'el-item'");
      expect(itemTs).toContain('export class ElItem');
      expect(itemTs).toContain("selector: '[elItemTitle]'");

      const groupTs = await readFile(componentUiPath(tmp, 'item', 'item-group.ts'), 'utf8');
      expect(groupTs).toContain("selector: 'el-item-group'");

      const scss = await readFile(componentUiPath(tmp, 'item', 'item.scss'), 'utf8');
      expect(scss).toContain('a.el-item-title');

      expect(existsSync(componentUiPath(tmp, 'item', 'item.token.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'item', 'item.stories.ts'))).toBe(false);
    });
  });
});
