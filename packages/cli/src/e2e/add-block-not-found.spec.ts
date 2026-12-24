import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/not-found e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the not-found block with button and icon', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      const output = runCli('add', 'block/not-found');
      expect(output).toContain('block/not-found/not-found');

      const ts = await readFile(
        componentUiPath(tmp, 'block/not-found', 'not-found.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-not-found-block'");
      expect(ts).toContain('export class ElNotFoundBlock');
      expect(ts).toContain("from '../../button/button'");

      const html = await readFile(
        componentUiPath(tmp, 'block/not-found', 'not-found.html'),
        'utf8',
      );
      expect(html).toContain('el-not-found-block__heading');

      const scss = await readFile(
        componentUiPath(tmp, 'block/not-found', 'not-found.scss'),
        'utf8',
      );
      expect(scss).toContain('container-type: inline-size');

      expect(existsSync(componentUiPath(tmp, 'button', 'button.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'icon', 'icon.ts'))).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'block/not-found', 'not-found.stories.ts')),
      ).toBe(false);
    });
  });
});
