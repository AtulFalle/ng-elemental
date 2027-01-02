import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add rich-text e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElRichText with markdown, icon and mentions', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'rich-text');

      const ts = await readFile(
        componentUiPath(tmp, 'rich-text', 'rich-text.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-rich-text'");
      expect(ts).toContain('export class ElRichText');

      const output = await readFile(
        componentUiPath(tmp, 'rich-text', 'rich-text-output.ts'),
        'utf8',
      );
      expect(output).toContain('export function docToHtml');
      const pieces = [
        'model',
        'edit',
        'input',
        'html',
        'dom',
        'tools',
        'history',
        'view',
        'link',
        'state',
        'commands',
        'mention',
        'mentions',
      ];
      const sources = [ts, output];
      for (const piece of pieces) {
        const path = componentUiPath(tmp, 'rich-text', `rich-text-${piece}.ts`);
        expect(existsSync(path)).toBe(true);
        sources.push(await readFile(path, 'utf8'));
      }
      // Every piece is imported by another installed file, so none is left behind.
      for (const piece of pieces) {
        expect(
          sources.some((source) =>
            source.includes(`from './rich-text-${piece}'`),
          ),
        ).toBe(true);
      }
      for (const piece of ['state', 'commands', 'view', 'link', 'tools']) {
        expect(ts).toContain(`from './rich-text-${piece}'`);
      }
      expect(sources.join('\n')).toContain("from '../markdown/markdown-parse'");
      // Mentions reuse the list and helpers of el-mentions, installed with it.
      expect(ts).toContain("from '../mentions/mention-list'");
      expect(existsSync(componentUiPath(tmp, 'mentions', 'mention-list.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'mentions', 'mentions-utils.ts'))).toBe(true);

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
        existsSync(
          componentUiPath(tmp, 'rich-text', 'rich-text.story-shared.ts'),
        ),
      ).toBe(false);
      expect(
        existsSync(componentUiPath(tmp, 'rich-text', 'rich-text.stories.ts')),
      ).toBe(false);
    });
  });
});
