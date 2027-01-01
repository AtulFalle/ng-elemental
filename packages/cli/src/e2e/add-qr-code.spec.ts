import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add qr-code e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElQrCode with its encoder', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'qr-code');

      const ts = await readFile(
        componentUiPath(tmp, 'qr-code', 'qr-code.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-qr-code'");
      expect(ts).toContain('export class ElQrCode');
      expect(ts).toContain("from './qr-encode'");

      const encoder = await readFile(
        componentUiPath(tmp, 'qr-code', 'qr-encode.ts'),
        'utf8',
      );
      expect(encoder).toContain('export function encodeQr');

      const html = await readFile(
        componentUiPath(tmp, 'qr-code', 'qr-code.html'),
        'utf8',
      );
      expect(html).toContain('role="img"');

      expect(existsSync(componentUiPath(tmp, 'qr-code', 'qr-code.scss'))).toBe(
        true,
      );
      expect(
        existsSync(componentUiPath(tmp, 'qr-code', 'qr-encode.spec.ts')),
      ).toBe(false);
      expect(
        existsSync(componentUiPath(tmp, 'qr-code', 'qr-code.stories.ts')),
      ).toBe(false);
    });
  });
});
