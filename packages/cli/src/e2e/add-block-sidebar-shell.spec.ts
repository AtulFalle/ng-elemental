import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/sidebar-shell e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the sidebar-shell block with the components it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/sidebar-shell');

      const ts = await readFile(componentUiPath(tmp, 'block/sidebar-shell', 'sidebar-shell.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-sidebar-shell-block'");
      expect(ts).toContain('export class ElSidebarShellBlock');
      expect(ts).toContain("from '../../sidebar/sidebar'");

      for (const dep of ['sidebar', 'icon']) {
        expect(existsSync(componentUiPath(tmp, dep, `${dep}.ts`)), dep).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'block/sidebar-shell', 'sidebar-shell.stories.ts'))).toBe(false);
    });
  });
});
