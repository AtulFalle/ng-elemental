import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add reasoning e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElReasoning', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'reasoning');

      const ts = await readFile(
        componentUiPath(tmp, 'reasoning', 'reasoning.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-reasoning'");
      expect(ts).toContain('export class ElReasoning');
      expect(ts).toContain("from '../collapsible/collapsible'");

      const html = await readFile(
        componentUiPath(tmp, 'reasoning', 'reasoning.html'),
        'utf8',
      );
      expect(html).toContain('elCollapsibleTrigger');
      expect(html).toContain('aria-live="polite"');

      expect(existsSync(componentUiPath(tmp, 'reasoning', 'reasoning.scss'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'collapsible', 'collapsible.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'shiny-text', 'shiny-text.ts'))).toBe(true);
      for (const file of ['reasoning.stories.ts', 'reasoning.dom.spec.ts']) {
        expect(existsSync(componentUiPath(tmp, 'reasoning', file))).toBe(false);
      }
    });
  });
});
