import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add command e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElCommand', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'command');

      const ts = await readFile(
        componentUiPath(tmp, 'command', 'command.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-command'");
      expect(ts).toContain('export class ElCommand');
      expect(ts).toContain('export function commandMatches');

      const item = await readFile(
        componentUiPath(tmp, 'command', 'command-item.ts'),
        'utf8',
      );
      expect(item).toContain("selector: 'el-command-item'");
      expect(item).toContain("role: 'option'");

      const group = await readFile(
        componentUiPath(tmp, 'command', 'command-group.ts'),
        'utf8',
      );
      expect(group).toContain("selector: 'el-command-group'");

      const html = await readFile(
        componentUiPath(tmp, 'command', 'command.html'),
        'utf8',
      );
      expect(html).toContain('role="combobox"');
      expect(html).toContain('role="listbox"');

      for (const file of [
        'command.scss',
        'command-item.html',
        'command-item.scss',
        'command-group.html',
        'command-group.scss',
        'command-empty.ts',
        'command-shortcut.ts',
        'command.token.ts',
      ]) {
        expect(existsSync(componentUiPath(tmp, 'command', file))).toBe(true);
      }

      expect(
        existsSync(componentUiPath(tmp, 'command', 'command.stories.ts')),
      ).toBe(false);
    });
  });
});
