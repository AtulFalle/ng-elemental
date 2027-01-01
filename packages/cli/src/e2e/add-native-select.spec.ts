import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add native-select e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElNativeSelect with icon and field token', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'native-select');

      const ts = await readFile(
        componentUiPath(tmp, 'native-select', 'native-select.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-native-select'");
      expect(ts).toContain('export class ElNativeSelect');
      expect(ts).toContain("from '../icon/icon'");
      expect(ts).toContain("from '../field/field.token'");

      const html = await readFile(
        componentUiPath(tmp, 'native-select', 'native-select.html'),
        'utf8',
      );
      expect(html).toContain('<select');
      expect(html).toContain('<optgroup');

      expect(
        existsSync(componentUiPath(tmp, 'native-select', 'native-select.scss')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'icon', 'icon.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'field', 'field.token.ts'))).toBe(true);
      expect(
        existsSync(
          componentUiPath(tmp, 'native-select', 'native-select.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
