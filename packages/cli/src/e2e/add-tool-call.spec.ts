import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add tool-call e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElToolCall', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'tool-call');

      const ts = await readFile(
        componentUiPath(tmp, 'tool-call', 'tool-call.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-tool-call'");
      expect(ts).toContain('export class ElToolCall');
      expect(ts).toContain("from '../trace/trace-step'");

      const html = await readFile(
        componentUiPath(tmp, 'tool-call', 'tool-call.html'),
        'utf8',
      );
      expect(html).toContain('elToolCallInput');
      expect(html).toContain('aria-live="polite"');

      expect(existsSync(componentUiPath(tmp, 'tool-call', 'tool-call.scss'))).toBe(true);
      for (const [dir, file] of [
        ['badge', 'badge.ts'],
        ['button', 'button.ts'],
        ['trace', 'trace-step.ts'],
      ]) {
        expect(existsSync(componentUiPath(tmp, dir, file))).toBe(true);
      }
      for (const file of ['tool-call.stories.ts', 'tool-call.dom.spec.ts']) {
        expect(existsSync(componentUiPath(tmp, 'tool-call', file))).toBe(false);
      }
    });
  });
});
