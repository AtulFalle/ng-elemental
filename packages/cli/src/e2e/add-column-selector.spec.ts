import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add column-selector e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElColumnSelector', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'column-selector');

      const ts = await readFile(
        componentUiPath(tmp, 'column-selector', 'column-selector.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-column-selector'");
      expect(ts).toContain('export class ElColumnSelector');
      expect(ts).toContain('export interface ElColumnOption');
      expect(ts).toContain('columnSelectorHidden');
      expect(ts).toContain("from '../popover/popover'");
      expect(ts).toContain("from '../checkbox/checkbox'");

      const html = await readFile(
        componentUiPath(tmp, 'column-selector', 'column-selector.html'),
        'utf8',
      );
      expect(html).toContain('elPopoverTrigger');
      expect(html).toContain('<fieldset');
      expect(html).toContain('el-checkbox');
      expect(html).toContain('el-column-selector__show-all');

      const scss = await readFile(
        componentUiPath(tmp, 'column-selector', 'column-selector.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-column-selector');
      expect(scss).toContain('--el-color-outline');

      expect(
        existsSync(
          componentUiPath(tmp, 'column-selector', 'column-selector.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
