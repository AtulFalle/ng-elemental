import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add click-spark e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElClickSpark', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'click-spark');

      const ts = await readFile(
        componentUiPath(tmp, 'click-spark', 'click-spark.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: '[elClickSpark]'");
      expect(ts).toContain('export class ElClickSpark');
      expect(ts).toContain("from '../motion/motion'");

      expect(existsSync(componentUiPath(tmp, 'motion', 'raf-loop.ts'))).toBe(
        true,
      );
      expect(
        existsSync(
          componentUiPath(tmp, 'click-spark', 'click-spark.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
