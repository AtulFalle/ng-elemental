import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add charts/radial-bar e2e', () => {
  it('copies the radial bar chart, charts/core and motion, and no other chart', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      const output = runCli('add', 'charts/radial-bar');
      expect(output).toContain('Added charts/core to src/app/ui/charts/core');
      expect(output).toContain('Added motion to src/app/ui/motion');
      expect(output).toContain(
        "from './ui/charts/radial-bar/radial-bar-chart'",
      );

      const ts = await readFile(
        componentUiPath(tmp, 'charts/radial-bar', 'radial-bar-chart.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-radial-bar-chart'");
      expect(ts).toContain("from '../core/scale'");

      expect(readdirSync(join(tmp, 'src/app/ui/charts')).sort()).toEqual([
        'core',
        'radial-bar',
      ]);
      expect(
        readdirSync(componentUiPath(tmp, 'charts/radial-bar', '')).sort(),
      ).toEqual([
        'radial-bar-chart.html',
        'radial-bar-chart.scss',
        'radial-bar-chart.ts',
      ]);

      const installed = runCli('list', '--installed');
      expect(installed).toContain('charts/radial-bar');
    });
  });
});
