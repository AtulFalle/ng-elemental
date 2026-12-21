import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add dock e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElDock', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion', 'icon', 'tooltip');
      runCli('add', 'dock');

      const file = (name: string) => componentUiPath(tmp, 'dock', name);

      const ts = await readFile(file('dock.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-dock'");
      expect(ts).toContain('export class ElDock');
      expect(ts).toContain("from '../motion/motion'");

      const html = await readFile(file('dock.html'), 'utf8');
      expect(html).toContain('role="toolbar"');

      const scss = await readFile(file('dock.scss'), 'utf8');
      expect(scss).toContain('--el-dock-transition');

      expect(existsSync(componentUiPath(tmp, 'motion', 'motion.ts'))).toBe(
        true,
      );
      expect(existsSync(file('dock.stories.ts'))).toBe(false);
    });
  });
});
