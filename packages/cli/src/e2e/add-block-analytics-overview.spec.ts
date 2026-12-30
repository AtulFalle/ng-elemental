import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/analytics-overview e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the analytics overview block with the components it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/analytics-overview');

      const ts = await readFile(
        componentUiPath(tmp, 'block/analytics-overview', 'analytics-overview.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-analytics-overview-block'");
      expect(ts).toContain('export class ElAnalyticsOverviewBlock');
      expect(ts).toContain("from '../../charts/chart/chart'");
      expect(ts).toContain("from '../../segmented-button/segmented-button'");

      for (const dep of ['charts/chart', 'charts/sparkline', 'segmented-button', 'stat']) {
        const file = dep.slice(dep.lastIndexOf('/') + 1);
        expect(existsSync(componentUiPath(tmp, dep, `${file}.ts`)), dep).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'charts/core', 'scale.ts'))).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'block/analytics-overview', 'analytics-overview.stories.ts')),
      ).toBe(false);
    });
  });
});
