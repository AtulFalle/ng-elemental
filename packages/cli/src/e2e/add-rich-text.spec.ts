import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add rich-text e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElRichText with markdown and icon', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'rich-text');

      const ts = await readFile(
        componentUiPath(tmp, 'rich-text', 'rich-text.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-rich-text'");
      expect(ts).toContain('export class ElRichText');
      expect(ts).toContain("from '../markdown/markdown-parse'");

      const model = await readFile(
        componentUiPath(tmp, 'rich-text', 'rich-text-model.ts'),
        'utf8',
      );
      expect(model).toContain('export function docToHtml');

      const html = await readFile(
        componentUiPath(tmp, 'rich-text', 'rich-text.html'),
        'utf8',
      );
      expect(html).toContain('role="toolbar"');
      expect(html).toContain('role="textbox"');

      expect(
        existsSync(componentUiPath(tmp, 'rich-text', 'rich-text.scss')),
      ).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'markdown', 'markdown-parse.ts')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'icon', 'icon.ts'))).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'rich-text', 'rich-text.stories.ts')),
      ).toBe(false);
    });
  });
});
