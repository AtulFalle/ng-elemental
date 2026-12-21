import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add shiny-text e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElShinyText', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'shiny-text');

      const ts = await readFile(
        componentUiPath(tmp, 'shiny-text', 'shiny-text.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-shiny-text'");
      expect(ts).toContain('export class ElShinyText');
      expect(ts).toContain("from '../motion/motion'");

      const scss = await readFile(
        componentUiPath(tmp, 'shiny-text', 'shiny-text.scss'),
        'utf8',
      );
      expect(scss).toContain('@property --el-shiny-text-x');
      expect(scss).toContain('background-clip: text');

      expect(existsSync(componentUiPath(tmp, 'motion', 'motion.ts'))).toBe(
        true,
      );
      expect(
        existsSync(componentUiPath(tmp, 'shiny-text', 'shiny-text.stories.ts')),
      ).toBe(false);
    });
  });
});
