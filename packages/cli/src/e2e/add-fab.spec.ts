import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add fab e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElFab, ElFabAction and ElBackToTop', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'fab');

      const ts = await readFile(componentUiPath(tmp, 'fab', 'fab.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-fab'");
      expect(ts).toContain("selector: 'el-fab-action'");
      expect(ts).toContain("from '../motion/motion'");

      const backToTop = await readFile(
        componentUiPath(tmp, 'fab', 'back-to-top.ts'),
        'utf8',
      );
      expect(backToTop).toContain('export class ElBackToTop');

      const html = await readFile(
        componentUiPath(tmp, 'fab', 'fab.html'),
        'utf8',
      );
      expect(html).toContain('role="menu"');

      for (const file of ['fab.scss', 'fab-action.scss', 'back-to-top.scss']) {
        expect(existsSync(componentUiPath(tmp, 'fab', file))).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'icon', 'icon.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'fab', 'fab.stories.ts'))).toBe(
        false,
      );
    });
  });
});
