import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add meter-group e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElMeterGroup', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'meter-group');

      const ts = await readFile(
        componentUiPath(tmp, 'meter-group', 'meter-group.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-meter-group'");
      expect(ts).toContain('export class ElMeterGroup');

      const html = await readFile(
        componentUiPath(tmp, 'meter-group', 'meter-group.html'),
        'utf8',
      );
      expect(html).toContain('role="meter"');

      expect(
        existsSync(componentUiPath(tmp, 'meter-group', 'meter-group.scss')),
      ).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'meter-group', 'meter-group.spec.ts')),
      ).toBe(false);
      expect(
        existsSync(
          componentUiPath(tmp, 'meter-group', 'meter-group.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
