import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add navigation-menu e2e', () => {
  it('installs @ng-elemental/cli from npm and adds ElNavigationMenu with its parts', async () => {
    await withCliConsumer(async ({ tmp, runCli }) => {
      runCli('add', 'navigation-menu');

      const menuTs = await readFile(
        componentUiPath(tmp, 'navigation-menu', 'navigation-menu.ts'),
        'utf8',
      );
      expect(menuTs).toContain("selector: 'el-navigation-menu'");
      expect(menuTs).toContain('export class ElNavigationMenu');
      expect(menuTs).toContain("from '../motion/motion'");

      const itemHtml = await readFile(
        componentUiPath(tmp, 'navigation-menu', 'navigation-menu-item.html'),
        'utf8',
      );
      expect(itemHtml).toContain('[attr.aria-expanded]');

      const linkTs = await readFile(
        componentUiPath(tmp, 'navigation-menu', 'navigation-menu-link.ts'),
        'utf8',
      );
      expect(linkTs).toContain("selector: 'a[elNavigationMenuLink]'");

      for (const file of [
        'navigation-menu-group.ts',
        'navigation-menu.token.ts',
        'navigation-menu.scss',
      ]) {
        expect(existsSync(componentUiPath(tmp, 'navigation-menu', file))).toBe(true);
      }

      // Copied with it, because the menu imports them.
      for (const [name, file] of [
        ['icon', 'icon.ts'],
        ['motion', 'reduced-motion.ts'],
      ]) {
        expect(existsSync(componentUiPath(tmp, name, file))).toBe(true);
      }

      expect(
        existsSync(
          componentUiPath(tmp, 'navigation-menu', 'navigation-menu.stories.ts'),
        ),
      ).toBe(false);
    });
  });
});
