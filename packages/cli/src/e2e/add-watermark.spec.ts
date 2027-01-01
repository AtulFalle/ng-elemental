import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add watermark e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElWatermark', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'watermark');

      const ts = await readFile(
        componentUiPath(tmp, 'watermark', 'watermark.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-watermark'");
      expect(ts).toContain('export class ElWatermark');
      expect(ts).toContain("'aria-hidden', 'true'");

      expect(
        existsSync(componentUiPath(tmp, 'watermark', 'watermark.scss')),
      ).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'watermark', 'watermark.spec.ts')),
      ).toBe(false);
      expect(
        existsSync(componentUiPath(tmp, 'watermark', 'watermark.stories.ts')),
      ).toBe(false);
    });
  });
});
