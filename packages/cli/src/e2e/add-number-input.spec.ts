import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add number-input e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElNumberInput with the field token and icons', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'number-input');

      const ts = await readFile(
        componentUiPath(tmp, 'number-input', 'number-input.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-number-input'");
      expect(ts).toContain('export class ElNumberInput');
      expect(ts).toContain('export function parseLocaleNumber');
      expect(ts).toContain("from '../field/field.token'");

      const html = await readFile(
        componentUiPath(tmp, 'number-input', 'number-input.html'),
        'utf8',
      );
      expect(html).toContain('role="spinbutton"');
      expect(html).toContain('inputmode="decimal"');

      const scss = await readFile(
        componentUiPath(tmp, 'number-input', 'number-input.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-number-input');

      // Copied with it, because the component imports them.
      for (const [name, file] of [
        ['field', 'field.token.ts'],
        ['icon', 'icon.ts'],
      ]) {
        expect(existsSync(componentUiPath(tmp, name, file))).toBe(true);
      }

      expect(
        existsSync(
          componentUiPath(tmp, 'number-input', 'number-input.stories.ts'),
        ),
      ).toBe(false);
      expect(
        existsSync(
          componentUiPath(tmp, 'number-input', 'number-input.spec.ts'),
        ),
      ).toBe(false);
    });
  });
});
