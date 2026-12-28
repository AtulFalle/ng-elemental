import { existsSync, readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add charts/sparkline e2e', () => {
  it('copies the sparkline and charts/core, and no other chart', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      const output = runCli('add', 'charts/sparkline');
      expect(output).toContain('Added charts/core to src/app/ui/charts/core');
      expect(output).toContain("from './ui/charts/sparkline/sparkline'");

      const ts = await readFile(
        componentUiPath(tmp, 'charts/sparkline', 'sparkline.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-sparkline'");
      expect(ts).toContain("from '../core/scale'");

      expect(readdirSync(join(tmp, 'src/app/ui/charts')).sort()).toEqual([
        'core',
        'sparkline',
      ]);
      expect(
        readdirSync(componentUiPath(tmp, 'charts/sparkline', '')).sort(),
      ).toEqual(['sparkline.html', 'sparkline.scss', 'sparkline.ts']);
      expect(existsSync(componentUiPath(tmp, 'charts/core', 'scale.ts'))).toBe(
        true,
      );

      const list = runCli('list', '--category', 'charts');
      for (const name of [
        'charts/core',
        'charts/chart',
        'charts/sparkline',
        'charts/donut',
        'charts/gauge',
        'charts/radial-bar',
        'charts/scatter',
        'charts/radar',
      ]) {
        expect(list).toContain(name);
      }
      expect(list).not.toContain('button');

      const installed = runCli('list', '--installed');
      expect(installed).toContain('charts/sparkline');
      expect(installed).toContain('charts/core');
    });
  });
});
