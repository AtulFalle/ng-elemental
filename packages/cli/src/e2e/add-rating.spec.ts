import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add rating e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElRating with icon and field', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'rating');

      const ts = await readFile(
        componentUiPath(tmp, 'rating', 'rating.ts'),
        'utf8',
      );
      expect(ts).toContain("selector: 'el-rating'");
      expect(ts).toContain('export class ElRating');
      expect(ts).toContain('export function ratingFills');
      expect(ts).toContain("from '../icon/icon'");
      expect(ts).toContain("from '../field/field.token'");

      const html = await readFile(
        componentUiPath(tmp, 'rating', 'rating.html'),
        'utf8',
      );
      expect(html).toContain('role="radiogroup"');
      expect(html).toContain('role="img"');
      expect(html).toContain('type="radio"');

      expect(existsSync(componentUiPath(tmp, 'rating', 'rating.scss'))).toBe(
        true,
      );
      expect(existsSync(componentUiPath(tmp, 'icon', 'icons.ts'))).toBe(true);
      expect(existsSync(componentUiPath(tmp, 'field', 'field.token.ts'))).toBe(
        true,
      );
      for (const file of ['rating.stories.ts', 'rating.spec.ts']) {
        expect(existsSync(componentUiPath(tmp, 'rating', file))).toBe(false);
      }
    });
  });
});
