import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add marquee e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElMarquee', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion', 'icon');
      runCli('add', 'marquee');

      const file = (name: string) => componentUiPath(tmp, 'marquee', name);

      const ts = await readFile(file('marquee.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-marquee'");
      expect(ts).toContain('export class ElMarquee');
      expect(ts).toContain("from '../motion/motion'");

      const html = await readFile(file('marquee.html'), 'utf8');
      expect(html).toContain('el-marquee__track');

      const scss = await readFile(file('marquee.scss'), 'utf8');
      expect(scss).toContain('@keyframes el-marquee-x');

      expect(existsSync(componentUiPath(tmp, 'motion', 'motion.ts'))).toBe(
        true,
      );
      expect(existsSync(file('marquee.stories.ts'))).toBe(false);
    });
  });
});
