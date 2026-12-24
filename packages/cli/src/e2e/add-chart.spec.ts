import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add chart e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElChart', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'chart');

      const ts = await readFile(
        componentUiPath(tmp, 'chart', 'chart.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-chart'");
      expect(ts).toContain('export class ElChart');
      expect(ts).toContain("from './scale'");

      const html = await readFile(
        componentUiPath(tmp, 'chart', 'chart.html'),
        'utf8',
      );
      expect(html).toContain('el-chart__plot');
      expect(html).toContain('<el-chart-table');

      const scss = await readFile(
        componentUiPath(tmp, 'chart', 'chart.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-chart');
      expect(scss).toContain('--el-motion-scale');

      const scale = await readFile(
        componentUiPath(tmp, 'chart', 'scale.ts'),
        'utf8',
      );
      expect(scale).toContain('export function niceTicks');
      expect(scale).toContain('export function chartColor');

      const sparkline = await readFile(
        componentUiPath(tmp, 'chart', 'sparkline.ts'),
        'utf8',
      );
      expect(sparkline).toContain("selector: 'el-sparkline'");
      expect(sparkline).toContain("from './scale'");

      for (const [file, selector] of [
        ['donut-chart.ts', 'el-donut-chart'],
        ['gauge.ts', 'el-gauge'],
      ]) {
        const source = await readFile(componentUiPath(tmp, 'chart', file), 'utf8');
        expect(source).toContain(`selector: '${selector}'`);
        expect(source).toContain("from './scale'");
      }

      for (const part of [
        'chart-legend',
        'chart-tooltip',
        'chart-table',
        'sparkline',
        'donut-chart',
        'gauge',
      ]) {
        for (const ext of ['ts', 'html', 'scss']) {
          expect(
            existsSync(componentUiPath(tmp, 'chart', `${part}.${ext}`)),
          ).toBe(true);
        }
      }

      expect(
        existsSync(componentUiPath(tmp, 'chart', 'chart.stories.ts')),
      ).toBe(false);
      expect(existsSync(componentUiPath(tmp, 'chart', 'scale.spec.ts'))).toBe(
        false,
      );
    });
  });
});
