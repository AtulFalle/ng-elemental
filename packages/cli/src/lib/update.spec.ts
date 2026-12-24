import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addComponents } from './add';
import { parseUpdateArgv, run } from './cli';
import { unifiedDiff } from './diff';
import { initCommand } from './init';
import {
  LOCK_FILENAME,
  cliVersion,
  hashContent,
  readLock,
  writeLock,
} from './lock';
import { getComponentRegistryDir } from './registry';
import {
  checkUpdates,
  formatUpdateJson,
  formatUpdateList,
  planUpdate,
  updateComponents,
} from './update';

async function makeApp(): Promise<string> {
  const tmp = await mkdtemp(join(tmpdir(), 'el-update-'));
  await writeFile(
    join(tmp, 'package.json'),
    `${JSON.stringify({ dependencies: { '@angular/core': '22.0.0' } })}\n`,
  );
  await initCommand({ cwd: tmp, yes: true, skipTheme: true, quiet: true });
  return tmp;
}

/** Makes the app look as if `file` was copied from an older version with `oldContent`. */
function pretendOlderCopy(
  tmp: string,
  name: string,
  file: string,
  oldContent: string,
  localContent = oldContent,
): void {
  writeFileSync(join(tmp, 'src/app/ui', name, file), localContent);
  const lock = readLock(tmp);
  lock.components[name].version = '1.0.0';
  lock.components[name].files[file] = hashContent(oldContent);
  writeLock(tmp, lock);
}

const registryFile = (name: string, file: string) =>
  readFileSync(join(getComponentRegistryDir(name), file), 'utf8');
const appFile = (tmp: string, name: string, file: string) =>
  readFileSync(join(tmp, 'src/app/ui', name, file), 'utf8');

describe('add records the copied version', () => {
  let tmp: string;
  afterEach(async () => {
    vi.restoreAllMocks();
    if (tmp) await rm(tmp, { recursive: true, force: true });
  });

  it('writes elemental-lock.json with the version and a hash per file, dependencies included', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['checkbox'], quiet: true });

    const lock = JSON.parse(readFileSync(join(tmp, LOCK_FILENAME), 'utf8'));
    expect(lock.lockfileVersion).toBe(1);
    expect(lock.components.checkbox.version).toBe(cliVersion());
    expect(lock.components.checkbox.files['checkbox.ts']).toBe(
      hashContent(registryFile('checkbox', 'checkbox.ts')),
    );
    expect(Object.keys(lock.components)).toContain('icon');
  });

  it('dry run writes no lock file', async () => {
    tmp = await makeApp();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    addComponents({ cwd: tmp, names: ['button'], dryRun: true });
    expect(existsSync(join(tmp, LOCK_FILENAME))).toBe(false);
  });
});

