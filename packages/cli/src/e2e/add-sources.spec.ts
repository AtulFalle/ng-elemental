import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add sources e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElSources with ElCitation', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'sources');

      const ts = await readFile(
        componentUiPath(tmp, 'sources', 'sources.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-sources'");
      expect(ts).toContain('export class ElSources');
      expect(ts).toContain("from '../citation/citation'");
      expect(ts).toContain("from '../collapsible/collapsible'");

      const citation = await readFile(
        componentUiPath(tmp, 'citation', 'citation.ts'),
        'utf8',
      );
      expect(citation).toContain("selector: 'el-citation'");
      expect(citation).toContain('export interface ElSource');
      expect(citation).toContain("from '../hover-card/hover-card'");

      const html = await readFile(
        componentUiPath(tmp, 'citation', 'citation.html'),
        'utf8',
      );
      expect(html).toContain('rel="noopener noreferrer"');
      expect(html).toContain('[attr.aria-label]="name()"');

      for (const [name, file] of [
        ['sources', 'sources.scss'],
        ['citation', 'citation.scss'],
        ['hover-card', 'hover-card.ts'],
        ['collapsible', 'collapsible.ts'],
      ] as const) {
        expect(existsSync(componentUiPath(tmp, name, file))).toBe(true);
      }
      expect(
        existsSync(componentUiPath(tmp, 'sources', 'sources.stories.ts')),
      ).toBe(false);
      expect(
        existsSync(componentUiPath(tmp, 'citation', 'citation.stories.ts')),
      ).toBe(false);
    });
  });
});
