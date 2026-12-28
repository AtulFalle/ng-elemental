import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { getCatalogEntry } from './catalog';
import {
  AVAILABLE_COMPONENTS,
  CHARTS_PREFIX,
  COMPONENT_ALIASES,
  componentBasename,
  isRegistryFilenameAllowed,
} from './component-registry';
import { readConfig } from './config';
import { recordComponent } from './lock';
import { formatImport, formatSnippet, wrapText } from './format';
import { getComponentRegistryDir } from './registry';

export interface AddOptions {
  cwd: string;
  name: string;
  force?: boolean;
  quiet?: boolean;
}

export interface CopyRegistryOptions {
  force?: boolean;
  skipIfExists?: boolean;
}

export interface AddResult {
  name: string;
  destDir: string;
  importPath: string;
  classNames: string[];
  usage: string;
  files: string[];
  warnings: string[];
}

const THEME_WARNING =
  'Warning: theme is not installed. Widgets will look unstyled. Run `npx @ng-elemental/cli add theme` or re-run init.';

export function addCommand(options: AddOptions): AddResult {
  const { cwd, name, force, quiet } = options;
  const entry = getCatalogEntry(name);
  const config = readConfig(cwd);
  const destDir = `${config.componentsDir}/${name}`;
  const warnings: string[] = [];

  if (name !== 'theme' && !existsSync(join(cwd, config.componentsDir, 'theme'))) {
    const warning = THEME_WARNING;
    warnings.push(warning);
    if (!quiet) {
      console.warn(wrapText(warning));
    }
  }

  copyRegistryComponent(cwd, name, { force });

  const importPath = toAppImportPath(config.componentsDir, name);
  const files = listCopiedFiles(join(cwd, destDir));
  const classNames = [...entry.classNames];

  const result: AddResult = {
    name,
    destDir,
    importPath,
    classNames,
    usage: entry.usage,
    files,
    warnings,
  };
  if (!quiet) {
    printAddedDetailed(result);
  }
  return result;
}

function printAddedDetailed(result: AddResult): void {
  console.log(`Added ${result.name} to ${result.destDir}`);
  if (result.classNames.length === 0) {
    console.log('');
    console.log('Then use:');
    console.log('');
    console.log(`  ${result.usage.split('\n').join('\n  ')}`);
    return;
  }
  console.log('');
  console.log(wrapText(`Import it in a component${importBase(result.destDir)}:`));
  console.log('');
  console.log(formatImport(result.classNames, result.importPath));
  console.log('');
  console.log(wrapText(usageHeading(result)));
  console.log('');
  console.log(formatSnippet(result.usage));
}

/** Where the printed import path starts from, when the components live under src/app. */
function importBase(destDir: string): string {
  return /^src\/app(\/|$)/.test(destDir.replace(/\\/g, '/'))
    ? ' (the path is relative to src/app)'
    : '';
}

function usageHeading(result: AddResult): string {
  const kind = getCatalogEntry(result.name).kind;
  if (kind === 'component' || kind === 'directive' || kind === 'pipe' || kind === 'block') {
    return `Add ${listNames(result.classNames)} to the component's imports, then use it in the template:`;
  }
  return 'Then use it:';
}

