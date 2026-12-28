import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/dashboard e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the dashboard block with the components it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/dashboard');

      const ts = await readFile(componentUiPath(tmp, 'block/dashboard', 'dashboard.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-dashboard-block'");
      expect(ts).toContain('export class ElDashboardBlock');
      expect(ts).toContain("from '../../charts/chart/chart'");
      expect(ts).toContain("from '../../charts/sparkline/sparkline'");

      for (const dep of ['charts/chart', 'charts/sparkline', 'stat', 'table', 'icon']) {
        const file = dep.slice(dep.lastIndexOf('/') + 1);
        expect(existsSync(componentUiPath(tmp, dep, `${file}.ts`)), dep).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'charts/core', 'scale.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'block/dashboard', 'dashboard.stories.ts'))).toBe(false);
    });
  });
});
