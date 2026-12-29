import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add transfer e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElTransfer with checkbox, button and sortable list', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'transfer');

      const ts = await readFile(
        componentUiPath(tmp, 'transfer', 'transfer.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-transfer'");
      expect(ts).toContain('export class ElTransfer');
      expect(ts).toContain("from '../sortable-list/sortable-list'");
      expect(ts).toContain("from '../checkbox/checkbox'");

      const html = await readFile(
        componentUiPath(tmp, 'transfer', 'transfer.html'),
        'utf8',
      );
      expect(html).toContain('<el-sortable-list');
      expect(html).toContain('aria-live="polite"');

      expect(existsSync(componentUiPath(tmp, 'transfer', 'transfer.scss'))).toBe(true);
      for (const dep of [
        ['checkbox', 'checkbox.ts'],
        ['button', 'button.ts'],
        ['icon', 'icon.ts'],
        ['sortable-list', 'sortable-list.ts'],
      ]) {
        expect(existsSync(componentUiPath(tmp, dep[0], dep[1]))).toBe(true);
      }
      expect(
        existsSync(componentUiPath(tmp, 'transfer', 'transfer.stories.ts')),
      ).toBe(false);
    });
  });
});
