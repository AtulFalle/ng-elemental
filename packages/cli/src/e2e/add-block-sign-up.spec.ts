import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/sign-up e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the sign-up block with the form controls it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/sign-up');

      const ts = await readFile(componentUiPath(tmp, 'block/sign-up', 'sign-up.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-sign-up-block'");
      expect(ts).toContain('export class ElSignUpBlock');
      expect(ts).toContain("from '@angular/forms/signals'");
      expect(ts).toContain("from '../../password-input/password-input'");

      const html = await readFile(componentUiPath(tmp, 'block/sign-up', 'sign-up.html'), 'utf8');
      expect(html).toContain('method="post"');

      for (const dep of ['alert', 'button', 'checkbox', 'field', 'input', 'password-input', 'icon']) {
        expect(existsSync(componentUiPath(tmp, dep, `${dep}.ts`)), dep).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'block/sign-up', 'sign-up.stories.ts'))).toBe(false);
    });
  });
});
