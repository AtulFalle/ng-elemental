import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add reveal e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElReveal', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'reveal');

      const ts = await readFile(
        componentUiPath(tmp, 'reveal', 'reveal.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: '[elReveal]'");
      expect(ts).toContain("selector: '[elRevealGroup]'");
      expect(ts).toContain('export class ElReveal');
      expect(ts).toContain('export class ElRevealGroup');
      expect(ts).toContain("from '../motion/motion'");

      expect(existsSync(componentUiPath(tmp, 'motion', 'in-viewport.ts'))).toBe(
        true,
      );
      expect(
        existsSync(componentUiPath(tmp, 'reveal', 'reveal.stories.ts')),
      ).toBe(false);
    });
  });
});
