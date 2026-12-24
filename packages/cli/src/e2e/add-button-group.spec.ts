import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add button-group e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElButtonGroup', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'button-group');

      const ts = await readFile(
        componentUiPath(tmp, 'button-group', 'button-group.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-button-group'");
      expect(ts).toContain('export class ElButtonGroup');
      expect(ts).toContain('export abstract class ElButtonGroupBase');
      expect(ts).toContain('export function toolbarButtons');

      expect(
        existsSync(componentUiPath(tmp, 'button-group', 'button-group.scss')),
      ).toBe(true);
      expect(
        existsSync(
          componentUiPath(tmp, 'button-group', 'button-group.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
