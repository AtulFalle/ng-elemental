import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add image e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElImage', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'image');

      const ts = await readFile(
        componentUiPath(tmp, 'image', 'image.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-image'");
      expect(ts).toContain('export class ElImage');
      expect(ts).toContain('export function resolveImageSource');

      const html = await readFile(
        componentUiPath(tmp, 'image', 'image.html'),
        'utf8',
      );
      expect(html).toContain('[attr.loading]="loading()"');
      expect(html).toContain('el-image__placeholder');

      const scss = await readFile(
        componentUiPath(tmp, 'image', 'image.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-image');
      expect(scss).toContain('prefers-reduced-motion');

      expect(
        existsSync(componentUiPath(tmp, 'image', 'image.stories.ts')),
      ).toBe(false);
    });
  });
});
