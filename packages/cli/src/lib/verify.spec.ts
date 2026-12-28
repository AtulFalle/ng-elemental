import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { addComponents } from './add';
import { parseVerifyArgv } from './cli';
import { OUTPUT_WIDTH } from './format';
import { initCommand } from './init';
import { hashContent, readLock, writeLock } from './lock';
import { formatVerifyJson, formatVerifyReport, verifyProject } from './verify';

async function makeApp(
  options: { theme?: boolean; packages?: Record<string, string> } = {},
): Promise<string> {
  const tmp = await mkdtemp(join(tmpdir(), 'el-verify-'));
  await writeFile(
    join(tmp, 'package.json'),
    `${JSON.stringify({
      dependencies: { '@angular/core': '22.0.0', ...options.packages },
    })}\n`,
  );
  mkdirSync(join(tmp, 'src'));
  await writeFile(join(tmp, 'src/styles.scss'), 'body { margin: 0; }\n');
  await initCommand({
    cwd: tmp,
    yes: true,
    skipTheme: options.theme === false,
    font: 'system',
    quiet: true,
  });
  return tmp;
}

const uiPath = (tmp: string, ...parts: string[]) =>
  join(tmp, 'src/app/ui', ...parts);

const kinds = (tmp: string) =>
  verifyProject(tmp).problems.map((problem) => problem.kind);

describe('verifyProject', () => {
  let tmp: string;
  afterEach(async () => {
    if (tmp) await rm(tmp, { recursive: true, force: true });
  });

  it('asks for init when there is no elemental.json', async () => {
    tmp = await mkdtemp(join(tmpdir(), 'el-verify-'));
    const report = verifyProject(tmp);
    expect(report.ok).toBe(false);
    expect(report.problems).toEqual([
      expect.objectContaining({
        kind: 'no-config',
        fix: 'npx @ng-elemental/cli init',
      }),
    ]);
  });

  it('passes for a fresh app with components', async () => {
    tmp = await makeApp({ packages: { '@angular/forms': '22.0.0' } });
    addComponents({ cwd: tmp, names: ['checkbox', 'kanban'], quiet: true });
    const report = verifyProject(tmp);
    expect(report.problems).toEqual([]);
    expect(report.ok).toBe(true);
    expect(report.components).toEqual(
      expect.arrayContaining(['checkbox', 'icon', 'kanban', 'theme']),
    );
  });

  it('passes with every component in the registry copied', async () => {
    tmp = await makeApp({ packages: { '@angular/forms': '22.0.0' } });
    const { listCatalog } = await import('./catalog');
    addComponents({
      cwd: tmp,
      names: listCatalog()
        .map((entry) => entry.name)
        .filter((n) => n !== 'theme'),
      quiet: true,
    });
    expect(verifyProject(tmp).problems).toEqual([]);
  });

  it('reports a missing theme once, not every token', async () => {
    tmp = await makeApp({ theme: false });
    // label pulls in nothing else; button would bring the theme along with motion.
    addComponents({ cwd: tmp, names: ['label'], quiet: true });
    const report = verifyProject(tmp);
    expect(report.ok).toBe(false);
    expect(report.problems.map((p) => [p.kind, p.fix])).toEqual([
      ['no-theme', 'npx @ng-elemental/cli add theme'],
    ]);
  });

  it('reports a stylesheet that does not load the tokens', async () => {
    tmp = await makeApp();
    await writeFile(join(tmp, 'src/styles.scss'), 'body { margin: 0; }\n');
    const report = verifyProject(tmp);
    expect(report.problems).toEqual([
      expect.objectContaining({
        kind: 'tokens-not-imported',
        items: ['src/styles.scss'],
        fix: 'npx @ng-elemental/cli init --styles src/styles.scss --font system',
      }),
    ]);
  });

  it('reports a missing file and says the fix also replaces changed files', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['chip'], quiet: true });
    rmSync(uiPath(tmp, 'chip', 'chip.html'));
    writeFileSync(uiPath(tmp, 'chip', 'chip.scss'), '.el-chip { gap: 0; }\n');

    const problems = verifyProject(tmp).problems;
    const missing = problems.find((p) => p.kind === 'missing-file');
    expect(missing?.items).toEqual(['chip.html']);
    expect(missing?.fix).toBe('npx @ng-elemental/cli add chip --force');
    expect(missing?.message).toContain(
      'also replaces the file you changed (chip.scss)',
    );

    const changed = problems.find((p) => p.kind === 'changed-file');
    expect(changed).toMatchObject({
      severity: 'notice',
      items: ['chip.scss'],
      fix: 'npx @ng-elemental/cli update chip --dry-run',
    });
  });

  it('reports a component folder that was deleted', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['badge'], quiet: true });
    rmSync(uiPath(tmp, 'badge'), { recursive: true });
    expect(verifyProject(tmp).problems).toEqual([
      expect.objectContaining({
        kind: 'missing-component',
        component: 'badge',
        fix: 'npx @ng-elemental/cli add badge',
      }),
    ]);
  });

  it('reports a missing component dependency, and not its tokens again', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['checkbox'], quiet: true });
    rmSync(uiPath(tmp, 'icon'), { recursive: true });
    const lock = readLock(tmp);
    delete lock.components['icon'];
    writeLock(tmp, lock);

    expect(verifyProject(tmp).problems).toEqual([
      expect.objectContaining({
        kind: 'missing-dependency',
        component: 'checkbox',
        items: ['icon'],
        fix: 'npx @ng-elemental/cli add icon',
      }),
    ]);
  });

  it('reports an npm package that is not in package.json', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['datepicker'], quiet: true });
    const problem = verifyProject(tmp).problems.find(
      (p) => p.kind === 'missing-npm-package',
    );
    expect(problem).toMatchObject({
      component: 'datepicker',
      items: ['@angular/forms'],
      fix: 'npm install @angular/forms',
    });
  });

  it('reports a token that an older theme does not define', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['button'], quiet: true });
    const tokens = uiPath(tmp, 'theme', 'tokens.scss');
    writeFileSync(
      tokens,
      readFileSync(tokens, 'utf8').replace(
        /--el-color-disabled-container-subtle\s*:[^;]*;/g,
        '',
      ),
    );
    const problem = verifyProject(tmp).problems.find(
      (p) => p.kind === 'missing-token',
    );
    expect(problem).toMatchObject({
      severity: 'error',
      component: 'theme',
      fix: 'npx @ng-elemental/cli update theme',
    });
    expect(problem?.items).toContain('--el-color-disabled-container-subtle');
    expect(problem?.message).toContain('button');
  });

  it('accepts a token the global stylesheet defines', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['button'], quiet: true });
    const tokens = uiPath(tmp, 'theme', 'tokens.scss');
    writeFileSync(
      tokens,
      readFileSync(tokens, 'utf8').replace(
        /--el-color-disabled-container-subtle\s*:[^;]*;/g,
        '',
      ),
    );
    const styles = join(tmp, 'src/styles.scss');
    writeFileSync(
      styles,
      `${readFileSync(styles, 'utf8')}\n:root { --el-color-disabled-container-subtle: #eee; }\n`,
    );
    expect(kinds(tmp)).not.toContain('missing-token');
  });

  it('notes a newer version and an untracked copy without failing', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['chip', 'badge'], quiet: true });
    const lock = readLock(tmp);
    lock.components['chip'].version = '1.0.0';
    lock.components['chip'].files['chip.scss'] = hashContent('old\n');
    writeFileSync(uiPath(tmp, 'chip', 'chip.scss'), 'old\n');
    delete lock.components['badge'];
    writeLock(tmp, lock);
    writeFileSync(uiPath(tmp, 'badge', 'badge.scss'), 'mine\n');

    const report = verifyProject(tmp);
    expect(report.ok).toBe(true);
    expect(report.problems.map((p) => [p.kind, p.fix])).toEqual([
      ['untracked', 'npx @ng-elemental/cli update badge'],
      ['update-available', 'npx @ng-elemental/cli update chip'],
    ]);
  });
});

