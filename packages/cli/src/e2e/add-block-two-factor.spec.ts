import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/two-factor e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the two-factor block with the form controls it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/two-factor');

      const ts = await readFile(componentUiPath(tmp, 'block/two-factor', 'two-factor.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-two-factor-block'");
      expect(ts).toContain('export class ElTwoFactorBlock');
      expect(ts).toContain("from '@angular/forms/signals'");
      expect(ts).toContain("from '../../otp-input/otp-input'");

      const html = await readFile(componentUiPath(tmp, 'block/two-factor', 'two-factor.html'), 'utf8');
      expect(html).toContain('method="post"');

      for (const dep of ['alert', 'button', 'checkbox', 'field', 'input', 'otp-input']) {
        expect(existsSync(componentUiPath(tmp, dep, `${dep}.ts`)), dep).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'block/two-factor', 'two-factor.stories.ts'))).toBe(false);
    });
  });
});
