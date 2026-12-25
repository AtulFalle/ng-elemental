import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add block/billing e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the billing block with the components it uses', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'block/billing');

      const ts = await readFile(componentUiPath(tmp, 'block/billing', 'billing.ts'), 'utf8');
      expect(ts).toContain("selector: 'el-billing-block'");
      expect(ts).toContain('export class ElBillingBlock');
      expect(ts).toContain("from '../../table/table'");

      for (const dep of ['alert', 'button', 'empty-state', 'table', 'icon']) {
        expect(existsSync(componentUiPath(tmp, dep, `${dep}.ts`)), dep).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'block/billing', 'billing.stories.ts'))).toBe(false);
    });
  });
});
