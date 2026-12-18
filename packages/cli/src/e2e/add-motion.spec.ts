import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add motion e2e', () => {
  it('installs @ng-elemental/cli from npm and adds the motion foundation', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');

      const barrel = await readFile(
        componentUiPath(tmp, 'motion', 'motion.ts'),
        'utf8',
      );
      expect(barrel).toContain('ElMotion');
      expect(barrel).toContain('elRafLoop');
      expect(barrel).toContain('splitText');

      const service = await readFile(
        componentUiPath(tmp, 'motion', 'reduced-motion.ts'),
        'utf8',
      );
      expect(service).toContain('export class ElMotion');
      expect(service).toContain('export function provideElMotion');
      expect(service).toContain('(prefers-reduced-motion: reduce)');

      const loop = await readFile(
        componentUiPath(tmp, 'motion', 'raf-loop.ts'),
        'utf8',
      );
      expect(loop).toContain('export function elRafLoop');
      expect(loop).toContain('visibilitychange');

      const viewport = await readFile(
        componentUiPath(tmp, 'motion', 'in-viewport.ts'),
        'utf8',
      );
      expect(viewport).toContain('IntersectionObserver');

      const split = await readFile(
        componentUiPath(tmp, 'motion', 'split-text.ts'),
        'utf8',
      );
      expect(split).toContain('Intl');

      expect(
        existsSync(componentUiPath(tmp, 'motion', 'motion.stories.ts')),
      ).toBe(false);
      expect(
        existsSync(componentUiPath(tmp, 'motion', 'motion.story-host.ts')),
      ).toBe(false);
    });
  });
});
