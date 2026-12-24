import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add tag-input e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElTagInput with chip and field', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'tag-input');

      const ts = await readFile(
        componentUiPath(tmp, 'tag-input', 'tag-input.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-tag-input'");
      expect(ts).toContain('export class ElTagInput');
      expect(ts).toContain('export function splitTags');
      expect(ts).toContain("from '../chip/chip'");
      expect(ts).toContain("from '../field/field.token'");

      const html = await readFile(
        componentUiPath(tmp, 'tag-input', 'tag-input.html'),
        'utf8',
      );
      expect(html).toContain('<el-chip');
      expect(html).toContain('aria-live="polite"');

      expect(
        existsSync(componentUiPath(tmp, 'tag-input', 'tag-input.scss')),
      ).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'chip', 'chip.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'icon', 'icon.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'field', 'field.token.ts'))).toBe(
        true,
      );
      for (const file of ['tag-input.stories.ts', 'tag-input.spec.ts']) {
        expect(existsSync(componentUiPath(tmp, 'tag-input', file))).toBe(false);
      }
    });
  });
});
