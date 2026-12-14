import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add textarea e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElTextarea', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'textarea');

      const ts = await readFile(
        componentUiPath(tmp, 'textarea', 'textarea.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-textarea'");
      expect(ts).toContain('export class ElTextarea');
      expect(ts).toContain("ElTextareaSize = 'sm' | 'md' | 'lg'");
      expect(ts).toContain('clampTextareaHeight');

      const html = await readFile(
        componentUiPath(tmp, 'textarea', 'textarea.html'),
        'utf8',
      );
      expect(html).toContain('<textarea');
      expect(html).toContain('el-textarea__count');

      const scss = await readFile(
        componentUiPath(tmp, 'textarea', 'textarea.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-textarea');
      expect(scss).toContain('--el-color-outline-variant');

      expect(
        existsSync(componentUiPath(tmp, 'textarea', 'textarea.stories.ts')),
      ).toBe(false);
    });
  });
});
