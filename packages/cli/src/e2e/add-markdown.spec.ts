import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add markdown e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElMarkdown', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'markdown');

      const ts = await readFile(
        componentUiPath(tmp, 'markdown', 'markdown.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-markdown'");
      expect(ts).toContain('export class ElMarkdown');
      expect(ts).toContain("from '../code-block/code-block'");

      const parser = await readFile(
        componentUiPath(tmp, 'markdown', 'markdown-parse.ts'),
        'utf8',
      );
      expect(parser).toContain('export function parseMarkdown');
      expect(parser).toContain('export function safeMarkdownUrl');

      const html = await readFile(
        componentUiPath(tmp, 'markdown', 'markdown.html'),
        'utf8',
      );
      expect(html).toContain('rel="noopener noreferrer"');
      expect(html).toContain('<el-code-block');
      expect(html).toContain('<el-citation');
      expect(
        existsSync(componentUiPath(tmp, 'citation', 'citation.ts')),
      ).toBe(true);

      expect(existsSync(componentUiPath(tmp, 'markdown', 'markdown.scss'))).toBe(
        true,
      );
      expect(
        existsSync(componentUiPath(tmp, 'code-block', 'code-block.ts')),
      ).toBe(true);
      for (const file of [
        'markdown.stories.ts',
        'markdown.story-host.ts',
        'markdown.spec.ts',
        'markdown.dom.spec.ts',
      ]) {
        expect(existsSync(componentUiPath(tmp, 'markdown', file))).toBe(false);
      }
    });
  });
});
