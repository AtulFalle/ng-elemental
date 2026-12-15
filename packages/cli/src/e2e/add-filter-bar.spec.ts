import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add filter-bar e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElFilterBar', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'filter-bar');

      const ts = await readFile(
        componentUiPath(tmp, 'filter-bar', 'filter-bar.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-filter-bar'");
      expect(ts).toContain('export class ElFilterBar');
      expect(ts).toContain('export interface ElFilter');
      expect(ts).toContain('export function toggleFilter');

      const html = await readFile(
        componentUiPath(tmp, 'filter-bar', 'filter-bar.html'),
        'utf8',
      );
      expect(html).toContain('el-filter-bar__chip');
      expect(html).toContain('role="status"');

      const scss = await readFile(
        componentUiPath(tmp, 'filter-bar', 'filter-bar.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-filter-bar');
      expect(scss).toContain('--el-color-outline-variant');

      expect(
        existsSync(componentUiPath(tmp, 'filter-bar', 'filter-bar.stories.ts')),
      ).toBe(false);
    });
  });
});
