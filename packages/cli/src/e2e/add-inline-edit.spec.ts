import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add inline-edit e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElInlineEdit with input, button and icon', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'inline-edit');

      const ts = await readFile(
        componentUiPath(tmp, 'inline-edit', 'inline-edit.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-inline-edit'");
      expect(ts).toContain('export class ElInlineEdit');
      expect(ts).toContain("from '../input/input'");

      const html = await readFile(
        componentUiPath(tmp, 'inline-edit', 'inline-edit.html'),
        'utf8',
      );
      expect(html).toContain('role="alert"');

      expect(
        existsSync(componentUiPath(tmp, 'inline-edit', 'inline-edit.scss')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'input', 'input.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'button', 'button.ts'))).toBe(
        true,
      );
      expect(existsSync(componentUiPath(tmp, 'icon', 'icon.ts'))).toBe(true);
      expect(
        existsSync(
          componentUiPath(tmp, 'inline-edit', 'inline-edit.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
