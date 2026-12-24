import { existsSync, readFileSync, rmSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addComponents, toAppImportPath } from './add';
import { listCatalog } from './catalog';
import { parseListArgv } from './cli';
import { initCommand } from './init';
import { readLock } from './lock';
import { checkUpdates } from './update';
import { verifyProject } from './verify';

async function makeAngularApp(): Promise<string> {
  const tmp = await mkdtemp(join(tmpdir(), 'el-add-block-'));
  await writeFile(
    join(tmp, 'package.json'),
    `${JSON.stringify({ dependencies: { '@angular/core': '22.0.0' } })}\n`,
  );
  return tmp;
}

describe('blocks', () => {
  let tmp: string;
  let log: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    tmp = await makeAngularApp();
    await initCommand({ cwd: tmp, yes: true, quiet: true });
    log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(async () => {
    log.mockRestore();
    await rm(tmp, { recursive: true, force: true });
  });

  it('copies block/not-found to ui/block/not-found with the components it imports', () => {
    const result = addComponents({ cwd: tmp, names: ['block/not-found'] });

    const dir = join(tmp, 'src/app/ui/block/not-found');
    expect(existsSync(join(dir, 'not-found.ts'))).toBe(true);
    expect(existsSync(join(dir, 'not-found.html'))).toBe(true);
    expect(existsSync(join(dir, 'not-found.scss'))).toBe(true);
    expect(existsSync(join(dir, 'not-found.stories.ts'))).toBe(false);
    expect(result.dependencies).toEqual(expect.arrayContaining(['button', 'icon']));
    expect(existsSync(join(tmp, 'src/app/ui/button/button.ts'))).toBe(true);

    // The relative imports resolve to the copied components.
    const source = readFileSync(join(dir, 'not-found.ts'), 'utf8');
    expect(source).toContain("from '../../button/button'");
    expect(source).toContain("from '../../icon/icon'");

    expect(result.added[0].importPath).toBe('./ui/block/not-found/not-found');
    expect(readLock(tmp).components['block/not-found']).toBeDefined();
  });

  it('prints the import from the block file', () => {
    addComponents({ cwd: tmp, names: ['block/not-found'] });
    const output = log.mock.calls.map((call) => call.join(' ')).join('\n');
    expect(output).toContain("import { ElNotFoundBlock } from './ui/block/not-found/not-found';");
  });

  it('builds the import path from the last part of the name', () => {
    expect(toAppImportPath('src/app/ui', 'block/not-found')).toBe('./ui/block/not-found/not-found');
    expect(toAppImportPath('src/app/ui', 'button')).toBe('./ui/button/button');
  });

  it('is listed by update and checked by verify once copied', () => {
    addComponents({ cwd: tmp, names: ['block/not-found'] });
    expect(checkUpdates(tmp).find((status) => status.name === 'block/not-found')?.state).toBe(
      'up-to-date',
    );
    const report = verifyProject(tmp);
    expect(report.components).toContain('block/not-found');
    expect(report.problems.filter((p) => p.component === 'block/not-found')).toEqual([]);
  });

  it('is found on disk without a lock entry', () => {
    addComponents({ cwd: tmp, names: ['block/not-found'] });
    rmSync(join(tmp, 'elemental-lock.json'));
    expect(checkUpdates(tmp).map((status) => status.name)).toContain('block/not-found');
  });

  it('is listed with --kind block', () => {
    expect(parseListArgv(['--kind', 'block']).kind).toBe('block');
    expect(listCatalog({ kind: 'block' }).map((entry) => entry.name)).toContain('block/not-found');
  });
});
