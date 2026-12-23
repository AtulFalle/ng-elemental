import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add field e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElField and ElFieldset', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'field');

      const fieldTs = await readFile(
        componentUiPath(tmp, 'field', 'field.ts'),
        'utf8',
      );
      expect(fieldTs).toContain("selector: 'el-field'");
      expect(fieldTs).toContain('export class ElField');

      const fieldHtml = await readFile(
        componentUiPath(tmp, 'field', 'field.html'),
        'utf8',
      );
      expect(fieldHtml).toContain('el-field__label');
      expect(fieldHtml).toContain('<ng-content');

      const fieldScss = await readFile(
        componentUiPath(tmp, 'field', 'field.scss'),
        'utf8',
      );
      expect(fieldScss).toContain('--el-color-error');

      const fieldsetTs = await readFile(
        componentUiPath(tmp, 'field', 'fieldset.ts'),
        'utf8',
      );
      expect(fieldsetTs).toContain("selector: 'el-fieldset'");

      const token = await readFile(
        componentUiPath(tmp, 'field', 'field.token.ts'),
        'utf8',
      );
      expect(token).toContain('export const EL_FIELD');
      expect(token).toContain('export function provideElFieldMessages');

      expect(
        existsSync(componentUiPath(tmp, 'field', 'field.stories.ts')),
      ).toBe(false);
      expect(
        existsSync(componentUiPath(tmp, 'field', 'field-forms.stories.ts')),
      ).toBe(false);
    });
  });

  it('copies field with input, since input reads the field around it', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'input');

      const inputTs = await readFile(
        componentUiPath(tmp, 'input', 'input.ts'),
        'utf8',
      );
      expect(inputTs).toContain("from '../field/field.token'");
      expect(existsSync(componentUiPath(tmp, 'field', 'field.token.ts'))).toBe(
        true,
      );
    });
  });
});
