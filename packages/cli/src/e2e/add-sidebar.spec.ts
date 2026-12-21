import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add sidebar e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElSidebar', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'icon', 'button', 'motion', 'sheet', 'tooltip');
      runCli('add', 'sidebar');

      const file = (name: string) => componentUiPath(tmp, 'sidebar', name);

      const ts = await readFile(file('sidebar.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-sidebar'");
      expect(ts).toContain('export class ElSidebar');
      expect(ts).toContain("from '../sheet/sheet'");

      const item = await readFile(file('sidebar-item.ts'), 'utf8');
      expect(item).toContain('a[elSidebarItem], button[elSidebarItem]');

      for (const part of ['layout', 'group', 'section', 'item', 'trigger']) {
        for (const extension of ['ts', 'html', 'scss']) {
          expect(existsSync(file(`sidebar-${part}.${extension}`))).toBe(true);
        }
      }
      expect(existsSync(file('sidebar.token.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'sheet', 'sheet.ts'))).toBe(true);
      expect(existsSync(file('sidebar.stories.ts'))).toBe(false);
    });
  });
});
