import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add split-text e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElSplitText', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'split-text');

      const ts = await readFile(
        componentUiPath(tmp, 'split-text', 'split-text.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-split-text'");
      expect(ts).toContain('export class ElSplitText');
      expect(ts).toContain("from '../motion/motion'");

      const html = await readFile(
        componentUiPath(tmp, 'split-text', 'split-text.html'),
        'utf8',
      );
      expect(html).toContain('aria-hidden="true"');

      const scss = await readFile(
        componentUiPath(tmp, 'split-text', 'split-text.scss'),
        'utf8',
      );
      expect(scss).toContain('--el-motion-scale');

      expect(existsSync(componentUiPath(tmp, 'motion', 'split-text.ts'))).toBe(
        true,
      );
      expect(
        existsSync(componentUiPath(tmp, 'split-text', 'split-text.stories.ts')),
      ).toBe(false);
    });
  });
});
