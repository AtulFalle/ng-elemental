import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addComponents, aliasNote } from './add';
import { getCatalogEntry, listCatalog } from './catalog';
import { initCommand } from './init';
import { readLock } from './lock';
import { checkUpdates, legacyFolderNote, updateComponents } from './update';
import { verifyProject } from './verify';

async function makeAngularApp(): Promise<string> {
  const tmp = await mkdtemp(join(tmpdir(), 'el-add-charts-'));
  await writeFile(
    join(tmp, 'package.json'),
    `${JSON.stringify({ dependencies: { '@angular/core': '22.0.0' } })}\n`,
  );
  return tmp;
}

describe('charts module', () => {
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

  const output = () => log.mock.calls.map((call) => call.join(' ')).join('\n');

  it('lists the charts in their own category, each needing charts/core', () => {
    const names = listCatalog({ category: 'charts' }).map(
      (entry) => entry.name,
    );
    expect(names).toEqual([
      'charts/core',
      'charts/chart',
      'charts/sparkline',
      'charts/donut',
      'charts/gauge',
      'charts/radial-bar',
      'charts/scatter',
      'charts/radar',
      'charts/heatmap',
    ]);
    for (const name of names.filter((name) => name !== 'charts/core')) {
      expect(getCatalogEntry(name).registryDependencies, name).toContain(
        'charts/core',
      );
    }
  });

  it('copies charts/sparkline with charts/core and no other chart', () => {
    const result = addComponents({ cwd: tmp, names: ['charts/sparkline'] });
    expect(result.dependencies).toEqual(['charts/core']);
    expect(readdirSync(join(tmp, 'src/app/ui/charts')).sort()).toEqual([
      'core',
      'sparkline',
    ]);
    expect(result.added[0].importPath).toBe('./ui/charts/sparkline/sparkline');

    const source = readFileSync(
      join(tmp, 'src/app/ui/charts/sparkline/sparkline.ts'),
      'utf8',
    );
    expect(source).toContain("from '../core/scale'");
    expect(existsSync(join(tmp, 'src/app/ui/charts/core/scale.ts'))).toBe(true);
    expect(readLock(tmp).components['charts/sparkline']).toBeDefined();
    expect(readLock(tmp).components['charts/core']).toBeDefined();
  });

  it('imports charts/donut from donut-chart.ts', () => {
    const result = addComponents({ cwd: tmp, names: ['charts/donut'] });
    expect(result.added[0].importPath).toBe('./ui/charts/donut/donut-chart');
  });

  it('adds charts/chart for the old name chart and says so', () => {
    const result = addComponents({ cwd: tmp, names: ['chart'] });
    expect(result.added.map((item) => item.name)).toEqual(['charts/chart']);
    expect(result.dependencies).toEqual(['charts/core', 'motion', 'icon', 'breadcrumb']);
    expect(output()).toContain(
      'chart is now charts/chart. Installing charts/core, motion, icon, breadcrumb and',
    );
    expect(aliasNote('chart')).toBe(
      'chart is now charts/chart. Installing charts/core, motion, icon, breadcrumb and charts/chart. The others are charts/sparkline, charts/donut, charts/gauge, charts/radial-bar, charts/scatter, charts/radar and charts/heatmap.',
    );
    expect(existsSync(join(tmp, 'src/app/ui/chart'))).toBe(false);
  });

  it('finds copied charts for update and verify', () => {
    addComponents({ cwd: tmp, names: ['charts/gauge'], quiet: true });
    const names = checkUpdates(tmp).map((status) => status.name);
    expect(names).toEqual(
      expect.arrayContaining(['charts/core', 'charts/gauge']),
    );
    const report = verifyProject(tmp);
    expect(report.components).toEqual(
      expect.arrayContaining(['charts/core', 'charts/gauge']),
    );
    expect(
      report.problems.filter((problem) =>
        problem.component?.startsWith('charts/'),
      ),
    ).toEqual([]);
  });

  it('explains how to move an old ui/chart folder and leaves it alone', async () => {
    const old = join(tmp, 'src/app/ui/chart');
    mkdirSync(old, { recursive: true });
    writeFileSync(join(old, 'chart.ts'), '// mine\n');

    const note = legacyFolderNote(tmp, 'chart');
    expect(note).toContain('src/app/ui/chart is from an older version');
    expect(note).toContain('src/app/ui/charts/core');
    expect(note).toContain('donut-chart.*');
    expect(note).toContain(
      'npx @ng-elemental/cli add charts/chart charts/sparkline charts/donut charts/gauge',
    );

    const results = await updateComponents({ cwd: tmp, names: ['chart'] });
    expect(results).toEqual([]);
    expect(output()).toContain('src/app/ui/chart is from an older version');
    expect(readFileSync(join(old, 'chart.ts'), 'utf8')).toBe('// mine\n');
  });

  it('has no note when there is no old folder', () => {
    expect(legacyFolderNote(tmp, 'chart')).toBeUndefined();
  });
});
