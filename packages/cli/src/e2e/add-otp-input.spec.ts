import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add otp-input e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElOtpInput with the field token', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'otp-input');

      const ts = await readFile(
        componentUiPath(tmp, 'otp-input', 'otp-input.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-otp-input'");
      expect(ts).toContain('export class ElOtpInput');
      expect(ts).toContain('export function cleanOtp');
      expect(ts).toContain("from '../field/field.token'");

      const html = await readFile(
        componentUiPath(tmp, 'otp-input', 'otp-input.html'),
        'utf8',
      );
      expect(html).toContain('autocomplete="one-time-code"');
      expect(html).toContain('aria-hidden="true"');

      expect(
        existsSync(componentUiPath(tmp, 'otp-input', 'otp-input.scss')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'field', 'field.token.ts'))).toBe(
        true,
      );
      for (const file of ['otp-input.stories.ts', 'otp-input.spec.ts']) {
        expect(existsSync(componentUiPath(tmp, 'otp-input', file))).toBe(false);
      }
    });
  });
});
