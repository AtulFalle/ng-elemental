import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add card-stack e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElCardStack', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion', 'icon');
      runCli('add', 'card-stack');

      const file = (name: string) => componentUiPath(tmp, 'card-stack', name);

      const ts = await readFile(file('card-stack.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-card-stack'");
      expect(ts).toContain('export class ElCardStack');
      expect(ts).toContain("from '../motion/motion'");

      const html = await readFile(file('card-stack.html'), 'utf8');
      expect(html).toContain('el-card-stack__pile');

      const scss = await readFile(file('card-stack.scss'), 'utf8');
      expect(scss).toContain('--el-card-stack-depth');

      expect(existsSync(componentUiPath(tmp, 'motion', 'motion.ts'))).toBe(
        true,
      );
      expect(existsSync(file('card-stack.stories.ts'))).toBe(false);
    });
  });
});
