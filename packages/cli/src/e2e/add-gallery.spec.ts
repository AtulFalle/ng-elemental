import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add gallery e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElGallery with its dependencies', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'gallery');

      const ts = await readFile(componentUiPath(tmp, 'gallery', 'gallery.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-gallery'");
      expect(ts).toContain('export class ElGallery');
      expect(ts).toContain('export function elGalleryStep');

      const html = await readFile(componentUiPath(tmp, 'gallery', 'gallery.html'), 'utf8');
      expect(html).toContain('<dialog');
      expect(html).toContain('aria-haspopup="dialog"');
      expect(html).toContain('aria-live="polite"');

      expect(existsSync(componentUiPath(tmp, 'gallery', 'gallery.scss'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'image', 'image.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'button', 'button.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'overlay', 'overlay.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'gallery', 'gallery.stories.ts'))).toBe(false);
    });
  });
});
