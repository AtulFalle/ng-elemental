import { existsSync, readdirSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { componentUiPath, withCliConsumer } from './helpers';

describe('add font-inter e2e', () => {
  it('copies the Inter file, its licence and the stylesheet, with no remote URL', async () => {
    await withCliConsumer(
      async ({ tmp, runCli }) => {
        expect(existsSync(join(tmp, 'src/app/ui/font-inter'))).toBe(false);

        const output = runCli('add', 'font-inter');
        expect(output).toContain('Added font-inter');
        expect(output).toContain("@use './app/ui/font-inter/inter'");
        expect(output).not.toContain('import {');

        const files = readdirSync(join(tmp, 'src/app/ui/font-inter')).sort();
        expect(files).toEqual([
          'OFL.txt',
          'inter-latin-wght-normal.woff2',
          'inter.scss',
        ]);

        const woff2 = componentUiPath(
          tmp,
          'font-inter',
          'inter-latin-wght-normal.woff2',
        );
        const bytes = await readFile(woff2);
        expect(bytes.subarray(0, 4).toString('latin1')).toBe('wOF2');
        expect(statSync(woff2).size).toBeLessThan(60_000);

        const licence = await readFile(
          componentUiPath(tmp, 'font-inter', 'OFL.txt'),
          'utf8',
        );
        expect(licence).toContain('The Inter Project Authors');
        expect(licence).toContain('SIL Open Font License, Version 1.1');

        const scss = await readFile(
          componentUiPath(tmp, 'font-inter', 'inter.scss'),
          'utf8',
        );
        expect(scss).toContain("font-family: 'Inter';");
        expect(scss).toContain('font-weight: 100 900;');
        expect(scss).toContain("font-family: 'Inter Fallback';");
        expect(scss).not.toMatch(/https?:\/\//);
      },
      { initArgs: ['--yes', '--font', 'system'] },
    );
  });

  it('is copied by init when Inter is picked, and wired into styles.scss', async () => {
    await withCliConsumer(async ({ tmp }) => {
      expect(
        existsSync(
          componentUiPath(tmp, 'font-inter', 'inter-latin-wght-normal.woff2'),
        ),
      ).toBe(true);
      const styles = await readFile(join(tmp, 'src/styles.scss'), 'utf8');
      expect(styles).toContain("@use './app/ui/font-inter/inter';");
    });
  });

  it('sets the token for "my own font" from init flags', async () => {
    await withCliConsumer(
      async ({ tmp }) => {
        expect(existsSync(join(tmp, 'src/app/ui/font-inter'))).toBe(false);
        const styles = await readFile(join(tmp, 'src/styles.scss'), 'utf8');
        expect(styles).toContain(
          "--el-font-sans: 'Atkinson Hyperlegible', ui-sans-serif",
        );
      },
      {
        initArgs: [
          '--yes',
          '--font',
          'custom',
          '--font-family',
          'Atkinson Hyperlegible',
        ],
      },
    );
  });
});
