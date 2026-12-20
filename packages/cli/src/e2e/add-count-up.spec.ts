import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add count-up e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElCountUp', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'count-up');

      const ts = await readFile(
        componentUiPath(tmp, 'count-up', 'count-up.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-count-up'");
      expect(ts).toContain('export class ElCountUp');
      expect(ts).toContain("from '../motion/motion'");
      expect(ts).toContain('Intl.NumberFormat');

      const html = await readFile(
        componentUiPath(tmp, 'count-up', 'count-up.html'),
        'utf8',
      );
      expect(html).toContain('el-count-up__label');
      expect(html).toContain('aria-hidden="true"');

      const scss = await readFile(
        componentUiPath(tmp, 'count-up', 'count-up.scss'),
        'utf8',
      );
      expect(scss).toContain('tabular-nums');

      expect(existsSync(componentUiPath(tmp, 'motion', 'raf-loop.ts'))).toBe(
        true,
      );
      expect(
        existsSync(componentUiPath(tmp, 'count-up', 'count-up.stories.ts')),
      ).toBe(false);
    });
  });
});
