import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add charts/radar e2e', () => {
  it('copies the radar chart and charts/core, and no other chart', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      const output = runCli('add', 'charts/radar');
      expect(output).toContain('Added charts/core to src/app/ui/charts/core');
      expect(output).toContain("from './ui/charts/radar/radar-chart'");

      const ts = await readFile(
        componentUiPath(tmp, 'charts/radar', 'radar-chart.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-radar-chart'");
      expect(ts).toContain("from '../core/scale'");

      expect(readdirSync(join(tmp, 'src/app/ui/charts')).sort()).toEqual([
        'core',
        'radar',
      ]);
      expect(
        readdirSync(componentUiPath(tmp, 'charts/radar', '')).sort(),
      ).toEqual(['radar-chart.html', 'radar-chart.scss', 'radar-chart.ts']);

      const installed = runCli('list', '--installed');
      expect(installed).toContain('charts/radar');
    });
  });
});
