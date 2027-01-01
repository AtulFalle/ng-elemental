import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { addComponents } from './add';
import { addIcons, resolveIcons } from './icons';
import {
  formatCatalogJson,
  formatCatalogList,
  listCatalog,
  type ComponentCategory,
  type ComponentKind,
} from './catalog';
import { CONFIG_FILENAME, readConfig } from './config';
import { initCommand } from './init';
import { isInteractive } from './prompt';
import {
  checkUpdates,
  formatUpdateJson,
  formatUpdateList,
  LEGACY_FOLDERS,
  legacyFolderNote,
  updateComponents,
} from './update';
import { formatVerifyJson, formatVerifyReport, verifyProject } from './verify';

export async function run(argv: string[]): Promise<void> {
  const [command, ...rest] = argv;

  if (!command || command === '-h' || command === '--help') {
    printUsage();
    if (!command) {
      throw new Error('Missing command. Use --help to see available commands.');
    }
    return;
  }

  if (command === 'init') {
    const flags = parseInitArgv(rest);
    await initCommand({
      cwd: process.cwd(),
      ...flags,
    });
    return;
  }

  if (command === 'add') {
    const flags = parseAddArgv(rest);
    const icons = flags.names.filter((name) => name.startsWith('icon/'));
    const components = flags.names.filter((name) => !name.startsWith('icon/'));
    if (components.length > 0) {
      // Check mixed requests before writing any component files.
      if (icons.length > 0) {
        resolveIcons(icons);
      }
      addComponents({
        cwd: process.cwd(),
        names: components,
        force: flags.force,
        dryRun: flags.dryRun,
      });
    }
    if (icons.length > 0) {
      addIcons({ cwd: process.cwd(), names: icons, dryRun: flags.dryRun });
    }
    return;
  }

  if (command === 'list') {
    const flags = parseListArgv(rest);
    const entries = listCatalog({ kind: flags.kind, category: flags.category });
    const cwd = process.cwd();
    const installed = existsSync(join(cwd, CONFIG_FILENAME))
      ? new Set(checkUpdates(cwd).map(({ name }) => name))
      : undefined;
    const selected = flags.installed
      ? entries.filter(({ name }) => installed?.has(name))
      : entries;
    console.log(
      flags.json
        ? formatCatalogJson(selected, installed)
        : formatCatalogList(selected, installed),
    );
    return;
  }

  if (command === 'update') {
    const flags = parseUpdateArgv(rest);
    const cwd = process.cwd();
    let names = flags.names;
    if (flags.all) {
      names = checkUpdates(cwd)
        .filter((status) => status.state !== 'up-to-date')
        .map((status) => status.name);
      if (names.length === 0) {
        console.log('Everything is up to date.');
        return;
      }
    }
    if (names.length === 0) {
      const statuses = checkUpdates(cwd);
      console.log(
        flags.json
          ? formatUpdateJson(statuses)
          : formatUpdateList(statuses, readConfig(cwd).componentsDir),
      );
      if (!flags.json) {
        for (const legacy of Object.keys(LEGACY_FOLDERS)) {
          const note = legacyFolderNote(cwd, legacy);
          if (note) {
            console.log(`\n${note}`);
          }
        }
      }
      return;
    }
    await updateComponents({
      cwd,
      names,
      force: flags.force,
      dryRun: flags.dryRun,
      interactive: isInteractive(),
    });
    return;
  }

  if (command === 'verify') {
    const flags = parseVerifyArgv(rest);
    const report = verifyProject(process.cwd());
    console.log(flags.json ? formatVerifyJson(report) : formatVerifyReport(report));
    if (!report.ok) {
      process.exitCode = 1;
    }
    return;
  }

  throw new Error(`Unknown command "${command}". Use --help to see available commands.`);
}

export function parseInitArgv(args: string[]): {
  yes: boolean;
  path?: string;
  skipTheme: boolean;
  styles?: string;
  font?: 'inter' | 'system' | 'custom';
  fontFamily?: string;
} {
  const { values } = parseArgs({
    args,
    options: {
      yes: { type: 'boolean', default: false },
      path: { type: 'string' },
      'skip-theme': { type: 'boolean', default: false },
      styles: { type: 'string' },
      font: { type: 'string' },
      'font-family': { type: 'string' },
    },
    strict: true,
    allowPositionals: false,
  });

  const font = values.font;
  if (font !== undefined && font !== 'inter' && font !== 'system' && font !== 'custom') {
    throw new Error(`Unknown --font "${font}". Use inter, system or custom.`);
  }

  return {
    yes: Boolean(values.yes),
    path: values.path,
    skipTheme: Boolean(values['skip-theme']),
    styles: values.styles,
    font,
    fontFamily: values['font-family'],
  };
}

export function parseAddArgv(args: string[]): {
  names: string[];
  force: boolean;
  dryRun?: boolean;
} {
  const { values, positionals } = parseArgs({
    args,
    options: {
      force: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
    },
    strict: true,
    allowPositionals: true,
  });

  // Accept "add button,input" as well as "add button input".
  const names = positionals.flatMap((arg) => arg.split(',')).map((name) => name.trim()).filter(Boolean);
  if (names.length === 0) {
    throw new Error('Usage: ng-elemental add <component> [more components…] [--force] [--dry-run]');
  }
  return {
    names,
    force: Boolean(values.force),
    ...(values['dry-run'] ? { dryRun: true } : {}),
  };
}

