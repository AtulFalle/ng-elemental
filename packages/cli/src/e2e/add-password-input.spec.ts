import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add password-input e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElPasswordInput with the field token and icons', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'password-input');

      const ts = await readFile(
        componentUiPath(tmp, 'password-input', 'password-input.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-password-input'");
      expect(ts).toContain('export class ElPasswordInput');
      expect(ts).toContain("from '../field/field.token'");
      expect(ts).toContain('elIconEyeOff');

      const html = await readFile(
        componentUiPath(tmp, 'password-input', 'password-input.html'),
        'utf8',
      );
      expect(html).toContain('[attr.aria-pressed]="visible()"');
      expect(html).toContain('[attr.autocomplete]="autocomplete()"');

      expect(
        existsSync(
          componentUiPath(tmp, 'password-input', 'password-input.scss'),
        ),
      ).toBe(true);
      for (const [name, file] of [
        ['field', 'field.token.ts'],
        ['icon', 'icon.ts'],
      ]) {
        expect(existsSync(componentUiPath(tmp, name, file))).toBe(true);
      }
      expect(
        existsSync(
          componentUiPath(tmp, 'password-input', 'password-input.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
