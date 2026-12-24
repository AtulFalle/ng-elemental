import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/top-nav-shell e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the top-nav-shell block with the components it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/top-nav-shell');

      const ts = await readFile(componentUiPath(tmp, 'block/top-nav-shell', 'top-nav-shell.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-top-nav-shell-block'");
      expect(ts).toContain('export class ElTopNavShellBlock');
      expect(ts).toContain("from '../../icon/icon'");

      for (const dep of ['icon']) {
        expect(existsSync(componentUiPath(tmp, dep, `${dep}.ts`)), dep).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'block/top-nav-shell', 'top-nav-shell.stories.ts'))).toBe(false);
    });
  });
});
