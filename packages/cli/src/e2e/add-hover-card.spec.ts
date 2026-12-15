import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add hover-card e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElHoverCard', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'hover-card');

      const ts = await readFile(
        componentUiPath(tmp, 'hover-card', 'hover-card.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: '[elHoverCard]'");
      expect(ts).toContain('export class ElHoverCard');
      expect(ts).toContain("from '../popover/popover-position'");

      const panelTs = await readFile(
        componentUiPath(tmp, 'hover-card', 'hover-card-panel.ts'),
        'utf8',
      );
      expect(panelTs).toContain("selector: 'el-hover-card-panel'");

      const scss = await readFile(
        componentUiPath(tmp, 'hover-card', 'hover-card-panel.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-hover-card');
      expect(scss).toContain('prefers-reduced-motion');

      expect(
        existsSync(componentUiPath(tmp, 'hover-card', 'hover-card.stories.ts')),
      ).toBe(false);
    });
  });
});
