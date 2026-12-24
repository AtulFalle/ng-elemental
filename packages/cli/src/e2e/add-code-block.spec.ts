import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add code-block e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElCodeBlock', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'code-block');

      const ts = await readFile(
        componentUiPath(tmp, 'code-block', 'code-block.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-code-block'");
      expect(ts).toContain('export class ElCodeBlock');
      expect(ts).toContain('export type ElCodeHighlighter');
      expect(ts).toContain("from '../button/button'");

      const html = await readFile(
        componentUiPath(tmp, 'code-block', 'code-block.html'),
        'utf8',
      );
      expect(html).toContain('el-code-block__number');
      expect(html).toContain('aria-hidden="true"');

      expect(
        existsSync(componentUiPath(tmp, 'code-block', 'code-block.scss')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'button', 'button.ts'))).toBe(
        true,
      );
      for (const file of ['code-block.stories.ts', 'code-block.spec.ts']) {
        expect(existsSync(componentUiPath(tmp, 'code-block', file))).toBe(
          false,
        );
      }
    });
  });
});
