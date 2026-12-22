import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const iconDir = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../ui/src/lib/icon',
);

const ICONS = `
  import type { ElIconData } from './icon-data';
  export const used: ElIconData = { name: 'used', shapes: [{ path: 'M1 1H2' }] };
  export const registered: ElIconData = { name: 'registered', shapes: [{ circle: [3, 3, 3] }] };
  export const unused: ElIconData = { name: 'unused', shapes: [{ path: 'M9 9H8' }] };
`;

/** Bundles an app entry for production, with `./icons` as the icon file above. */
async function bundle(entry: string): Promise<string> {
  const result = await build({
    stdin: { contents: entry, resolveDir: iconDir, loader: 'ts' },
    bundle: true,
    minify: true,
    write: false,
    format: 'esm',
    external: ['@angular/core'],
    plugins: [
      {
        name: 'icons',
        setup(plugin) {
          plugin.onResolve({ filter: /^\.\/icons$/ }, () => ({
            path: 'icons',
            namespace: 'icons',
          }));
          plugin.onLoad({ filter: /.*/, namespace: 'icons' }, () => ({
            contents: ICONS,
            loader: 'ts',
            resolveDir: iconDir,
          }));
        },
      },
    ],
  });
  return result.outputFiles[0].text;
}

describe('icons in a production bundle', () => {
  it('holds only the icons that the app uses', async () => {
    const code = await bundle(`
      import { provideElIcons } from './icon-data';
      import { used, registered } from './icons';
      console.log(used, provideElIcons(registered));
    `);
    expect(code).toContain('M1 1H2');
    expect(code).toContain('registered');
    expect(code).not.toContain('unused');
    expect(code).not.toContain('M9 9H8');
  });

  it('does not pull in Font Awesome', async () => {
    const code = await bundle(`
      import { ElIcon } from './icon';
      import { used } from './icons';
      console.log(ElIcon, used);
    `);
    expect(code).toContain('el-icon');
    expect(code).not.toContain('fa-solid');
  });
});
