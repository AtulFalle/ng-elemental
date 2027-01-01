import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add color-picker e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElColorPicker and ElColorArea', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'color-picker');

      const pickerTs = await readFile(
        componentUiPath(tmp, 'color-picker', 'color-picker.ts'),
        'utf8',
      );
      expect(pickerTs).toContain("selector: 'el-color-picker'");
      expect(pickerTs).toContain('export class ElColorPicker');
      expect(pickerTs).toContain("from '../field/field.token'");
      expect(pickerTs).toContain("from '../popover/popover-position'");

      const areaHtml = await readFile(
        componentUiPath(tmp, 'color-picker', 'color-area.html'),
        'utf8',
      );
      expect(areaHtml).toContain('role="slider"');

      const colorTs = await readFile(componentUiPath(tmp, 'color-picker', 'color.ts'), 'utf8');
      expect(colorTs).toContain('export function parseColor');

      for (const [name, file] of [
        ['field', 'field.token.ts'],
        ['icon', 'icon.ts'],
        ['popover', 'popover-position.ts'],
      ]) {
        expect(existsSync(componentUiPath(tmp, name, file))).toBe(true);
      }
      expect(
        existsSync(componentUiPath(tmp, 'color-picker', 'color-picker.stories.ts')),
      ).toBe(false);
      expect(existsSync(componentUiPath(tmp, 'color-picker', 'color.spec.ts'))).toBe(false);
    });
  });
});
