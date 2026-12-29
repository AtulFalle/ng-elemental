import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add diff e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElDiff with code-block', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'diff');

      const ts = await readFile(
        componentUiPath(tmp, 'diff', 'diff.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-diff'");
      expect(ts).toContain('export class ElDiff');
      expect(ts).toContain("from '../code-block/code-block'");

      const utils = await readFile(
        componentUiPath(tmp, 'diff', 'diff-utils.ts'),
        'utf8',
      );
      expect(utils).toContain('export function diffSequences');

      const html = await readFile(
        componentUiPath(tmp, 'diff', 'diff.html'),
        'utf8',
      );
      expect(html).toContain('<table');

      expect(existsSync(componentUiPath(tmp, 'diff', 'diff.scss'))).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'code-block', 'code-block.ts')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'diff', 'diff.stories.ts'))).toBe(
        false,
      );
    });
  });
});
