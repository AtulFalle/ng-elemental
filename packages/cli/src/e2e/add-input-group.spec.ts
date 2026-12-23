import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add input-group e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElInputGroup with the input it needs', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'input-group');

      const groupTs = await readFile(
        componentUiPath(tmp, 'input-group', 'input-group.ts'),
        'utf8',
      );
      expect(groupTs).toContain("selector: 'el-input-group'");
      expect(groupTs).toContain('export class ElInputGroup');
      expect(groupTs).toContain(
        "selector: '[elInputGroupStart], [elInputGroupEnd]'",
      );
      expect(groupTs).toContain("from '../input/input'");

      const groupHtml = await readFile(
        componentUiPath(tmp, 'input-group', 'input-group.html'),
        'utf8',
      );
      expect(groupHtml).toContain('[elInputGroupStart]');
      expect(groupHtml).toContain('[elInputGroupEnd]');

      const groupScss = await readFile(
        componentUiPath(tmp, 'input-group', 'input-group.scss'),
        'utf8',
      );
      expect(groupScss).toContain('--el-color-outline-variant');
      expect(groupScss).toContain('.el-input__control:focus-visible');

      const inputTs = await readFile(
        componentUiPath(tmp, 'input', 'input.ts'),
        'utf8',
      );
      expect(inputTs).toContain('export const EL_INPUT_GROUP');
      expect(existsSync(componentUiPath(tmp, 'field', 'field.token.ts'))).toBe(
        true,
      );

      expect(
        existsSync(
          componentUiPath(tmp, 'input-group', 'input-group.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
