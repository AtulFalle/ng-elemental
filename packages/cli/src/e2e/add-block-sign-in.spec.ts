import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/sign-in e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the sign-in block with the form controls it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/sign-in');

      const ts = await readFile(componentUiPath(tmp, 'block/sign-in', 'sign-in.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-sign-in-block'");
      expect(ts).toContain('export class ElSignInBlock');
      expect(ts).toContain("from '@angular/forms/signals'");
      expect(ts).toContain("from '../../password-input/password-input'");

      const html = await readFile(componentUiPath(tmp, 'block/sign-in', 'sign-in.html'), 'utf8');
      expect(html).toContain('method="post"');

      for (const dep of ['alert', 'button', 'checkbox', 'field', 'input', 'password-input', 'icon']) {
        expect(existsSync(componentUiPath(tmp, dep, `${dep}.ts`)), dep).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'block/sign-in', 'sign-in.stories.ts'))).toBe(false);
    });
  });
});
