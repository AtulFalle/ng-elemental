import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add scheduler e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElScheduler with the calendar helpers', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'scheduler');

      const ts = await readFile(
        componentUiPath(tmp, 'scheduler', 'scheduler.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-scheduler'");
      expect(ts).toContain('export class ElScheduler');
      expect(ts).toContain('export class ElSchedulerEventDef');
      expect(ts).toContain("from '../calendar/date'");

      const layout = await readFile(
        componentUiPath(tmp, 'scheduler', 'scheduler-layout.ts'),
        'utf8',
      );
      expect(layout).toContain('export function layoutDay');

      for (const file of [
        'scheduler-drag.ts',
        'scheduler-keys.ts',
        'scheduler.html',
        'scheduler.scss',
      ]) {
        expect(existsSync(componentUiPath(tmp, 'scheduler', file))).toBe(true);
      }
      expect(existsSync(componentUiPath(tmp, 'calendar', 'date.ts'))).toBe(
        true,
      );
      expect(existsSync(componentUiPath(tmp, 'icon', 'icon.ts'))).toBe(true);
      for (const file of [
        'scheduler.stories.ts',
        'scheduler.interaction.stories.ts',
        'scheduler.story-shared.ts',
        'scheduler-layout.spec.ts',
      ]) {
        expect(existsSync(componentUiPath(tmp, 'scheduler', file))).toBe(false);
      }
    });
  });
});
