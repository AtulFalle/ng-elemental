import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add collapsible e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElCollapsible with its trigger and content', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'collapsible');

      const ts = await readFile(
        componentUiPath(tmp, 'collapsible', 'collapsible.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-collapsible'");
      expect(ts).toContain("selector: '[elCollapsibleTrigger]'");
      expect(ts).toContain("selector: 'el-collapsible-content'");
      expect(ts).toContain('export class ElCollapsibleContent');

      const scss = await readFile(
        componentUiPath(tmp, 'collapsible', 'collapsible.scss'),
        'utf8',
      );
      expect(scss).toContain('--el-motion-scale');

      expect(
        existsSync(
          componentUiPath(tmp, 'collapsible', 'collapsible.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
