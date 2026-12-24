import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add kbd e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElKbd', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'kbd');

      const ts = await readFile(componentUiPath(tmp, 'kbd', 'kbd.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-kbd'");
      expect(ts).toContain('export class ElKbd');
      expect(ts).toContain('export function parseKeys');
      expect(ts).toContain('EL_KBD_PLATFORM');

      const html = await readFile(
        componentUiPath(tmp, 'kbd', 'kbd.html'),
        'utf8',
      );
      expect(html).toContain('aria-hidden="true"');
      expect(html).toContain('el-kbd__spoken');

      expect(existsSync(componentUiPath(tmp, 'kbd', 'kbd.scss'))).toBe(true);
      for (const file of ['kbd.stories.ts', 'kbd.spec.ts']) {
        expect(existsSync(componentUiPath(tmp, 'kbd', file))).toBe(false);
      }
    });
  });
});
