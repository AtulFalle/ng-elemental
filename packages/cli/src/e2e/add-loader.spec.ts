import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add loader e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElLoader', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'motion');
      runCli('add', 'loader');

      const ts = await readFile(
        componentUiPath(tmp, 'loader', 'loader.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-loader'");
      expect(ts).toContain('export class ElLoader');
      expect(ts).toContain("from '../motion/motion'");

      const html = await readFile(
        componentUiPath(tmp, 'loader', 'loader.html'),
        'utf8',
      );
      expect(html).toContain('el-loader__drawing');

      const scss = await readFile(
        componentUiPath(tmp, 'loader', 'loader.scss'),
        'utf8',
      );
      expect(scss).toContain('@keyframes el-loader-turn');

      const objects = await readFile(
        componentUiPath(tmp, 'loader', 'loader-objects.scss'),
        'utf8',
      );
      expect(objects).toContain('@keyframes el-loader-turn-over');
      expect(objects).toContain('@keyframes el-loader-swing-start');
      expect(objects).toContain('@keyframes el-loader-deal');

      const halftone = await readFile(
        componentUiPath(tmp, 'loader', 'loader-halftone.ts'),
        'utf8',
      );
      expect(halftone).toContain('export class ElLoaderHalftone');
      expect(halftone).toContain("from '../motion/motion'");

      const state = await readFile(
        componentUiPath(tmp, 'loader', 'loader-state.scss'),
        'utf8',
      );
      expect(state).toContain('.el-loader__mark-check');

      expect(existsSync(componentUiPath(tmp, 'motion', 'motion.ts'))).toBe(
        true,
      );
      expect(
        existsSync(componentUiPath(tmp, 'loader', 'loader.stories.ts')),
      ).toBe(false);
    });
  });
});
