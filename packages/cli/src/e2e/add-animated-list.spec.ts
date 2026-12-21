import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add animated-list e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElAnimatedList', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'animated-list');

      const file = (name: string) => componentUiPath(tmp, 'animated-list', name);

      const ts = await readFile(file('animated-list.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-animated-list'");
      expect(ts).toContain('export class ElAnimatedList');
      expect(ts).toContain("from '../motion/motion'");

      const html = await readFile(file('animated-list.html'), 'utf8');
      expect(html).toContain('animate.leave');

      const scss = await readFile(file('animated-list.scss'), 'utf8');
      expect(scss).toContain('@keyframes el-animated-list-collapse');

      expect(existsSync(componentUiPath(tmp, 'motion', 'motion.ts'))).toBe(
        true,
      );
      expect(existsSync(file('animated-list.stories.ts'))).toBe(false);
    });
  });
});
