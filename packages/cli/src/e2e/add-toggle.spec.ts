import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add toggle e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElToggle and ElToggleGroup with button-group and icon', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'toggle');

      const ts = await readFile(
        componentUiPath(tmp, 'toggle', 'toggle.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-toggle'");
      expect(ts).toContain('export class ElToggle');
      expect(ts).toContain("from '../icon/icon'");

      const group = await readFile(
        componentUiPath(tmp, 'toggle', 'toggle-group.ts'),
        'utf8',
      );
      expect(group).toContain("selector: 'el-toggle-group'");
      expect(group).toContain("from '../button-group/button-group'");
      expect(group).toContain("styleUrl: '../button-group/button-group.scss'");

      const html = await readFile(
        componentUiPath(tmp, 'toggle', 'toggle.html'),
        'utf8',
      );
      expect(html).toContain('[attr.aria-pressed]="isPressed()"');

      for (const file of ['toggle.scss', 'toggle.token.ts']) {
        expect(existsSync(componentUiPath(tmp, 'toggle', file))).toBe(true);
      }
      expect(
        existsSync(componentUiPath(tmp, 'button-group', 'button-group.ts')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'icon', 'icons.ts'))).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'toggle', 'toggle.stories.ts')),
      ).toBe(false);
    });
  });
});
