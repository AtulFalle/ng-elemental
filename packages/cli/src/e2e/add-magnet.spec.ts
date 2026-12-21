import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add magnet e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElMagnet', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'magnet');

      const ts = await readFile(
        componentUiPath(tmp, 'magnet', 'magnet.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: '[elMagnet]'");
      expect(ts).toContain('export class ElMagnet');
      expect(ts).toContain("from '../motion/motion'");

      expect(
        existsSync(componentUiPath(tmp, 'motion', 'reduced-motion.ts')),
      ).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'magnet', 'magnet.stories.ts')),
      ).toBe(false);
    });
  });
});
