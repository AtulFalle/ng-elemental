import { existsSync } from 'node:fs';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add several components e2e', () => {
  it('adds every name passed to one add command, plus missing dependencies', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      const output = runCli('add', 'button', 'checkbox', 'select');

      for (const name of ['button', 'checkbox', 'select']) {
        expect(existsSync(componentUiPath(tmp, name, `${name}.ts`))).toBe(true);
        expect(output).toContain(`Added ${name} to src/app/ui/${name}`);
      }
      expect(existsSync(componentUiPath(tmp, 'icon', 'icon.ts'))).toBe(true);
      expect(output).toContain('Added icon to src/app/ui/icon (needed by');
    });
  });
});
