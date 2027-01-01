import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add time-picker e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElTimePicker and ElDateTimePicker', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'time-picker');

      const pickerTs = await readFile(
        componentUiPath(tmp, 'time-picker', 'time-picker.ts'),
        'utf8',
      );
      expect(pickerTs).toContain("selector: 'el-time-picker'");
      expect(pickerTs).toContain('export class ElTimePicker');
      // Angular forms bind to the picker directly and get a parse error for text that is not a time.
      expect(pickerTs).toContain('transformedValue');
      expect(pickerTs).toContain("from '../field/field.token'");

      const pickerHtml = await readFile(
        componentUiPath(tmp, 'time-picker', 'time-picker.html'),
        'utf8',
      );
      expect(pickerHtml).toContain('role="combobox"');

      const listHtml = await readFile(
        componentUiPath(tmp, 'time-picker', 'time-list.html'),
        'utf8',
      );
      expect(listHtml).toContain('role="listbox"');

      const timeTs = await readFile(
        componentUiPath(tmp, 'time-picker', 'time.ts'),
        'utf8',
      );
      expect(timeTs).toContain('export function readTypedTime');

      const dateTimeTs = await readFile(
        componentUiPath(tmp, 'time-picker', 'date-time-picker.ts'),
        'utf8',
      );
      expect(dateTimeTs).toContain("selector: 'el-date-time-picker'");
      expect(dateTimeTs).toContain("from '../calendar/calendar'");

      // Copied with it, because the pickers import them.
      for (const [name, file] of [
        ['calendar', 'calendar.ts'],
        ['calendar', 'date.ts'],
        ['field', 'field.token.ts'],
        ['icon', 'icon.ts'],
      ]) {
        expect(existsSync(componentUiPath(tmp, name, file))).toBe(true);
      }

      for (const file of [
        'time-picker.stories.ts',
        'time-picker-forms.stories.ts',
        'date-time-picker.stories.ts',
        'time.spec.ts',
      ]) {
        expect(existsSync(componentUiPath(tmp, 'time-picker', file))).toBe(false);
      }
    });
  });
});
