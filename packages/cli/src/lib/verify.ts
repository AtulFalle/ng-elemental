import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { getCatalogEntry } from './catalog';
import { CONFIG_FILENAME, readConfig } from './config';
import { wrapText } from './format';
import { cliVersion, hashDir, readLock } from './lock';
import {
  getComponentRegistryDir,
  getRegistryRoot,
  installedFolderNames,
} from './registry';
import { STYLES_SNIPPET_MARKER, findStylesPath } from './styles';

/**
 * - `error`: something is missing, so the app does not build or looks broken.
 *   `verify` exits with code 1.
 * - `notice`: worth knowing, not broken: files you changed, newer versions,
 *   components the lock file does not track. Exit code stays 0.
 */
export type ProblemSeverity = 'error' | 'notice';

export type ProblemKind =
  | 'no-config'
  | 'no-theme'
  | 'tokens-not-imported'
  | 'missing-component'
  | 'missing-file'
  | 'missing-dependency'
  | 'missing-npm-package'
  | 'missing-token'
  | 'changed-file'
  | 'untracked'
  | 'update-available';

export interface VerifyProblem {
  kind: ProblemKind;
  severity: ProblemSeverity;
  /** Component the problem belongs to, when there is one. */
  component?: string;
  /** Files, packages or tokens the problem is about. */
  items?: string[];
  message: string;
  /** The command that fixes it. */
  fix: string;
}

export interface VerifyReport {
  /** True when there is no `error`. */
  ok: boolean;
  componentsDir?: string;
  /** Components found in the app, from the lock file and the components folder. */
  components: string[];
  /** CLI version the report was made with. */
  version: string;
  problems: VerifyProblem[];
}

const CLI = 'npx @ng-elemental/cli';

/** Checks the app in `cwd` for missing files, dependencies and tokens, and for changed files. */
export function verifyProject(cwd: string): VerifyReport {
  const version = cliVersion();
  const problems: VerifyProblem[] = [];

  if (!existsSync(join(cwd, CONFIG_FILENAME))) {
    problems.push({
      kind: 'no-config',
      severity: 'error',
      message: `No ${CONFIG_FILENAME}, so the CLI does not know where your components are.`,
      fix: `${CLI} init`,
    });
    return { ok: false, components: [], version, problems };
  }

  const { componentsDir } = readConfig(cwd);
  const root = join(cwd, componentsDir);
  const lock = readLock(cwd);

  const onDisk = new Set<string>();
  for (const name of installedFolderNames(root)) {
    if (isKnown(name)) {
      onDisk.add(name);
    }
  }
  const components = [
    ...new Set([...Object.keys(lock.components).filter(isKnown), ...onDisk]),
  ].sort();

  const hasTheme = onDisk.has('theme');
  if (!hasTheme) {
    problems.push({
      kind: 'no-theme',
      severity: 'error',
      component: 'theme',
      message: `${componentsDir}/theme is missing. Components read their colours, spacing and fonts from it.`,
      fix: `${CLI} add theme`,
    });
  } else {
    const styles = findStylesPath(cwd).path;
    if (
      styles &&
      !readFileSync(join(cwd, styles), 'utf8').includes(STYLES_SNIPPET_MARKER)
    ) {
      problems.push({
        kind: 'tokens-not-imported',
        severity: 'error',
        component: 'theme',
        items: [styles],
        message: `${styles} does not load theme/tokens, so no --el-* token is defined.`,
        // init adds the theme lines to the stylesheet; keep the font the app already has.
        fix: `${CLI} init --styles ${styles} --font ${onDisk.has('font-inter') ? 'inter' : 'system'}`,
      });
    }
  }

  const packages = readPackageDependencies(cwd);
  const absentDependencies = new Set<string>();

  for (const name of components) {
    const dir = join(root, name);
    const shown = `${componentsDir}/${name}`;
    const entry = getCatalogEntry(name);

    if (!onDisk.has(name)) {
      problems.push({
        kind: 'missing-component',
        severity: 'error',
        component: name,
        message: `${shown} is in elemental-lock.json but the folder is gone.`,
        fix: `${CLI} add ${name}`,
      });
      continue;
    }

    const local = hashDir(dir);
    const recorded = lock.components[name];
    const next = existsSync(getComponentRegistryDir(name))
      ? hashDir(getComponentRegistryDir(name))
      : {};

    // Files of the copied version, or of this version when the copy is not tracked.
    const expected = Object.keys(recorded?.files ?? next);
    const missing = expected.filter((file) => !(file in local)).sort();
    const changed = recorded
      ? Object.keys(recorded.files)
          .filter(
            (file) => file in local && local[file] !== recorded.files[file],
          )
          .sort()
      : [];

    if (missing.length > 0) {
      problems.push({
        kind: 'missing-file',
        severity: 'error',
        component: name,
        items: missing,
        message: `${shown} is missing ${listItems(missing)}.${
          changed.length > 0
            ? ` The fix also replaces the ${changed.length === 1 ? 'file' : 'files'} you changed (${listItems(changed)}).`
            : ''
        }`,
        fix: `${CLI} add ${name} --force`,
      });
    }

    const absentDeps = entry.registryDependencies.filter(
      (dep) => !onDisk.has(dep),
    );
    if (absentDeps.length > 0) {
      absentDeps.forEach((dep) => absentDependencies.add(dep));
      problems.push({
        kind: 'missing-dependency',
        severity: 'error',
        component: name,
        items: [...absentDeps],
        message: `${name} imports ${listItems(absentDeps)}, which ${absentDeps.length === 1 ? 'is' : 'are'} not in ${componentsDir}.`,
        fix: `${CLI} add ${absentDeps.join(' ')}`,
      });
    }

    const absentPackages = entry.npmDependencies.filter(
      (pkg) => !packages.has(pkg),
    );
    if (absentPackages.length > 0) {
      problems.push({
        kind: 'missing-npm-package',
        severity: 'error',
        component: name,
        items: [...absentPackages],
        message: `${name} needs ${listItems(absentPackages)}, which ${absentPackages.length === 1 ? 'is' : 'are'} not in package.json.`,
        fix: `npm install ${absentPackages.join(' ')}`,
      });
    }

    if (changed.length > 0) {
      problems.push({
        kind: 'changed-file',
        severity: 'notice',
        component: name,
        items: changed,
        message: `You changed ${listItems(changed)} in ${shown}. Updates keep your version unless you pass --force.`,
        fix: `${CLI} update ${name} --dry-run`,
      });
    }

    if (!recorded) {
      const differs = [
        ...new Set([...Object.keys(local), ...Object.keys(next)]),
      ]
        .filter((file) => local[file] !== next[file])
        .sort();
      if (differs.length > 0) {
        problems.push({
          kind: 'untracked',
          severity: 'notice',
          component: name,
          items: differs,
          message: `${shown} is not in elemental-lock.json and differs from ${version}, so the CLI cannot tell your changes from older code.`,
          fix: `${CLI} update ${name}`,
        });
      }
    } else if (
      Object.keys(next).length > 0 &&
      [...new Set([...Object.keys(recorded.files), ...Object.keys(next)])].some(
        (file) => recorded.files[file] !== next[file],
      )
    ) {
      problems.push({
        kind: 'update-available',
        severity: 'notice',
        component: name,
        message: `${name} ${recorded.version} can be updated to ${version}.`,
        fix: `${CLI} update ${name}`,
      });
    }
  }

  if (hasTheme) {
    problems.push(...missingTokens(cwd, root, onDisk, absentDependencies));
  }

  return {
    ok: problems.every((problem) => problem.severity !== 'error'),
    componentsDir,
    components,
    version,
    problems,
  };
}

