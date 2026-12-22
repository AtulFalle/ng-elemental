import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const iconDir = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../ui/src/lib/icon',
);

/** Bundles an app entry for production, next to the icon files. */
async function bundle(entry: string): Promise<string> {
  const result = await build({
    stdin: { contents: entry, resolveDir: iconDir, loader: 'ts' },
    bundle: true,
    minify: true,
    write: false,
    format: 'esm',
    external: ['@angular/core'],
  });
  return result.outputFiles[0].text;
}

describe('icons in a production bundle', () => {
  it('holds only the icons that the app uses', async () => {
    const code = await bundle(`
      import { provideElIcons } from './icon-data';
      import { elIconCheck, elIconSearch } from './icons';
      console.log(elIconCheck, provideElIcons(elIconSearch));
    `);
    expect(code).toContain('"check"');
    expect(code).toContain('"search"');
    expect(code.match(/shapes:/g)).toHaveLength(2);
    expect(code).not.toContain('M13.25 3.75H7');
  });

  it('does not pull in Font Awesome', async () => {
    const code = await bundle(`
      import { ElIcon } from './icon';
      console.log(ElIcon);
    `);
    expect(code).toContain('el-icon');
    expect(code).not.toContain('fa-solid');
    expect(code).not.toContain('shapes:');
  });
});

describe('the icon set', () => {
  const source = readFileSync(join(iconDir, 'icons.ts'), 'utf8');
  const list = source.slice(source.indexOf('export const elIcons:'));
  const icons = [
    ...source.matchAll(
      /export const (elIcon\w+): ElIconData = \{\s*name: '([a-z-]+)',(?:\s*aliases: \[([^\]]*)\])?/g,
    ),
  ];

  it('lists every icon once', () => {
    expect(icons.length).toBeGreaterThanOrEqual(151);
    for (const [, constant] of icons) {
      expect(list.split(`  ${constant},`)).toHaveLength(2);
    }
  });

  it('names each const after its icon, with no name used twice', () => {
    const names = icons.flatMap(([, constant, name, aliases]) => {
      const pascal = name.replace(/(^|-)([a-z])/g, (_, __, c: string) =>
        c.toUpperCase(),
      );
      expect(constant).toBe(`elIcon${pascal}`);
      return [name, ...(aliases?.match(/[a-z-]+/g) ?? [])];
    });
    expect(new Set(names).size).toBe(names.length);
  });

  it('has words to search for each icon', async () => {
    const code = await bundle(`
      import { EL_ICON_KEYWORDS } from './icon-keywords';
      export default EL_ICON_KEYWORDS;
    `);
    const url = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
    const words: Record<string, string[]> = (
      await import(/* @vite-ignore */ url)
    ).default;
    expect(Object.keys(words).sort()).toEqual(
      icons.map(([, , name]) => name).sort(),
    );
    expect(Object.values(words).every((list) => list.length > 0)).toBe(true);
    expect(words['trash']).toContain('bin');
  });

  it('keeps to one grid and one line width', () => {
    expect(source).not.toMatch(/viewBox:|strokeWidth:|stroke: false/);
  });
});
