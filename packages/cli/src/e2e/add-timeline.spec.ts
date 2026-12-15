import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add timeline e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElTimeline', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'timeline');

      const ts = await readFile(
        componentUiPath(tmp, 'timeline', 'timeline.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-timeline'");
      expect(ts).toContain('export class ElTimeline');

      const itemTs = await readFile(
        componentUiPath(tmp, 'timeline', 'timeline-item.ts'),
        'utf8',
      );
      expect(itemTs).toContain("selector: 'el-timeline-item'");
      expect(itemTs).toContain('export class ElTimelineMarker');

      const html = await readFile(
        componentUiPath(tmp, 'timeline', 'timeline-item.html'),
        'utf8',
      );
      expect(html).toContain('<time');
      expect(html).toContain('el-timeline-item__line');

      const scss = await readFile(
        componentUiPath(tmp, 'timeline', 'timeline-item.scss'),
        'utf8',
      );
      expect(scss).toContain('.el-timeline-item');
      expect(scss).toContain('--el-color-outline-variant');

      expect(
        existsSync(componentUiPath(tmp, 'timeline', 'timeline.stories.ts')),
      ).toBe(false);
    });
  });
});
