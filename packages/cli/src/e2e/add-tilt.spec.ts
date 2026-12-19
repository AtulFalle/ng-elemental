import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add tilt e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElTilt', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'tilt');

      const ts = await readFile(
        componentUiPath(tmp, 'tilt', 'tilt.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: '[elTilt]'");
      expect(ts).toContain('export class ElTilt');
      expect(ts).toContain("from '../motion/motion'");

      expect(existsSync(componentUiPath(tmp, 'tilt', 'tilt-glare.ts'))).toBe(
        true,
      );
      expect(existsSync(componentUiPath(tmp, 'tilt', 'tilt-glare.scss'))).toBe(
        true,
      );
      expect(
        existsSync(componentUiPath(tmp, 'motion', 'reduced-motion.ts')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'tilt', 'tilt.stories.ts'))).toBe(
        false,
      );
    });
  });
});
