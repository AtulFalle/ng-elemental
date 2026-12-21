import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add spotlight e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElSpotlight', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'spotlight');

      const ts = await readFile(
        componentUiPath(tmp, 'spotlight', 'spotlight.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: '[elSpotlight]'");
      expect(ts).toContain("selector: '[elSpotlightGroup]'");
      expect(ts).toContain('export class ElSpotlight');
      expect(ts).toContain("from '../motion/motion'");

      expect(
        existsSync(componentUiPath(tmp, 'spotlight', 'spotlight-layer.ts')),
      ).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'spotlight', 'spotlight-layer.scss')),
      ).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'motion', 'reduced-motion.ts')),
      ).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'spotlight', 'spotlight.stories.ts')),
      ).toBe(false);
    });
  });
});
