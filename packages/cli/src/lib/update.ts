import {
  existsSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { getCatalogEntry } from './catalog';
import { readConfig } from './config';
import { unifiedDiff } from './diff';
import { cliVersion, hashDir, readLock, writeLock } from './lock';
import { promptYesNo } from './prompt';
import { getComponentRegistryDir, installedFolderNames } from './registry';

export type UpdateState = 'up-to-date' | 'update' | 'untracked';

export interface UpdateStatus {
  name: string;
  /** Version recorded when the component was copied; undefined when not tracked. */
  installedVersion?: string;
  /** Version this CLI would copy. */
  latestVersion: string;
  state: UpdateState;
  /** Files that differ from what was copied (or, when not tracked, from the new version). */
  changedByYou: string[];
}

export type FileAction = 'write' | 'delete' | 'conflict' | 'keep-deleted';

export interface FilePlan {
  file: string;
  action: FileAction;
}

export interface UpdateResult {
  name: string;
  /** Files written with the new version. */
  updated: string[];
  /** Files removed because the new version no longer has them. */
  removed: string[];
  /** Files changed on both sides where your version was kept. */
  kept: string[];
  /** True when nothing needed to change. */
  upToDate: boolean;
}

export interface UpdateOptions {
  cwd: string;
  names: string[];
  /** Replace files you changed without asking. */
  force?: boolean;
  /** Show what would change, with diffs, and write nothing. */
  dryRun?: boolean;
  /** Ask before replacing a file you changed. Without it, your version is kept. */
  interactive?: boolean;
  quiet?: boolean;
  /** Prompt used for changed files; tests pass their own. */
  ask?: (question: string) => Promise<boolean>;
}

/** Components copied into the app, with whether a newer version is available. */
export function checkUpdates(cwd: string): UpdateStatus[] {
  const config = readConfig(cwd);
  const lock = readLock(cwd);
  const root = join(cwd, config.componentsDir);
  const installed = new Set<string>(Object.keys(lock.components));
  for (const name of installedFolderNames(root)) {
    if (isKnown(name)) {
      installed.add(name);
    }
  }

  const latestVersion = cliVersion();
  const statuses: UpdateStatus[] = [];
  for (const name of [...installed].sort()) {
    const destDir = join(root, name);
    const srcDir = getComponentRegistryDir(name);
    if (!existsSync(destDir) || !existsSync(srcDir)) {
      continue;
    }
    const local = hashDir(destDir);
    const next = hashDir(srcDir);
    const recorded = lock.components[name];
    if (!recorded) {
      const changedByYou = differingFiles(local, next);
      statuses.push({
        name,
        latestVersion,
        state: changedByYou.length === 0 ? 'up-to-date' : 'untracked',
        changedByYou,
      });
      continue;
    }
    statuses.push({
      name,
      installedVersion: recorded.version,
      latestVersion,
      state:
        differingFiles(recorded.files, next).length === 0
          ? 'up-to-date'
          : 'update',
      changedByYou: differingFiles(recorded.files, local).filter(
        (file) => file in recorded.files,
      ),
    });
  }
  return statuses;
}

/**
 * What `update` does with each file. A file is only replaced without asking
 * when it is still the version that was copied.
 */
export function planUpdate(
  local: Record<string, string>,
  recorded: Record<string, string> | undefined,
  next: Record<string, string>,
): FilePlan[] {
  const files = [
    ...new Set([...Object.keys(next), ...Object.keys(recorded ?? {})]),
  ].sort();
  const plan: FilePlan[] = [];
  for (const file of files) {
    const n = next[file];
    const r = recorded?.[file];
    const l = local[file];
    if (n === undefined) {
      if (l !== undefined && l === r) {
        plan.push({ file, action: 'delete' });
      }
      continue;
    }
    if (l === n) {
      continue;
    }
    if (r !== undefined && n === r) {
      // Only you changed it: your version stays.
      continue;
    }
    if (l === undefined) {
      plan.push({ file, action: r === undefined ? 'write' : 'keep-deleted' });
      continue;
    }
    plan.push({ file, action: recorded && l === r ? 'write' : 'conflict' });
  }
  return plan;
}

export async function updateComponents(
  options: UpdateOptions,
): Promise<UpdateResult[]> {
  const { cwd, force, dryRun, interactive, quiet } = options;
  const names = [
    ...new Set(options.names.map((name) => name.trim()).filter(Boolean)),
  ];
  const config = readConfig(cwd);
  const log = (line = '') => {
    if (!quiet) {
      console.log(line);
    }
  };
  const ask =
    options.ask ??
    ((question: string) => promptYesNo(question, false, Boolean(interactive)));

  const legacy = names.filter((name) => name in LEGACY_FOLDERS);
  for (const name of legacy) {
    const note = legacyFolderNote(cwd, name);
    log(
      note ??
        `${name} is now ${LEGACY_FOLDERS[name].map(({ entry }) => entry).join(', ')}. Run \`npx @ng-elemental/cli add ${name}\` to copy it.`,
    );
  }
  names.splice(0, names.length, ...names.filter((name) => !(name in LEGACY_FOLDERS)));

  for (const name of names) {
    getCatalogEntry(name);
    if (!existsSync(join(cwd, config.componentsDir, name))) {
      throw new Error(
        `${config.componentsDir}/${name} is not in your app. Run \`npx @ng-elemental/cli add ${name}\` to copy it. Nothing was updated.`,
      );
    }
  }

  const lock = readLock(cwd);
  const version = cliVersion();
  const results: UpdateResult[] = [];

  for (const name of names) {
    const destDir = join(cwd, config.componentsDir, name);
    const srcDir = getComponentRegistryDir(name);
    if (!existsSync(srcDir)) {
      throw new Error(
        `Registry is missing component "${name}". Rebuild or reinstall @ng-elemental/cli.`,
      );
    }
    const recorded = lock.components[name];
    const local = hashDir(destDir);
    const next = hashDir(srcDir);
    const plan = planUpdate(local, recorded?.files, next);
    const result: UpdateResult = {
      name,
      updated: [],
      removed: [],
      kept: [],
      upToDate: plan.length === 0,
    };
    const shownDir = `${config.componentsDir}/${name}`;

    if (plan.length === 0) {
      log(`${name} is up to date (${version}).`);
      if (!dryRun) {
        lock.components[name] = { version, files: next };
      }
      results.push(result);
      continue;
    }

    const from = recorded ? recorded.version : 'not tracked';
    log(`${name}: ${from} → ${version}`);

    for (const step of plan) {
      const path = `${shownDir}/${step.file}`;
      const current = readText(join(destDir, step.file));
      const incoming = readText(join(srcDir, step.file));

      if (step.action === 'write') {
        log(`  update  ${step.file}`);
        if (dryRun) {
          log(
            indent(
              unifiedDiff(current, incoming, {
                before: path,
                after: `${path} (${version})`,
              }),
            ),
          );
        } else {
          writeFileSync(join(destDir, step.file), incoming);
        }
        result.updated.push(step.file);
        continue;
      }

      if (step.action === 'delete') {
        log(`  remove  ${step.file} (no longer part of ${name})`);
        if (!dryRun) {
          rmSync(join(destDir, step.file));
        }
        result.removed.push(step.file);
        continue;
      }

      // Changed by you and by the new version, or deleted by you.
      const label = !recorded
        ? 'not tracked, may hold your changes'
        : step.action === 'keep-deleted'
          ? 'you deleted it'
          : 'you changed it';
      log(`  differs ${step.file} (${label})`);
      log(
        indent(
          unifiedDiff(current, incoming, {
            before: `${path} (yours)`,
            after: `${path} (${version})`,
          }),
        ),
      );
      let replace = Boolean(force);
      if (!force && !dryRun && interactive) {
        replace = await ask(
          `  Replace your ${step.file} with the new version?`,
        );
      }
      if (replace) {
        if (!dryRun) {
          writeFileSync(join(destDir, step.file), incoming);
        }
        result.updated.push(step.file);
      } else {
        result.kept.push(step.file);
      }
    }

    if (!dryRun) {
      // The new version becomes the base, so a file you kept is not offered again
      // until a later version changes it.
      lock.components[name] = { version, files: next };
    }
    log(summary(result, shownDir, Boolean(dryRun)));
    results.push(result);
  }

  if (!dryRun) {
    writeLock(cwd, lock);
  }
  return results;
}

/**
 * Folders an older CLI copied that are split up now. `chart` held every chart in one
 * folder; the charts module keeps the shared files in charts/core and one folder per chart.
 */
export const LEGACY_FOLDERS: Readonly<
  Record<string, readonly { entry: string; files: readonly string[] }[]>
> = {
  chart: [
    {
      entry: 'charts/core',
      files: ['scale.ts', 'chart-legend.*', 'chart-tooltip.*', 'chart-table.*'],
    },
    { entry: 'charts/chart', files: ['chart.*'] },
    { entry: 'charts/sparkline', files: ['sparkline.*'] },
    { entry: 'charts/donut', files: ['donut-chart.*'] },
    { entry: 'charts/gauge', files: ['gauge.*'] },
  ],
};

/**
 * How to move an old folder, such as `ui/chart`, to the new layout, or undefined when
 * the app has no such folder. Nothing is moved for you: your imports point at the old
 * paths, and the files may hold your changes.
 */
export function legacyFolderNote(cwd: string, name: string): string | undefined {
  const parts = LEGACY_FOLDERS[name];
  const { componentsDir } = readConfig(cwd);
  if (!parts || !existsSync(join(cwd, componentsDir, name))) {
    return undefined;
  }
  const width = Math.max(...parts.map(({ entry }) => entry.length)) + 2;
  return [
    `${componentsDir}/${name} is from an older version. Its files are now in ${parts.length} folders:`,
    '',
    ...parts.map(
      ({ entry, files }) =>
        `  ${`${componentsDir}/${entry}`.padEnd(width + componentsDir.length + 1)}${files.join(', ')}`,
    ),
    '',
    'To move to the new layout, copy the charts you use, point your imports at the',
    'new folders, then delete the old one:',
    '',
    `  npx @ng-elemental/cli add ${parts
      .filter(({ entry }) => !entry.endsWith('/core'))
      .map(({ entry }) => entry)
      .join(' ')}`,
    '',
    `${componentsDir}/${name} was left as it is.`,
  ].join('\n');
}

export function formatUpdateList(
  statuses: UpdateStatus[],
  componentsDir: string,
): string {
  if (statuses.length === 0) {
    return `No components in ${componentsDir} yet. Copy one with \`npx @ng-elemental/cli add <name>\`.`;
  }
  const width = Math.max(...statuses.map((status) => status.name.length)) + 2;
  const lines = [`Components in ${componentsDir}:`, ''];
  for (const status of statuses) {
    const version =
      status.state === 'untracked'
        ? 'not tracked'
        : status.state === 'update'
          ? `${status.installedVersion} → ${status.latestVersion}`
          : (status.installedVersion ?? status.latestVersion);
    let note = '';
    if (status.state === 'update') {
      note =
        status.changedByYou.length > 0
          ? `update, you changed ${listFiles(status.changedByYou)}`
          : 'update ready';
    } else if (status.state === 'untracked') {
      note = `differs from ${status.latestVersion}`;
    } else {
      note =
        status.changedByYou.length > 0
          ? `up to date, you changed ${listFiles(status.changedByYou)}`
          : 'up to date';
    }
    lines.push(`  ${status.name.padEnd(width)}${version.padEnd(18)}${note}`);
  }
  const pending = statuses.filter((status) => status.state !== 'up-to-date');
  lines.push('');
  if (pending.length === 0) {
    lines.push('Everything is up to date.');
  } else {
    lines.push(
      `${pending.length} can be updated. See the changes and apply them with:`,
    );
    lines.push('');
    lines.push(`  npx @ng-elemental/cli update ${pending[0].name}`);
    if (pending.length > 1) {
      lines.push('  npx @ng-elemental/cli update --all');
    }
  }
  return lines.join('\n');
}

export function formatUpdateJson(statuses: UpdateStatus[]): string {
  return JSON.stringify(statuses, null, 2);
}

function summary(result: UpdateResult, dir: string, dryRun: boolean): string {
  const parts: string[] = [];
  if (result.updated.length) parts.push(`${result.updated.length} updated`);
  if (result.removed.length) parts.push(`${result.removed.length} removed`);
  if (result.kept.length)
    parts.push(
      `${result.kept.length} kept as you had ${result.kept.length === 1 ? 'it' : 'them'}`,
    );
  const lines = [
    `${dryRun ? 'Dry run, nothing written: ' : ''}${dir}: ${parts.join(', ')}.`,
  ];
  if (result.kept.length && !dryRun) {
    lines.push(
      `Kept your ${listFiles(result.kept)}. To take the new version instead:\n\n  npx @ng-elemental/cli update ${result.name} --force`,
    );
  }
  return lines.join('\n');
}

function differingFiles(
  a: Record<string, string>,
  b: Record<string, string>,
): string[] {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .filter((file) => a[file] !== b[file])
    .sort();
}

function listFiles(files: string[]): string {
  return files.length <= 2
    ? files.join(' and ')
    : `${files[0]} and ${files.length - 1} more`;
}

function readText(path: string): string {
  return existsSync(path) ? readFileSync(path, 'utf8') : '';
}

function indent(text: string): string {
  return text
    .split('\n')
    .map((line) => `    ${line}`)
    .join('\n');
}

function isKnown(name: string): boolean {
  try {
    getCatalogEntry(name);
    return true;
  } catch {
    return false;
  }
}