describe('update', () => {
  let tmp: string;
  afterEach(async () => {
    vi.restoreAllMocks();
    if (tmp) await rm(tmp, { recursive: true, force: true });
  });

  it('lists up-to-date and outdated components', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['button', 'chip'], quiet: true });
    pretendOlderCopy(tmp, 'chip', 'chip.scss', '.el-chip {}\n');

    const statuses = checkUpdates(tmp);
    expect(statuses.find((s) => s.name === 'button')?.state).toBe('up-to-date');
    expect(statuses.find((s) => s.name === 'chip')).toMatchObject({
      state: 'update',
      installedVersion: '1.0.0',
      changedByYou: [],
    });

    const text = formatUpdateList(statuses, 'src/app/ui');
    expect(text).toContain(`1.0.0 → ${cliVersion()}`);
    expect(text).toContain('update ready');
    expect(text).toContain('npx @ng-elemental/cli update chip');
    for (const line of text.split('\n')) {
      expect(line.length).toBeLessThanOrEqual(80);
    }
  });

  it('prints the list as JSON and writes nothing', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['badge', 'button'], quiet: true });
    pretendOlderCopy(tmp, 'badge', 'badge.scss', '.old {}\n', '.mine {}\n');
    vi.spyOn(process, 'cwd').mockReturnValue(tmp);
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    await run(['update', '--json']);
    expect(log).toHaveBeenCalledTimes(1);
    const output = log.mock.calls[0][0] as string;
    expect(output).toBe(formatUpdateJson(checkUpdates(tmp)));
    const statuses = JSON.parse(output);
    expect(statuses).toContainEqual({
      name: 'badge',
      installedVersion: '1.0.0',
      latestVersion: cliVersion(),
      state: 'update',
      changedByYou: ['badge.scss'],
    });
    expect(statuses).toContainEqual({
      name: 'button',
      installedVersion: cliVersion(),
      latestVersion: cliVersion(),
      state: 'up-to-date',
      changedByYou: [],
    });
    expect(appFile(tmp, 'badge', 'badge.scss')).toBe('.mine {}\n');
  });

  it('rejects --json with names or --all', () => {
    const message = '--json only works without component names or --all.';
    expect(() => parseUpdateArgv(['card', '--json'])).toThrow(message);
    expect(() => parseUpdateArgv(['--all', '--json'])).toThrow(message);
  });

  it('updates an unchanged component in one step', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['chip'], quiet: true });
    pretendOlderCopy(tmp, 'chip', 'chip.scss', '.el-chip {}\n');

    const [result] = await updateComponents({
      cwd: tmp,
      names: ['chip'],
      quiet: true,
    });

    expect(result.updated).toEqual(['chip.scss']);
    expect(result.kept).toEqual([]);
    expect(appFile(tmp, 'chip', 'chip.scss')).toBe(
      registryFile('chip', 'chip.scss'),
    );
    expect(readLock(tmp).components.chip.version).toBe(cliVersion());
    expect(checkUpdates(tmp).find((s) => s.name === 'chip')?.state).toBe(
      'up-to-date',
    );
  });

  it('shows the difference for a file you changed and keeps your version by default', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['chip'], quiet: true });
    pretendOlderCopy(
      tmp,
      'chip',
      'chip.scss',
      '.el-chip {}\n',
      '.el-chip { color: hotpink; }\n',
    );
    const lines: string[] = [];
    vi.spyOn(console, 'log').mockImplementation((line?: unknown) => {
      lines.push(String(line ?? ''));
    });

    const [result] = await updateComponents({ cwd: tmp, names: ['chip'] });

    expect(result.kept).toEqual(['chip.scss']);
    expect(appFile(tmp, 'chip', 'chip.scss')).toBe(
      '.el-chip { color: hotpink; }\n',
    );
    const output = lines.join('\n');
    expect(output).toContain('you changed it');
    expect(output).toContain('-.el-chip { color: hotpink; }');
    expect(output).toContain('update chip --force');
    // Kept files are not offered again until a later version changes them.
    expect(checkUpdates(tmp).find((s) => s.name === 'chip')?.state).toBe(
      'up-to-date',
    );
  });

  it('replaces a changed file when you answer yes or pass --force', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['chip', 'badge'], quiet: true });
    pretendOlderCopy(tmp, 'chip', 'chip.scss', 'old\n', 'mine\n');
    pretendOlderCopy(tmp, 'badge', 'badge.scss', 'old\n', 'mine\n');
    const ask = vi.fn().mockResolvedValue(true);

    await updateComponents({
      cwd: tmp,
      names: ['chip'],
      interactive: true,
      ask,
      quiet: true,
    });
    await updateComponents({
      cwd: tmp,
      names: ['badge'],
      force: true,
      quiet: true,
    });

    expect(ask).toHaveBeenCalledOnce();
    expect(appFile(tmp, 'chip', 'chip.scss')).toBe(
      registryFile('chip', 'chip.scss'),
    );
    expect(appFile(tmp, 'badge', 'badge.scss')).toBe(
      registryFile('badge', 'badge.scss'),
    );
  });

  it('dry run shows the diff and writes nothing', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['chip'], quiet: true });
    pretendOlderCopy(tmp, 'chip', 'chip.scss', '.el-chip {}\n');
    const before = readFileSync(join(tmp, LOCK_FILENAME), 'utf8');
    const lines: string[] = [];
    vi.spyOn(console, 'log').mockImplementation((line?: unknown) => {
      lines.push(String(line ?? ''));
    });

    await updateComponents({ cwd: tmp, names: ['chip'], dryRun: true });

    expect(appFile(tmp, 'chip', 'chip.scss')).toBe('.el-chip {}\n');
    expect(readFileSync(join(tmp, LOCK_FILENAME), 'utf8')).toBe(before);
    expect(lines.join('\n')).toContain('-.el-chip {}');
  });

  it('treats a component copied before the lock file existed as possibly changed', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['chip'], quiet: true });
    writeFileSync(
      join(tmp, LOCK_FILENAME),
      '{"lockfileVersion":1,"components":{}}\n',
    );
    writeFileSync(join(tmp, 'src/app/ui/chip/chip.scss'), 'mine\n');

    expect(checkUpdates(tmp).find((s) => s.name === 'chip')?.state).toBe(
      'untracked',
    );
    const [result] = await updateComponents({
      cwd: tmp,
      names: ['chip'],
      quiet: true,
    });
    expect(result.kept).toEqual(['chip.scss']);
    expect(readLock(tmp).components.chip).toBeDefined();
  });

  it('refuses a component that is not in the app', async () => {
    tmp = await makeApp();
    await expect(
      updateComponents({ cwd: tmp, names: ['chip'], quiet: true }),
    ).rejects.toThrow(/not in your app.*add chip/);
  });
});

describe('planUpdate', () => {
  it('replaces only files that are still as copied', () => {
    expect(
      planUpdate(
        { 'a.ts': 'old', 'b.ts': 'mine', 'c.ts': 'mine', 'gone.ts': 'old' },
        { 'a.ts': 'old', 'b.ts': 'old', 'c.ts': 'old', 'gone.ts': 'old' },
        { 'a.ts': 'new', 'b.ts': 'new', 'c.ts': 'old', 'added.ts': 'new' },
      ),
    ).toEqual([
      { file: 'a.ts', action: 'write' },
      { file: 'added.ts', action: 'write' },
      { file: 'b.ts', action: 'conflict' },
      { file: 'gone.ts', action: 'delete' },
    ]);
  });
});

describe('unifiedDiff', () => {
  it('prints changed lines with context', () => {
    const diff = unifiedDiff('a\nb\nc\nd\n', 'a\nB\nc\nd\n', {
      before: 'x (yours)',
      after: 'x (new)',
    });
    expect(diff.split('\n')).toEqual([
      '--- x (yours)',
      '+++ x (new)',
      '@@ -1,4 +1,4 @@',
      ' a',
      '-b',
      '+B',
      ' c',
      ' d',
    ]);
    expect(unifiedDiff('same', 'same', { before: 'a', after: 'b' })).toBe('');
  });
});
