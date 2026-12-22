import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from './cli';
import { addIcons, findIcon, searchIcons } from './icons';
import { initCommand } from './init';

async function makeAngularApp(): Promise<string> {
  const tmp = await mkdtemp(join(tmpdir(), 'el-add-icon-'));
  await writeFile(
    join(tmp, 'package.json'),
    `${JSON.stringify({ dependencies: { '@angular/core': '22.0.0' } })}\n`,
  );
  return tmp;
}

const OLD_COPY = `import type { ElIconData, ElIconShape } from './icon-data';

export const elIconCheck: ElIconData = {
  name: 'check',
  shapes: [{ path: 'M4.75 12.75 9.5 17.5 19.25 6.75' }],
};

/** Every icon of this file, for \`provideElIcons(...elIcons)\`. */
export const elIcons: readonly ElIconData[] = [
  elIconCheck,
];
`;

describe('searchIcons', () => {
  it('finds icons by meaning and by every word of the query', () => {
    expect(searchIcons('bin').map((icon) => icon.name)).toContain('trash');
    expect(searchIcons('file code').map((icon) => icon.name)).toEqual([
      'file-code',
    ]);
    expect(searchIcons('no such thing at all')).toEqual([]);
  });

  it('finds an icon by another name', () => {
    expect(findIcon('xmark')).toMatchObject({
      name: 'x',
      constName: 'elIconX',
    });
    expect(findIcon('Calendar')?.constName).toBe('elIconCalendar');
  });
});

describe('addIcons', () => {
  let tmp: string;
  let log: ReturnType<typeof vi.spyOn>;
  const iconsFile = () => join(tmp, 'src/app/ui/icon/icons.ts');

  beforeEach(async () => {
    tmp = await makeAngularApp();
    await initCommand({ cwd: tmp, yes: true, quiet: true });
    log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(async () => {
    log.mockRestore();
    await rm(tmp, { recursive: true, force: true });
  });

  it('copies icon when the app has none, which brings every icon', () => {
    const result = addIcons({ cwd: tmp, names: ['icon/calendar'] });
    expect(result.componentAdded).toBe(true);
    expect(existsSync(iconsFile())).toBe(true);
    expect(readFileSync(iconsFile(), 'utf8')).toContain(
      'export const elIconCalendar',
    );
    const output = log.mock.calls.map((call) => String(call[0])).join('\n');
    expect(output).toContain(
      "import { elIconCalendar } from './ui/icon/icons';",
    );
  });

  it('adds a missing icon to an older copy, with the shapes it shares', () => {
    addIcons({ cwd: tmp, names: ['icon/check'], quiet: true });
    writeFileSync(iconsFile(), OLD_COPY);

    const result = addIcons({
      cwd: tmp,
      names: ['icon/file-text', 'icon/check'],
      quiet: true,
    });

    expect(result.added.map((icon) => icon.name)).toEqual(['file-text']);
    expect(result.present.map((icon) => icon.name)).toEqual(['check']);
    const source = readFileSync(iconsFile(), 'utf8');
    expect(source.indexOf('const PAGE')).toBeGreaterThan(0);
    expect(source.indexOf('const PAGE')).toBeLessThan(
      source.indexOf('export const elIconFileText'),
    );
    expect(source).toContain('  elIconCheck,\n  elIconFileText,\n];');
    expect(source.match(/export const elIconCheck\b/g)).toHaveLength(1);
  });

  it('takes another name and does not add an icon twice', () => {
    addIcons({ cwd: tmp, names: ['icon/check'], quiet: true });
    writeFileSync(iconsFile(), OLD_COPY);
    addIcons({ cwd: tmp, names: ['icon/gear'], quiet: true });
    addIcons({ cwd: tmp, names: ['icon/settings'], quiet: true });
    expect(
      readFileSync(iconsFile(), 'utf8').match(/export const elIconSettings\b/g),
    ).toHaveLength(1);
  });

  it('stops on an unknown icon without writing', () => {
    expect(() => addIcons({ cwd: tmp, names: ['icon/nope-nope'] })).toThrow(
      /Unknown icon "nope-nope"/,
    );
    expect(existsSync(iconsFile())).toBe(false);
  });

  it('runs from the command line next to components', async () => {
    const cwd = process.cwd();
    process.chdir(tmp);
    try {
      await run(['add', 'button', 'icon/trash']);
    } finally {
      process.chdir(cwd);
    }
    expect(existsSync(join(tmp, 'src/app/ui/button/button.ts'))).toBe(true);
    expect(readFileSync(iconsFile(), 'utf8')).toContain(
      'export const elIconTrash',
    );
  });
});
