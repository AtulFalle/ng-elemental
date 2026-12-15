import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add key-value e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElKeyValue', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'key-value');

      const ts = await readFile(
        componentUiPath(tmp, 'key-value', 'key-value.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-key-value'");
      expect(ts).toContain('export class ElKeyValue');
      expect(ts).toContain("ElKeyValueLayout = 'horizontal' | 'stacked'");

      const itemTs = await readFile(
        componentUiPath(tmp, 'key-value', 'key-value-item.ts'),
        'utf8',
      );
      expect(itemTs).toContain("selector: 'el-key-value-item'");
      expect(itemTs).toContain('export class ElKeyValueItem');
      expect(itemTs).toContain('navigator.clipboard.writeText');

      const html = await readFile(
        componentUiPath(tmp, 'key-value', 'key-value-item.html'),
        'utf8',
      );
      expect(html).toContain('role="term"');
      expect(html).toContain('role="definition"');

      const scss = await readFile(
        componentUiPath(tmp, 'key-value', 'key-value-item.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-key-value-item');
      expect(scss).toContain('--el-color-on-surface-variant');

      expect(
        existsSync(componentUiPath(tmp, 'key-value', 'key-value.stories.ts')),
      ).toBe(false);
    });
  });
});
