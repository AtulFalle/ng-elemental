import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add text-type e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElTextType', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'text-type');

      const ts = await readFile(
        componentUiPath(tmp, 'text-type', 'text-type.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-text-type'");
      expect(ts).toContain('export class ElTextType');
      expect(ts).toContain("from '../motion/motion'");

      const html = await readFile(
        componentUiPath(tmp, 'text-type', 'text-type.html'),
        'utf8',
      );
      expect(html).toContain('el-text-type__cursor');
      expect(html).toContain('el-text-type__label');
      expect(html).toContain('aria-hidden="true"');

      const scss = await readFile(
        componentUiPath(tmp, 'text-type', 'text-type.scss'),
        'utf8',
      );
      expect(scss).toContain('steps(1)');

      expect(existsSync(componentUiPath(tmp, 'motion', 'raf-loop.ts'))).toBe(
        true,
      );
      expect(
        existsSync(componentUiPath(tmp, 'text-type', 'text-type.stories.ts')),
      ).toBe(false);
    });
  });
});
