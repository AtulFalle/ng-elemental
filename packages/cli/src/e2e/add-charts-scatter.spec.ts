import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add charts/scatter e2e', () => {
  it('copies the scatter chart and charts/core, and no other chart', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      const output = runCli('add', 'charts/scatter');
      expect(output).toContain('Added charts/core to src/app/ui/charts/core');
      expect(output).toContain("from './ui/charts/scatter/scatter-chart'");

      const ts = await readFile(
        componentUiPath(tmp, 'charts/scatter', 'scatter-chart.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-scatter-chart'");
      expect(ts).toContain("from '../core/scale'");

      expect(readdirSync(join(tmp, 'src/app/ui/charts')).sort()).toEqual([
        'core',
        'scatter',
      ]);
      expect(
        readdirSync(componentUiPath(tmp, 'charts/scatter', '')).sort(),
      ).toEqual([
        'scatter-chart.html',
        'scatter-chart.scss',
        'scatter-chart.ts',
      ]);

      const installed = runCli('list', '--installed');
      expect(installed).toContain('charts/scatter');
    });
  });
});
