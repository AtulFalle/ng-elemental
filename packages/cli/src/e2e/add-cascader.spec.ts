import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add cascader e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElCascader with chip and icon', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'cascader');

      const ts = await readFile(
        componentUiPath(tmp, 'cascader', 'cascader.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-cascader'");
      expect(ts).toContain('export class ElCascader');
      expect(ts).toContain("from '../chip/chip'");
      expect(ts).toContain("from '../icon/icon'");

      const utils = await readFile(
        componentUiPath(tmp, 'cascader', 'cascader-utils.ts'),
        'utf8',
      );
      expect(utils).toContain('export function searchCascaderPaths');

      for (const piece of [
        'cascader-columns',
        'cascader-selection',
        'cascader-roving',
        'cascader-panel',
      ]) {
        expect(ts).toContain(`from './${piece}'`);
        expect(
          existsSync(componentUiPath(tmp, 'cascader', `${piece}.ts`)),
        ).toBe(true);
      }
      expect(ts).toContain("'./cascader-panel.scss'");
      expect(
        existsSync(componentUiPath(tmp, 'cascader', 'cascader-panel.scss')),
      ).toBe(true);

      const html = await readFile(
        componentUiPath(tmp, 'cascader', 'cascader.html'),
        'utf8',
      );
      expect(html).toContain('role="combobox"');
      expect(html).toContain('role="listbox"');

      expect(
        existsSync(componentUiPath(tmp, 'cascader', 'cascader.scss')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'chip', 'chip.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'icon', 'icon.ts'))).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'cascader', 'cascader.stories.ts')),
      ).toBe(false);
      expect(
        existsSync(
          componentUiPath(tmp, 'cascader', 'cascader.story-shared.ts'),
        ),
      ).toBe(false);
    });
  });
});
