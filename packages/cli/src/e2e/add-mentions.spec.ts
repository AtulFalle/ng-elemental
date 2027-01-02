import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add mentions e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElMentions with its helpers', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'mentions');

      const ts = await readFile(
        componentUiPath(tmp, 'mentions', 'mentions.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-mentions'");
      expect(ts).toContain('export class ElMentions');
      expect(ts).toContain("from './mentions-utils'");
      expect(ts).toContain("from './mention-list'");

      const utils = await readFile(
        componentUiPath(tmp, 'mentions', 'mentions-utils.ts'),
        'utf8',
      );
      expect(utils).toContain('export function findMentionQuery');

      const html = await readFile(
        componentUiPath(tmp, 'mentions', 'mentions.html'),
        'utf8',
      );
      expect(html).toContain('<el-mention-list');

      const list = await readFile(
        componentUiPath(tmp, 'mentions', 'mention-list.html'),
        'utf8',
      );
      expect(list).toContain('role="listbox"');
      for (const file of ['mention-list.ts', 'mention-list.scss']) {
        expect(existsSync(componentUiPath(tmp, 'mentions', file)), file).toBe(true);
      }

      expect(existsSync(componentUiPath(tmp, 'mentions', 'mentions.scss'))).toBe(
        true,
      );
      expect(
        existsSync(componentUiPath(tmp, 'mentions', 'mentions.stories.ts')),
      ).toBe(false);
    });
  });
});
