import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add anchor e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElAnchor with motion', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'anchor');

      const ts = await readFile(
        componentUiPath(tmp, 'anchor', 'anchor.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-anchor'");
      expect(ts).toContain('export class ElAnchor');
      expect(ts).toContain('IntersectionObserver');

      const html = await readFile(
        componentUiPath(tmp, 'anchor', 'anchor.html'),
        'utf8',
      );
      expect(html).toContain("'location'");

      expect(existsSync(componentUiPath(tmp, 'anchor', 'anchor.scss'))).toBe(
        true,
      );
      expect(existsSync(componentUiPath(tmp, 'motion', 'motion.ts'))).toBe(
        true,
      );
      expect(
        existsSync(componentUiPath(tmp, 'anchor', 'anchor.stories.ts')),
      ).toBe(false);
    });
  });
});
