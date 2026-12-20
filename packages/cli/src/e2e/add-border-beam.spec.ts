import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add border-beam e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElBorderBeam', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'border-beam');

      const ts = await readFile(
        componentUiPath(tmp, 'border-beam', 'border-beam.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: '[elBorderBeam]'");
      expect(ts).toContain('export class ElBorderBeam');
      expect(ts).toContain("from '../motion/motion'");

      const scss = await readFile(
        componentUiPath(tmp, 'border-beam', 'border-beam.scss'),
        'utf8',
      );
      expect(scss).toContain('@property --el-beam-angle');
      expect(scss).toContain('conic-gradient');

      expect(existsSync(componentUiPath(tmp, 'motion', 'motion.ts'))).toBe(
        true,
      );
      expect(
        existsSync(
          componentUiPath(tmp, 'border-beam', 'border-beam.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
