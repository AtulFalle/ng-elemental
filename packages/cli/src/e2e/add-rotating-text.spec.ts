import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add rotating-text e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElRotatingText', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'rotating-text');

      const ts = await readFile(
        componentUiPath(tmp, 'rotating-text', 'rotating-text.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-rotating-text'");
      expect(ts).toContain('export class ElRotatingText');
      expect(ts).toContain("from '../motion/motion'");

      const html = await readFile(
        componentUiPath(tmp, 'rotating-text', 'rotating-text.html'),
        'utf8',
      );
      expect(html).toContain('animate.enter=');
      expect(html).toContain('animate.leave=');
      expect(html).toContain('aria-hidden="true"');

      const scss = await readFile(
        componentUiPath(tmp, 'rotating-text', 'rotating-text.scss'),
        'utf8',
      );
      expect(scss).toContain('--el-motion-scale');

      expect(existsSync(componentUiPath(tmp, 'motion', 'raf-loop.ts'))).toBe(
        true,
      );
      expect(
        existsSync(
          componentUiPath(tmp, 'rotating-text', 'rotating-text.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