/**
 * Tokens that copied components read with `var(--el-…)` and no fallback, but that
 * nothing in the components folder or the global stylesheet defines. Usually the
 * theme is older than a component added later. Tokens the registry does not know
 * are left alone, since they may come from somewhere the CLI cannot see.
 */
function missingTokens(
  cwd: string,
  root: string,
  installed: ReadonlySet<string>,
  reported: ReadonlySet<string>,
): VerifyProblem[] {
  const app = scanTokens([root]);
  const styles = findStylesPath(cwd).path;
  if (styles) {
    for (const name of scanTokens([join(cwd, styles)]).defined.names) {
      app.defined.names.add(name);
    }
  }
  const missing = [...app.used.entries()]
    .filter(([token]) => !app.defined.has(token))
    .sort(([a], [b]) => a.localeCompare(b));
  if (missing.length === 0) {
    return [];
  }

  // Where the registry defines each token: the theme, or another component.
  const registryRoot = getRegistryRoot();
  const owners = new Map<string, string>();
  const ownerNames = existsSync(registryRoot)
    ? readdirSync(registryRoot).sort(
        (a, b) => Number(b === 'theme') - Number(a === 'theme'),
      )
    : [];
  for (const owner of ownerNames) {
    const { defined } = scanTokens([join(registryRoot, owner)]);
    for (const [token] of missing) {
      if (!owners.has(token) && defined.has(token)) {
        owners.set(token, owner);
      }
    }
  }

  const byOwner = new Map<string, string[]>();
  for (const [token] of missing) {
    const owner = owners.get(token);
    // A missing dependency is already reported, with its own fix.
    if (owner && !reported.has(owner)) {
      byOwner.set(owner, [...(byOwner.get(owner) ?? []), token]);
    }
  }

  return [...byOwner.entries()].map(([owner, tokens]) => {
    const readers = [
      ...new Set(tokens.flatMap((token) => [...(app.used.get(token) ?? [])])),
    ].sort();
    const fix =
      owner === 'theme' || installed.has(owner)
        ? `${CLI} update ${owner}`
        : `${CLI} add ${owner}`;
    return {
      kind: 'missing-token' as const,
      severity: 'error' as const,
      component: owner,
      items: tokens,
      message: `${listItems(readers)} ${readers.length === 1 ? 'reads' : 'read'} ${listItems(tokens)}, which ${
        owner === 'theme'
          ? 'your theme does not define yet'
          : `${owner} defines`
      }.`,
      fix,
    };
  });
}

