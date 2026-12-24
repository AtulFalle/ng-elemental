import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add confirm e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElConfirmService with the dialog', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'confirm');

      const ts = await readFile(
        componentUiPath(tmp, 'confirm', 'confirm.ts'),
        'utf8',
      );
      expect(ts).toContain('export class ElConfirmService');
      expect(ts).toContain("selector: 'el-confirm-dialog'");
      expect(ts).toContain("role: 'alertdialog'");
      expect(ts).toContain("from '../dialog/dialog.service'");

      const html = await readFile(
        componentUiPath(tmp, 'confirm', 'confirm.html'),
        'utf8',
      );
      expect(html).toContain('[loading]="busy()"');

      expect(existsSync(componentUiPath(tmp, 'confirm', 'confirm.scss'))).toBe(
        true,
      );
      for (const [dir, file] of [
        ['dialog', 'dialog.service.ts'],
        ['dialog', 'dialog-ref.ts'],
        ['button', 'button.ts'],
        ['field', 'field.ts'],
        ['input', 'input.ts'],
      ]) {
        expect(existsSync(componentUiPath(tmp, dir, file))).toBe(true);
      }
      expect(
        existsSync(componentUiPath(tmp, 'confirm', 'confirm.stories.ts')),
      ).toBe(false);
    });
  });
});
