import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add json-viewer e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElJsonViewer with icon', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'json-viewer');

      const ts = await readFile(
        componentUiPath(tmp, 'json-viewer', 'json-viewer.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-json-viewer'");
      expect(ts).toContain('export class ElJsonViewer');
      expect(ts).toContain("from '../icon/icon'");

      const utils = await readFile(
        componentUiPath(tmp, 'json-viewer', 'json-viewer-utils.ts'),
        'utf8',
      );
      expect(utils).toContain('export function flattenJson');

      const html = await readFile(
        componentUiPath(tmp, 'json-viewer', 'json-viewer.html'),
        'utf8',
      );
      expect(html).toContain('role="tree"');

      expect(
        existsSync(componentUiPath(tmp, 'json-viewer', 'json-viewer.scss')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'icon', 'icon.ts'))).toBe(true);
      expect(
        existsSync(
          componentUiPath(tmp, 'json-viewer', 'json-viewer.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
