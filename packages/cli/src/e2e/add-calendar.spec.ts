import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add calendar e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElCalendar', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'calendar');

      const ts = await readFile(
        componentUiPath(tmp, 'calendar', 'calendar.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-calendar'");
      expect(ts).toContain('export class ElCalendar');
      expect(ts).toContain('export class ElCalendarDay');
      expect(ts).toContain('readonly dateDisabled');

      const dateTs = await readFile(
        componentUiPath(tmp, 'calendar', 'date.ts'),
        'utf8',
      );
      expect(dateTs).toContain(
        "ElCalendarMode = 'single' | 'multiple' | 'range'",
      );

      const html = await readFile(
        componentUiPath(tmp, 'calendar', 'calendar.html'),
        'utf8',
      );
      expect(html).toContain('role="grid"');

      expect(
        existsSync(componentUiPath(tmp, 'calendar', 'calendar.scss')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'icon', 'icon.ts'))).toBe(true);
      expect(
        existsSync(componentUiPath(tmp, 'datepicker', 'date-picker.ts')),
      ).toBe(false);
      for (const file of ['calendar.stories.ts', 'date.spec.ts']) {
        expect(existsSync(componentUiPath(tmp, 'calendar', file))).toBe(false);
      }
    });
  });
});
