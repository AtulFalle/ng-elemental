import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/reset-password e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the reset-password block with the form controls it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/reset-password');

      const ts = await readFile(componentUiPath(tmp, 'block/reset-password', 'reset-password.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-reset-password-block'");
      expect(ts).toContain('export class ElResetPasswordBlock');
      expect(ts).toContain("from '@angular/forms/signals'");
      expect(ts).toContain("from '../../password-input/password-input'");

      const html = await readFile(componentUiPath(tmp, 'block/reset-password', 'reset-password.html'), 'utf8');
      expect(html).toContain('autocomplete="new-password"');

      for (const dep of ['alert', 'button', 'field', 'input', 'password-input', 'icon']) {
        expect(existsSync(componentUiPath(tmp, dep, `${dep}.ts`)), dep).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'block/reset-password', 'reset-password.stories.ts'))).toBe(false);
    });
  });
});