export function parseUpdateArgv(args: string[]): {
  names: string[];
  all: boolean;
  force: boolean;
  dryRun: boolean;
  json: boolean;
} {
  const { values, positionals } = parseArgs({
    args,
    options: {
      all: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
    },
    strict: true,
    allowPositionals: true,
  });
  const names = positionals.flatMap((arg) => arg.split(',')).map((name) => name.trim()).filter(Boolean);
  if (values.all && names.length > 0) {
    throw new Error('Pass component names or --all, not both.');
  }
  if (values.json && (values.all || names.length > 0)) {
    throw new Error('--json only works without component names or --all.');
  }
  return {
    names,
    all: Boolean(values.all),
    force: Boolean(values.force),
    dryRun: Boolean(values['dry-run']),
    json: Boolean(values.json),
  };
}

export function parseVerifyArgv(args: string[]): { json: boolean } {
  const { values } = parseArgs({
    args,
    options: { json: { type: 'boolean', default: false } },
    strict: true,
    allowPositionals: false,
  });
  return { json: Boolean(values.json) };
}

const CATALOG_KINDS = ['component', 'directive', 'pipe', 'service', 'theme', 'block'] as const;

const CATALOG_CATEGORIES = ['components', 'layout', 'charts', 'motion', 'theming', 'blocks'] as const;

export function parseListArgv(args: string[]): {
  kind?: ComponentKind;
  category?: ComponentCategory;
  json: boolean;
  installed: boolean;
} {
  const { values } = parseArgs({
    args,
    options: {
      kind: { type: 'string' },
      category: { type: 'string' },
      installed: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
    },
    strict: true,
    allowPositionals: false,
  });

  const { kind, category } = values;
  if (kind !== undefined && !CATALOG_KINDS.includes(kind as ComponentKind)) {
    throw new Error(`Unknown kind "${kind}". Use one of: ${CATALOG_KINDS.join(', ')}`);
  }
  if (category !== undefined && !CATALOG_CATEGORIES.includes(category as ComponentCategory)) {
    throw new Error(
      `Unknown category "${category}". Use one of: ${CATALOG_CATEGORIES.join(', ')}`,
    );
  }
  return {
    kind: kind as ComponentKind | undefined,
    category: category as ComponentCategory | undefined,
    json: Boolean(values.json),
    installed: Boolean(values.installed),
  };
}

function printUsage(): void {
  console.log(USAGE);
}

/** Help text. Every line fits 80 columns (checked in cli-output.spec.ts). */
export const USAGE = `ng-elemental: copy Angular components into your app

Usage:
  npx @ng-elemental/cli init [--yes] [--path <dir>] [--styles <file>]
                             [--skip-theme] [--font inter|system|custom]
                             [--font-family <name>]
  npx @ng-elemental/cli add <name> [more names…] [--force] [--dry-run]
  npx @ng-elemental/cli update [name…] [--all] [--force] [--dry-run]
  npx @ng-elemental/cli update --json
  npx @ng-elemental/cli list [--kind <kind>] [--category <name>]
  npx @ng-elemental/cli list [--installed] [--json]
  npx @ng-elemental/cli verify [--json]

Commands:
  init     Create elemental.json, ask where components go, copy the theme
           tokens and add them to your global stylesheet. Pick the font:
           Inter (self-hosted, the default), your own, or the system font.
  add      Copy components into your project, for example
           \`add button input select\`. Missing dependencies, such as icon,
           are copied too. Prints the import line and an example for each.
  update   List copied components that have a newer version. \`update <name>\`
           applies it: files you did not change are replaced, files you
           changed show a diff and stay yours unless you answer yes or pass
           --force.
  list     List every component, directive, pipe and service you can add.
  verify   Check copied components for missing files, dependencies, npm
           packages and theme tokens, and list files you changed. Each
           problem comes with the command that fixes it. Exits with code 1
           when something is missing, so it can run in CI.

Options:
  --yes          init: accept the defaults without asking
  --path         init: components folder (default src/app/ui)
  --styles       init: global stylesheet to add the theme to
  --skip-theme   init: do not copy the theme
  --font         init: inter, system or custom
  --font-family  init: your font's family name (with --font custom)
  --force        add: overwrite components that already exist
                 update: replace files you changed without asking
  --dry-run      add: list the files without writing them
                 update: print every diff and write nothing
  --all          update: apply every newer version
  --installed    list: show only components copied into this project
  --kind         list: component, directive, pipe, service or theme
  --category     list: components, layout, charts, motion, theming or
                 blocks
  --json         list, update, verify: print JSON

Examples:
  npx @ng-elemental/cli add theme
  npx @ng-elemental/cli add font-inter
  npx @ng-elemental/cli add icon/calendar
  npx @ng-elemental/cli add datepicker --dry-run
  npx @ng-elemental/cli update --all --dry-run
  npx @ng-elemental/cli verify --json
`;
