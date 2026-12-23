import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add overlay e2e', () => {
  it('adds the shared panel base and scroll lock with the sheet', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'sheet');

      const barrel = await readFile(
        componentUiPath(tmp, 'overlay', 'overlay.ts'),
        'utf8',
      );
      expect(barrel).toContain('ElEdgePanel');
      expect(barrel).toContain('elLockScroll');

      const panel = await readFile(
        componentUiPath(tmp, 'overlay', 'edge-panel.ts'),
        'utf8',
      );
      expect(panel).toContain('export abstract class ElEdgePanel');

      const lock = await readFile(
        componentUiPath(tmp, 'overlay', 'scroll-lock.ts'),
        'utf8',
      );
      expect(lock).toContain('export function elUnlockScroll');

      const sheet = await readFile(
        componentUiPath(tmp, 'sheet', 'sheet.ts'),
        'utf8',
      );
      expect(sheet).toContain("from '../overlay/overlay'");

      expect(
        existsSync(componentUiPath(tmp, 'overlay', 'overlay.stories.ts')),
      ).toBe(false);
    });
  });
});
