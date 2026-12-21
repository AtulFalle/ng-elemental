import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add decrypt-text e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElDecryptText', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'decrypt-text');

      const ts = await readFile(
        componentUiPath(tmp, 'decrypt-text', 'decrypt-text.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-decrypt-text'");
      expect(ts).toContain('export class ElDecryptText');
      expect(ts).toContain("from '../motion/motion'");

      const html = await readFile(
        componentUiPath(tmp, 'decrypt-text', 'decrypt-text.html'),
        'utf8',
      );
      expect(html).toContain('el-decrypt-text__text');
      expect(html).toContain('el-decrypt-text__scramble');
      expect(html).toContain('aria-hidden="true"');

      const scss = await readFile(
        componentUiPath(tmp, 'decrypt-text', 'decrypt-text.scss'),
        'utf8',
      );
      expect(scss).toContain('--el-font-mono');

      expect(existsSync(componentUiPath(tmp, 'motion', 'raf-loop.ts'))).toBe(
        true,
      );
      expect(
        existsSync(
          componentUiPath(tmp, 'decrypt-text', 'decrypt-text.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
