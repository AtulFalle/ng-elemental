import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add chart e2e', () => {
  it('installs charts/core and charts/chart for the old name chart, and says so', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      const output = runCli('add', 'chart');
      expect(output).toContain(
        'chart is now charts/chart. Installing charts/core, motion, icon, breadcrumb and',
      );
      expect(output).toContain('charts/sparkline');

      const ts = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-chart'");
      expect(ts).toContain('export class ElChart');
      expect(ts).toContain("from '../core/scale'");
      expect(ts).toContain("from '../core/chart-legend'");
      expect(ts).toContain("from './chart-types'");
      expect(ts).toContain("from './chart-layout'");
      for (const piece of [
        'chart-axes',
        'chart-keys',
        'chart-label-buttons',
        'chart-marks',
        'chart-measure',
        'chart-notes',
        'chart-pointer',
        'chart-points',
        'chart-readout',
        'chart-reference-handles',
        'chart-reference-labels',
        'chart-references',
        'chart-rows',
        'chart-selection',
        'chart-series',
        'chart-series-legend',
        'chart-sync-link',
        'chart-update',
        'chart-value-labels',
        'chart-values',
        'chart-zoom',
      ]) {
        expect(ts).toContain(`from './${piece}'`);
        expect(existsSync(componentUiPath(tmp, 'charts/chart', `${piece}.ts`)), piece).toBe(true);
      }

      const types = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart-types.ts'),
        'utf8',
      );
      expect(types).toContain('export interface ElChartSeries');
      const layout = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart-layout.ts'),
        'utf8',
      );
      expect(layout).toContain('export function sameRange');
      const tween = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart-tween.ts'),
        'utf8',
      );
      expect(tween).toContain('export function tweenRows');
      const readout = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart-readout.ts'),
        'utf8',
      );
      expect(readout).toContain("from './chart-tooltip-place'");
      expect(existsSync(componentUiPath(tmp, 'charts/chart', 'chart-tooltip-place.ts'))).toBe(true);
      for (const helper of ['chart-layout', 'chart-tween', 'chart-tooltip-place']) {
        expect(
          existsSync(componentUiPath(tmp, 'charts/chart', `${helper}.spec.ts`)),
        ).toBe(false);
      }
      expect(
        existsSync(componentUiPath(tmp, 'charts/chart', 'chart.story-shared.ts')),
      ).toBe(false);

      const html = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart.html'),
        'utf8',
      );
      expect(html).toContain('el-chart__plot');
      expect(html).toContain('<el-chart-table');

      const scss = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-chart');
      expect(scss).toContain('--el-motion-scale');
      const motion = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart-motion.scss'),
        'utf8',
      );
      expect(motion).toContain('el-chart--entering');
      const legendLayout = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart-legend-layout.scss'),
        'utf8',
      );
      expect(legendLayout).toContain('el-chart__frame--side');
      const selection = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart-selection.scss'),
        'utf8',
      );
      expect(selection).toContain('el-chart__bar--selected');
      const handles = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart-handles.scss'),
        'utf8',
      );
      expect(handles).toContain('el-chart__handle');
      expect(handles).toContain('el-chart__pin');
      for (const [file, selector] of [
        ['chart-labels.scss', '&__value-label'],
        ['chart-references.scss', '&__reference-line'],
        ['chart-zoom.scss', '&__zoom-button'],
      ]) {
        const styles = await readFile(componentUiPath(tmp, 'charts/chart', file), 'utf8');
        expect(styles, file).toContain(selector);
      }

      const brush = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart-brush.ts'),
        'utf8',
      );
      expect(brush).toContain("selector: 'el-chart-brush'");
      for (const ext of ['html', 'scss']) {
        expect(
          existsSync(componentUiPath(tmp, 'charts/chart', `chart-brush.${ext}`)),
        ).toBe(true);
      }

      const drill = await readFile(
        componentUiPath(tmp, 'charts/chart', 'chart-drill.ts'),
        'utf8',
      );
      expect(drill).toContain("selector: 'el-chart-drill'");
      expect(drill).toContain("from '../../breadcrumb/breadcrumb'");
      for (const ext of ['html', 'scss']) {
        expect(
          existsSync(componentUiPath(tmp, 'charts/chart', `chart-drill.${ext}`)),
        ).toBe(true);
      }
      expect(
        existsSync(componentUiPath(tmp, 'breadcrumb', 'breadcrumb-item.ts')),
      ).toBe(true);

      const scale = await readFile(
        componentUiPath(tmp, 'charts/core', 'scale.ts'),
        'utf8',
      );
      expect(scale).toContain('export function niceTicks');
      expect(scale).toContain('export function chartColor');

      for (const part of ['chart-legend', 'chart-tooltip', 'chart-table', 'chart-toolbar']) {
        for (const ext of ['ts', 'html', 'scss']) {
          expect(
            existsSync(componentUiPath(tmp, 'charts/core', `${part}.${ext}`)),
          ).toBe(true);
        }
      }
      expect(existsSync(componentUiPath(tmp, 'charts/core', 'core.ts'))).toBe(
        true,
      );
      const exporter = await readFile(
        componentUiPath(tmp, 'charts/core', 'chart-export.ts'),
        'utf8',
      );
      expect(exporter).toContain('export function exportChartSvg');
      expect(exporter).toContain('export async function copyChartCsv');
      const sync = await readFile(
        componentUiPath(tmp, 'charts/core', 'chart-sync.ts'),
        'utf8',
      );
      expect(sync).toContain('export class ElChartSync');
      const highlight = await readFile(
        componentUiPath(tmp, 'charts/core', 'chart-highlight.ts'),
        'utf8',
      );
      expect(highlight).toContain('export class ElChartHighlight');

      // Only what el-chart needs: the other charts are their own entries.
      for (const other of ['sparkline', 'donut', 'gauge']) {
        expect(existsSync(componentUiPath(tmp, 'charts', other)), other).toBe(
          false,
        );
      }
      expect(existsSync(componentUiPath(tmp, 'chart', 'chart.ts'))).toBe(false);
      expect(
        existsSync(componentUiPath(tmp, 'charts/chart', 'chart.stories.ts')),
      ).toBe(false);
      expect(
        existsSync(componentUiPath(tmp, 'charts/core', 'scale.spec.ts')),
      ).toBe(false);
    });
  });

  it('adds charts/donut and charts/gauge with their own main files', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      const output = runCli('add', 'charts/donut', 'charts/gauge');
      expect(output).toContain("from './ui/charts/donut/donut-chart'");
      expect(output).toContain("from './ui/charts/gauge/gauge'");

      for (const [dir, file, selector] of [
        ['charts/donut', 'donut-chart.ts', 'el-donut-chart'],
        ['charts/gauge', 'gauge.ts', 'el-gauge'],
      ]) {
        const source = await readFile(componentUiPath(tmp, dir, file), 'utf8');
        expect(source).toContain(`selector: '${selector}'`);
        expect(source).toContain("from '../core/scale'");
      }
      expect(existsSync(componentUiPath(tmp, 'charts/core', 'scale.ts'))).toBe(
        true,
      );
    });
  });
});
