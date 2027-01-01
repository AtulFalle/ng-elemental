import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addComponents } from './add';
import { parseAddArgv, run } from './cli';
import { initCommand } from './init';

async function makeAngularApp(): Promise<string> {
  const tmp = await mkdtemp(join(tmpdir(), 'el-add-many-'));
  await writeFile(
    join(tmp, 'package.json'),
    `${JSON.stringify({ dependencies: { '@angular/core': '22.0.0' } })}\n`,
  );
  return tmp;
}

const ui = (tmp: string, name: string) => join(tmp, 'src/app/ui', name);

describe('parseAddArgv', () => {
  it('reads every positional name', () => {
    expect(parseAddArgv(['button', 'input', 'select'])).toEqual({
      names: ['button', 'input', 'select'],
      force: false,
    });
  });

  it('accepts comma-separated names and --force anywhere', () => {
    expect(parseAddArgv(['button,input', '--force', 'select'])).toEqual({
      names: ['button', 'input', 'select'],
      force: true,
    });
  });

  it('rejects a missing name and unknown flags', () => {
    expect(() => parseAddArgv([])).toThrow(/Usage/);
    expect(() => parseAddArgv(['button', '--forse'])).toThrow();
  });
});

describe('addComponents', () => {
  let tmp: string;
  let log: ReturnType<typeof vi.spyOn>;
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    tmp = await makeAngularApp();
    await initCommand({ cwd: tmp, yes: true, quiet: true });
    log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(async () => {
    log.mockRestore();
    warn.mockRestore();
    await rm(tmp, { recursive: true, force: true });
  });

  it('adds every component in one run', () => {
    const result = addComponents({
      cwd: tmp,
      names: ['button', 'input', 'select'],
    });

    expect(result.added.map((r) => r.name)).toEqual([
      'button',
      'input',
      'select',
    ]);
    for (const name of ['button', 'input', 'select']) {
      expect(existsSync(join(ui(tmp, name), `${name}.ts`))).toBe(true);
    }
    const output = log.mock.calls.map((call) => String(call[0])).join('\n');
    expect(output).toContain('Added button to src/app/ui/button');
    expect(output).toContain('Added input to src/app/ui/input');
    expect(output).toContain('Added select to src/app/ui/select');
  });

  it('ignores duplicate names', () => {
    const result = addComponents({ cwd: tmp, names: ['badge', 'badge'] });
    expect(result.added.map((r) => r.name)).toEqual(['badge']);
  });

  it('copies missing registry dependencies and reports them', () => {
    const result = addComponents({ cwd: tmp, names: ['checkbox', 'kanban'] });

    expect(result.dependencies).toEqual(['icon', 'sortable-list']);
    expect(existsSync(join(ui(tmp, 'icon'), 'icon.ts'))).toBe(true);
    expect(existsSync(join(ui(tmp, 'sortable-list'), 'sortable-list.ts'))).toBe(
      true,
    );
    const output = log.mock.calls.map((call) => String(call[0])).join('\n');
    expect(output).toContain(
      'Added icon to src/app/ui/icon (needed by checkbox)',
    );
    expect(output).toContain(
      'Added sortable-list to src/app/ui/sortable-list (needed by kanban)',
    );
  });

  it('leaves an existing dependency untouched, even with force', () => {
    addComponents({ cwd: tmp, names: ['icon'] });
    const iconTs = join(ui(tmp, 'icon'), 'icon.ts');
    writeFileSync(iconTs, '// edited locally\n');

    const result = addComponents({
      cwd: tmp,
      names: ['checkbox'],
      force: true,
    });

    expect(result.dependencies).toEqual([]);
    expect(readFileSync(iconTs, 'utf8')).toBe('// edited locally\n');
  });

  it('writes nothing when one name is unknown', () => {
    expect(() =>
      addComponents({ cwd: tmp, names: ['button', 'buton'] }),
    ).toThrow(/Unknown component "buton"/);
    expect(existsSync(ui(tmp, 'button'))).toBe(false);
  });

  it('writes nothing when a requested component exists, and lists every clash', () => {
    addComponents({ cwd: tmp, names: ['button', 'badge'] });

    expect(() =>
      addComponents({ cwd: tmp, names: ['input', 'button', 'badge'] }),
    ).toThrow(
      'src/app/ui/button, src/app/ui/badge already exist. Use --force to overwrite. Nothing was added.',
    );
    expect(existsSync(ui(tmp, 'input'))).toBe(false);
  });

  it('overwrites requested components with force', () => {
    addComponents({ cwd: tmp, names: ['badge'] });
    const badgeTs = join(ui(tmp, 'badge'), 'badge.ts');
    writeFileSync(badgeTs, '// edited locally\n');

    addComponents({ cwd: tmp, names: ['badge', 'chip'], force: true });

    expect(readFileSync(badgeTs, 'utf8')).toContain("selector: 'el-badge'");
    expect(existsSync(ui(tmp, 'chip'))).toBe(true);
  });

  it('writes no components when an icon name is unknown', async () => {
    const cwd = process.cwd();
    process.chdir(tmp);
    try {
      await expect(run(['add', 'button', 'icon/nope'])).rejects.toThrow(
        'Unknown icon "nope"',
      );
    } finally {
      process.chdir(cwd);
    }
    for (const name of ['button', 'icon', 'loader', 'motion']) {
      expect(existsSync(ui(tmp, name))).toBe(false);
    }
  });

  it('runs from the command line with several names', async () => {
    const cwd = process.cwd();
    process.chdir(tmp);
    try {
      await run(['add', 'separator', 'stack']);
    } finally {
      process.chdir(cwd);
    }
    expect(existsSync(ui(tmp, 'separator'))).toBe(true);
    expect(existsSync(ui(tmp, 'stack'))).toBe(true);
  });
});
