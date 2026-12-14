import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add stat e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElStat', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'stat');

      const ts = await readFile(
        componentUiPath(tmp, 'stat', 'stat.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-stat'");
      expect(ts).toContain('export class ElStat');
      expect(ts).toContain('export function statTrendFromDelta');

      const html = await readFile(
        componentUiPath(tmp, 'stat', 'stat.html'),
        'utf8',
      );
      expect(html).toContain('el-stat__delta');
      expect(html).toContain('select="[elStatChart]"');

      const scss = await readFile(
        componentUiPath(tmp, 'stat', 'stat.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-stat');
      expect(scss).toContain('--el-color-success-container');

      expect(existsSync(componentUiPath(tmp, 'stat', 'stat.stories.ts'))).toBe(
        false,
      );
    });
  });
});
