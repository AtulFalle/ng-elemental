import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add charts/heatmap e2e', () => {
  it('copies the heatmap and charts/core, and no other chart', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      const output = runCli('add', 'charts/heatmap');
      expect(output).toContain('Added charts/core to src/app/ui/charts/core');
      expect(output).toContain("from './ui/charts/heatmap/heatmap'");

      const ts = await readFile(
        componentUiPath(tmp, 'charts/heatmap', 'heatmap.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-heatmap'");
      expect(ts).toContain("from '../core/chart-table'");

      expect(readdirSync(join(tmp, 'src/app/ui/charts')).sort()).toEqual([
        'core',
        'heatmap',
      ]);
      expect(
        readdirSync(componentUiPath(tmp, 'charts/heatmap', '')).sort(),
      ).toEqual(['heatmap.html', 'heatmap.scss', 'heatmap.ts']);

      const installed = runCli('list', '--installed');
      expect(installed).toContain('charts/heatmap');
    });
  });
});
