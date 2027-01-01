import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add image-compare e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElImageCompare', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'image-compare');

      const ts = await readFile(
        componentUiPath(tmp, 'image-compare', 'image-compare.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-image-compare'");
      expect(ts).toContain('export class ElImageCompare');

      const html = await readFile(
        componentUiPath(tmp, 'image-compare', 'image-compare.html'),
        'utf8',
      );
      expect(html).toContain('role="slider"');

      expect(
        existsSync(componentUiPath(tmp, 'image-compare', 'image-compare.scss')),
      ).toBe(true);
      expect(
        existsSync(
          componentUiPath(tmp, 'image-compare', 'image-compare.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
