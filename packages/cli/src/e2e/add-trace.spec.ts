import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add trace e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElTrace', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'trace');

      const ts = await readFile(componentUiPath(tmp, 'trace', 'trace.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-trace'");
      expect(ts).toContain('export class ElTrace');

      const step = await readFile(
        componentUiPath(tmp, 'trace', 'trace-step.ts'),
        'utf8',
      );
      expect(step).toContain("selector: 'el-trace-step'");
      expect(step).toContain('export class ElTraceStepDetail');
      expect(step).toContain("from '../shiny-text/shiny-text'");

      const html = await readFile(
        componentUiPath(tmp, 'trace', 'trace.html'),
        'utf8',
      );
      expect(html).toContain('aria-live="polite"');

      for (const file of ['trace.scss', 'trace-step.html', 'trace-step.scss', 'trace.token.ts']) {
        expect(existsSync(componentUiPath(tmp, 'trace', file))).toBe(true);
      }
      for (const dep of [
        ['loader', 'loader.ts'],
        ['shiny-text', 'shiny-text.ts'],
        ['icon', 'icon.ts'],
      ]) {
        expect(existsSync(componentUiPath(tmp, dep[0], dep[1]))).toBe(true);
      }
      for (const file of ['trace.stories.ts', 'trace.spec.ts', 'trace.dom.spec.ts']) {
        expect(existsSync(componentUiPath(tmp, 'trace', file))).toBe(false);
      }
    });
  });
});
