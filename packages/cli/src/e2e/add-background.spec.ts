import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add background e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElBackground', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'background');

      const file = (name: string) => componentUiPath(tmp, 'background', name);

      const ts = await readFile(file('background.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-background'");
      expect(ts).toContain('export class ElBackground');
      expect(ts).toContain("from '../motion/motion'");

      const html = await readFile(file('background.html'), 'utf8');
      expect(html).toContain('el-background__canvas');

      const scss = await readFile(file('background.scss'), 'utf8');
      expect(scss).toContain('@keyframes el-background-drift');

      expect(existsSync(componentUiPath(tmp, 'motion', 'motion.ts'))).toBe(
        true,
      );
      expect(existsSync(file('background.stories.ts'))).toBe(false);
    });
  });
});
