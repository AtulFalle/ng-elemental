import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/report-chart-card e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the report chart card block with the components it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/report-chart-card');

      const ts = await readFile(
        componentUiPath(tmp, 'block/report-chart-card', 'report-chart-card.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-report-chart-card-block'");
      expect(ts).toContain('export class ElReportChartCardBlock');
      expect(ts).toContain("from '../../charts/core/chart-toolbar'");
      expect(ts).toContain("from '../../select/select'");

      expect(existsSync(componentUiPath(tmp, 'charts/chart', 'chart.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'charts/core', 'chart-toolbar.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'select', 'select.ts'))).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'block/report-chart-card', 'report-chart-card.stories.ts')),
      ).toBe(false);
    });
  });
});