function listNames(names: readonly string[]): string {
  if (names.length <= 1) {
    return names.join('');
  }
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export interface AddManyOptions {
  cwd: string;
  /** Components to add, in the order given. Duplicates are ignored. */
  names: string[];
  force?: boolean;
  dryRun?: boolean;
  quiet?: boolean;
}

export interface AddManyResult {
  /** One result per requested component, in the order given. */
  added: AddResult[];
  /** Registry dependencies that were missing and copied as well. */
  dependencies: string[];
  warnings: string[];
}

/**
 * Adds several components in one run. Every name is checked before anything
 * is written: an unknown name, or a requested component that already exists
 * without `force`, stops the run with nothing copied. Missing registry
 * dependencies (for example `icon` for `checkbox`) are copied first; ones that
 * already exist are left untouched, even with `force`.
 */
export function addComponents(options: AddManyOptions): AddManyResult {
  const { cwd, force, dryRun, quiet } = options;
  const given = options.names.map((name) => name.trim()).filter(Boolean);
  const names: string[] = [...new Set(given.map((name) => COMPONENT_ALIASES[name] ?? name))];
  if (names.length === 0) {
    throw new Error('Usage: ng-elemental add <component> [more components…] [--force] [--dry-run]');
  }
  if (!quiet) {
    for (const alias of new Set(given.filter((name) => name in COMPONENT_ALIASES))) {
      console.log(wrapText(aliasNote(alias), { hangingIndent: '  ' }));
    }
  }

  const unknown = names.filter((name) => !isKnownComponent(name));
  if (unknown.length > 0) {
    getCatalogEntry(unknown[0]);
  }

  const config = readConfig(cwd);
  if (!force) {
    const existing = names.filter((name) => existsSync(join(cwd, config.componentsDir, name)));
    if (existing.length > 0) {
      const paths = existing.map((name) => `${config.componentsDir}/${name}`).join(', ');
      throw new Error(
        `${paths} already ${existing.length === 1 ? 'exists' : 'exist'}. Use --force to overwrite. Nothing was added.`,
      );
    }
  }

  const requested = new Set(names);
  const dependencies = collectDependencies(names).filter(
    (name) => !requested.has(name) && !existsSync(join(cwd, config.componentsDir, name)),
  );

  const warnings: string[] = [];
  const themeInstalled =
    requested.has('theme') || existsSync(join(cwd, config.componentsDir, 'theme'));
  if (!themeInstalled) {
    const warning = THEME_WARNING;
    warnings.push(warning);
    if (!quiet) {
      console.warn(wrapText(warning));
    }
  }

  // Theme first, so later components never warn about it.
  const ordered = [...names].sort((a, b) => Number(b === 'theme') - Number(a === 'theme'));
  const byName = new Map<string, AddResult>();

  if (dryRun) {
    const npmPackages = new Set<string>();
    const plannedPaths: string[] = [];

    for (const name of [...dependencies, ...ordered]) {
      const entry = getCatalogEntry(name);
      for (const pkg of entry.npmDependencies) {
        npmPackages.add(pkg);
      }
      const srcDir = getComponentRegistryDir(name);
      if (!existsSync(srcDir)) {
        throw new Error(
          `Registry is missing component "${name}". Rebuild or reinstall @ng-elemental/cli.`,
        );
      }
      const destDir = `${config.componentsDir}/${name}`;
      const files = listCopiedFiles(srcDir);
      for (const file of files) {
        plannedPaths.push(`${destDir}/${file}`);
      }
      if (requested.has(name)) {
        byName.set(name, {
          name,
          destDir,
          importPath: toAppImportPath(config.componentsDir, name),
          classNames: [...entry.classNames],
          usage: entry.usage,
          files,
          warnings: [],
        });
      }
    }

    if (!quiet) {
      console.log('Dry run — no files written.');
      console.log(`Files (${plannedPaths.length}):`);
      for (const filePath of plannedPaths) {
        console.log(`  ${filePath}`);
      }
      if (dependencies.length > 0) {
        console.log(
          wrapText(`Component dependencies: ${dependencies.join(', ')}`, { hangingIndent: '  ' }),
        );
      }
      if (npmPackages.size > 0) {
        console.log(
          wrapText(`npm dependencies: ${[...npmPackages].join(', ')}`, { hangingIndent: '  ' }),
        );
      }
    }

    return {
      added: names.map((name) => byName.get(name) as AddResult),
      dependencies,
      warnings,
    };
  }

  for (const name of dependencies) {
    copyRegistryComponent(cwd, name, { skipIfExists: true });
    if (!quiet) {
      console.log(
        wrapText(
          `Added ${name} to ${config.componentsDir}/${name} (needed by ${dependents(name, names).join(', ')})`,
          { hangingIndent: '  ' },
        ),
      );
    }
  }

  for (const name of ordered) {
    const result = addCommand({ cwd, name, force, quiet: true });
    byName.set(name, { ...result, warnings: [] });
    if (!quiet) {
      printAdded(result, names.length === 1);
    }
  }

  return {
    added: names.map((name) => byName.get(name) as AddResult),
    dependencies,
    warnings,
  };
}

/** The line `add` prints for an old name, such as `chart`. */
export function aliasNote(alias: string): string {
  const target = COMPONENT_ALIASES[alias];
  const installs = [...collectDependencies([target]).filter((name) => name !== 'theme'), target];
  const others = AVAILABLE_COMPONENTS.filter(
    (name) =>
      name.startsWith(CHARTS_PREFIX) && target.startsWith(CHARTS_PREFIX) && !installs.includes(name),
  );
  const rest = others.length > 0 ? ` The others are ${listNames(others)}.` : '';
  return `${alias} is now ${target}. Installing ${listNames(installs)}.${rest}`;
}

function isKnownComponent(name: string): boolean {
  try {
    getCatalogEntry(name);
    return true;
  } catch {
    return false;
  }
}

/** Registry dependencies of `names`, transitively, dependencies before dependents. */
function collectDependencies(names: string[]): string[] {
  const ordered: string[] = [];
  const visit = (name: string, seen: Set<string>): void => {
    for (const dep of getCatalogEntry(name).registryDependencies) {
      if (seen.has(dep) || ordered.includes(dep)) {
        continue;
      }
      visit(dep, new Set([...seen, dep]));
      ordered.push(dep);
    }
  };
  for (const name of names) {
    visit(name, new Set([name]));
  }
  return ordered;
}

function dependents(dep: string, names: string[]): string[] {
  const found = names.filter((name) => collectDependencies([name]).includes(dep));
  return found.length > 0 ? found : names;
}

function printAdded(result: AddResult, detailed: boolean): void {
  if (detailed) {
    printAddedDetailed(result);
    return;
  }
  console.log('');
  console.log(`Added ${result.name} to ${result.destDir}`);
  console.log(formatImport(result.classNames, result.importPath));
  console.log(formatSnippet(result.usage));
}

export function copyRegistryComponent(
  cwd: string,
  name: string,
  options: CopyRegistryOptions = {},
): boolean {
  const config = readConfig(cwd);
  const destDir = join(cwd, config.componentsDir, name);
  if (existsSync(destDir)) {
    if (options.skipIfExists) {
      return false;
    }
    if (!options.force) {
      throw new Error(
        `${config.componentsDir}/${name} already exists. Use --force to overwrite.`,
      );
    }
  }

  const srcDir = getComponentRegistryDir(name);
  if (!existsSync(srcDir)) {
    throw new Error(
      `Registry is missing component "${name}". Rebuild or reinstall @ng-elemental/cli.`,
    );
  }

  copyComponentFiles(srcDir, destDir);
  recordComponent(cwd, name, destDir);
  return true;
}

export function copyComponentFiles(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    if (!entry.isFile() || !isRegistryFilenameAllowed(entry.name)) {
      continue;
    }
    copyFileSync(join(srcDir, entry.name), join(destDir, entry.name));
  }
}

export function toAppImportPath(componentsDir: string, componentName: string): string {
  const normalized = componentsDir.replace(/\\/g, '/').replace(/^src\/app\/?/, '');
  // A block's folder is block/<name>; its main file is <name>.ts.
  const file = componentBasename(componentName);
  const relative = normalized
    ? `${normalized}/${componentName}/${file}`
    : `${componentName}/${file}`;
  return `./${relative}`;
}

function listCopiedFiles(destDir: string): string[] {
  if (!existsSync(destDir)) {
    return [];
  }
  return readdirSync(destDir)
    .filter((filename) => isRegistryFilenameAllowed(filename))
    .sort();
}
