import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add masonry e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElMasonry', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'masonry');

      const ts = await readFile(
        componentUiPath(tmp, 'masonry', 'masonry.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-masonry'");
      expect(ts).toContain('export class ElMasonry');
      expect(ts).toContain('export function masonrySpan');
      expect(ts).toContain('ResizeObserver');

      const html = await readFile(
        componentUiPath(tmp, 'masonry', 'masonry.html'),
        'utf8',
      );
      expect(html).toContain('<ng-content');

      const scss = await readFile(
        componentUiPath(tmp, 'masonry', 'masonry.scss'),
        'utf8',
      );
      expect(scss).toContain('grid-auto-rows: 1px');

      expect(
        existsSync(componentUiPath(tmp, 'masonry', 'masonry.stories.ts')),
      ).toBe(false);
    });
  });
});