interface TokenScan {
  /** Token name → components that read it without a fallback. */
  used: Map<string, Set<string>>;
  defined: {
    names: Set<string>;
    prefixes: string[];
    has(token: string): boolean;
  };
}

const STYLE_FILE = /\.(scss|css|ts|html)$/;

function scanTokens(paths: string[]): TokenScan {
  const used = new Map<string, Set<string>>();
  const names = new Set<string>();
  const prefixes: string[] = [];
  const defined = {
    names,
    prefixes,
    has: (token: string) =>
      names.has(token) || prefixes.some((prefix) => token.startsWith(prefix)),
  };

  const visit = (path: string, component: string): void => {
    if (!existsSync(path)) {
      return;
    }
    if (statSync(path).isDirectory()) {
      for (const entry of readdirSync(path)) {
        visit(join(path, entry), component || entry);
      }
      return;
    }
    if (!STYLE_FILE.test(path)) {
      return;
    }
    const text = stripComments(readFileSync(path, 'utf8'));
    for (const match of text.matchAll(/var\(\s*(--el-[\w-]+)\s*(,)?/g)) {
      // A name ending in `-` is built at runtime (`var(--el-color-${role})`).
      if (match[2] || match[1].endsWith('-')) {
        continue;
      }
      const readers = used.get(match[1]) ?? new Set<string>();
      readers.add(component);
      used.set(match[1], readers);
    }
    for (const match of text.matchAll(/(--el-[\w-]+)\s*:/g)) {
      names.add(match[1]);
    }
    // Set from TypeScript or a template: setProperty('--el-x'), [style.--el-x].
    for (const match of text.matchAll(/['"`.](--el-[\w-]+)/g)) {
      names.add(match[1]);
    }
    for (const match of text.matchAll(/`(--el-[\w-]*-)\$\{/g)) {
      prefixes.push(match[1]);
    }
  };

  for (const path of paths) {
    visit(path, '');
  }
  return { used, defined };
}

function stripComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

function readPackageDependencies(cwd: string): Set<string> {
  const path = join(cwd, 'package.json');
  if (!existsSync(path)) {
    return new Set();
  }
  try {
    const pkg = JSON.parse(readFileSync(path, 'utf8')) as Record<
      string,
      Record<string, string> | undefined
    >;
    return new Set([
      ...Object.keys(pkg['dependencies'] ?? {}),
      ...Object.keys(pkg['devDependencies'] ?? {}),
      ...Object.keys(pkg['peerDependencies'] ?? {}),
    ]);
  } catch {
    return new Set();
  }
}

/** Messages of the problems with this severity, by the command that fixes them. */
function groupByFix(
  problems: VerifyProblem[],
  severity: ProblemSeverity,
): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const problem of problems.filter((p) => p.severity === severity)) {
    groups.set(problem.fix, [
      ...(groups.get(problem.fix) ?? []),
      problem.message,
    ]);
  }
  return groups;
}

/** The report as terminal text, every line within 80 columns. */
export function formatVerifyReport(report: VerifyReport): string {
  const errors = groupByFix(report.problems, 'error');
  const notices = groupByFix(report.problems, 'notice');
  const lines: string[] = [];

  if (report.componentsDir !== undefined) {
    lines.push(
      wrapText(
        `Checked ${report.components.length} ${report.components.length === 1 ? 'component' : 'components'} in ${report.componentsDir} against ${report.version}.`,
      ),
    );
  }

  const section = (
    title: string,
    label: string,
    groups: Map<string, string[]>,
  ) => {
    if (groups.size === 0) {
      return;
    }
    lines.push('', title, '');
    for (const [fix, messages] of groups) {
      messages.forEach((message, i) =>
        lines.push(
          wrapText(message, {
            indent: i === 0 ? '  - ' : '    ',
            hangingIndent: '    ',
          }),
        ),
      );
      lines.push(wrapText(fix, { indent: label, hangingIndent: '         ' }));
    }
  };
  section(
    `${errors.size} ${errors.size === 1 ? 'problem' : 'problems'}:`,
    '    Fix: ',
    errors,
  );
  section(
    `${notices.size} ${notices.size === 1 ? 'note' : 'notes'}:`,
    '    Run: ',
    notices,
  );

  lines.push('');
  if (errors.size === 0) {
    lines.push(
      notices.size === 0
        ? 'No problems found.'
        : 'No problems found. The notes above do not fail the check.',
    );
  } else {
    lines.push(
      wrapText(
        `Run the Fix commands, then \`${CLI} verify\` again. Exit code 1.`,
      ),
    );
  }
  return lines.join('\n');
}

export function formatVerifyJson(report: VerifyReport): string {
  return JSON.stringify(report, null, 2);
}

function listItems(items: readonly string[]): string {
  if (items.length <= 1) {
    return items.join('');
  }
  if (items.length <= 3) {
    return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
  }
  return `${items.slice(0, 2).join(', ')} and ${items.length - 2} more`;
}

function isKnown(name: string): boolean {
  try {
    getCatalogEntry(name);
    return true;
  } catch {
    return false;
  }
}
