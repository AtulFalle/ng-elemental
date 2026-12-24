import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add tour e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElTour with button, popover and motion', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'tour');

      const ts = await readFile(
        componentUiPath(tmp, 'tour', 'tour.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-tour'");
      expect(ts).toContain("selector: 'el-tour-step'");
      expect(ts).toContain("selector: '[elTourTarget]'");
      expect(ts).toContain('export class ElTour');
      expect(ts).toContain("from '../popover/popover-position'");

      const html = await readFile(
        componentUiPath(tmp, 'tour', 'tour.html'),
        'utf8',
      );
      expect(html).toContain('role="dialog"');
      expect(existsSync(componentUiPath(tmp, 'tour', 'tour.scss'))).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'popover', 'popover-position.ts')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'button', 'button.ts'))).toBe(
        true,
      );
      expect(existsSync(componentUiPath(tmp, 'tour', 'tour.stories.ts'))).toBe(
        false,
      );
    });
  });
});
