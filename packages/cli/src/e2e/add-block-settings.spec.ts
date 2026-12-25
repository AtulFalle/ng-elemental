import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/settings e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the settings block with the components it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/settings');

      const ts = await readFile(componentUiPath(tmp, 'block/settings', 'settings.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-settings-block'");
      expect(ts).toContain('export class ElSettingsBlock');
      expect(ts).toContain("from '@angular/forms/signals'");
      expect(ts).toContain("from '../../slide-toggle/slide-toggle'");

      for (const dep of ['alert', 'button', 'field', 'input', 'select', 'slide-toggle']) {
        expect(existsSync(componentUiPath(tmp, dep, `${dep}.ts`)), dep).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'block/settings', 'settings.stories.ts'))).toBe(false);
    });
  });
});