describe('verify output', () => {
  let tmp: string;
  afterEach(async () => {
    if (tmp) await rm(tmp, { recursive: true, force: true });
  });

  it('prints each problem with its fix, within 80 columns', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['datepicker', 'input'], quiet: true });
    rmSync(uiPath(tmp, 'datepicker', 'date-range-picker.html'));
    writeFileSync(uiPath(tmp, 'input', 'input.scss'), '.el-input {}\n');

    const text = formatVerifyReport(verifyProject(tmp));
    const lines = text.split('\n');
    expect(lines.filter((line) => line.length > OUTPUT_WIDTH)).toEqual([]);
    expect(text).toContain('2 problems:');
    expect(text).toContain('1 note:');
    expect(text).toContain(
      '    Fix: npx @ng-elemental/cli add datepicker --force',
    );
    expect(text).toContain('    Fix: npm install @angular/forms');
    expect(text).toContain('Exit code 1.');
  });

  it('prints a fix shared by several problems once', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['dialog', 'input'], quiet: true });
    rmSync(uiPath(tmp, 'icon'), { recursive: true });

    const report = verifyProject(tmp);
    const fix = 'npx @ng-elemental/cli add icon';
    expect(report.problems.length).toBeGreaterThan(2);
    expect(report.problems.every((p) => p.fix === fix)).toBe(true);

    const text = formatVerifyReport(report);
    expect(text).toContain('1 problem:');
    expect(text.split(fix)).toHaveLength(2);
    expect(text).toContain('button imports icon');
    expect(text).toContain('dialog imports icon');
    expect(text).toContain('src/app/ui/icon is in elemental-lock.json');
  });

  it('says so when nothing is wrong', async () => {
    tmp = await makeApp();
    addComponents({ cwd: tmp, names: ['button'], quiet: true });
    expect(formatVerifyReport(verifyProject(tmp))).toMatch(
      /No problems found\.$/,
    );
  });

  it('prints JSON with ok, version and problems', async () => {
    tmp = await makeApp({ theme: false });
    const json = JSON.parse(formatVerifyJson(verifyProject(tmp))) as {
      ok: boolean;
      version: string;
      problems: { kind: string; fix: string }[];
    };
    expect(json.ok).toBe(false);
    expect(json.version).toMatch(/^\d+\.\d+\.\d+/);
    expect(json.problems[0]).toMatchObject({
      kind: 'no-theme',
      fix: 'npx @ng-elemental/cli add theme',
    });
  });

  it('parses --json and rejects other flags', () => {
    expect(parseVerifyArgv([])).toEqual({ json: false });
    expect(parseVerifyArgv(['--json'])).toEqual({ json: true });
    expect(() => parseVerifyArgv(['--force'])).toThrow();
  });
});
