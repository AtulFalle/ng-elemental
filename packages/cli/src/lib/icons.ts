import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { addComponents, toAppImportPath } from './add';
import { readConfig } from './config';
import { getComponentRegistryDir, getRegistryRoot } from './registry';
import { formatImport, wrapText } from './format';

/** One icon of the set in the registry's `icons.ts`. */
export interface IconInfo {
  name: string;
  /** Name of its const, such as `elIconCalendar`. */
  constName: string;
  aliases: string[];
  /** Words to search for it, from the docs. */
  keywords: string[];
}

interface IconSource {
  icons: IconInfo[];
  /** Every top-level const of the file and its code, in file order. */
  blocks: Map<string, string>;
}

const BLOCK = /^(?:export )?const (\w+)\b[^=]*= [\s\S]*?;$/gm;
const ICON = /name: '([a-z-]+)',(?:\s*aliases: \[([^\]]*)\])?/;
const KEYWORDS = /^\s*'?([a-z-]+)'?: \[([^\]]*)\]/gm;

function words(list: string | undefined): string[] {
  return [...(list ?? '').matchAll(/'([^']+)'/g)].map((match) => match[1]);
}

function parseIcons(source: string, keywordSource: string): IconSource {
  const keywords = new Map<string, string[]>();
  for (const match of keywordSource.matchAll(KEYWORDS)) {
    keywords.set(match[1], words(match[2]));
  }
  const blocks = new Map<string, string>();
  const icons: IconInfo[] = [];
  for (const match of source.matchAll(BLOCK)) {
    const [code, constName] = match;
    blocks.set(constName, code);
    const icon =
      code.startsWith('export const elIcon') &&
      !code.includes('readonly ElIconData[]')
        ? ICON.exec(code)
        : null;
    if (icon) {
      icons.push({
        name: icon[1],
        constName,
        aliases: words(icon[2]),
        keywords: keywords.get(icon[1]) ?? [],
      });
    }
  }
  return { icons, blocks };
}

function iconDataDir(): string {
  return join(getRegistryRoot(), '..', 'icon-data');
}

let cached: IconSource | undefined;

function registryIcons(): IconSource {
  if (!cached) {
    const source = readFileSync(
      join(getComponentRegistryDir('icon'), 'icons.ts'),
      'utf8',
    );
    const keywordFile = join(iconDataDir(), 'icon-keywords.ts');
    cached = parseIcons(
      source,
      existsSync(keywordFile) ? readFileSync(keywordFile, 'utf8') : '',
    );
  }
  return cached;
}

/** Every icon of the set, in the order of `icons.ts`. */
export function listIcons(): IconInfo[] {
  return registryIcons().icons;
}

/**
 * Icons whose name, other names or search words start with every word of the
 * query, so "bin" finds trash and "file code" finds file-code.
 */
export function searchIcons(query: string): IconInfo[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return listIcons();
  }
  return listIcons().filter((icon) => {
    const parts = [icon.name, ...icon.aliases, ...icon.keywords].flatMap(
      (word) => [word.toLowerCase(), ...word.toLowerCase().split(/[\s-]/)],
    );
    return terms.every((term) => parts.some((part) => part.startsWith(term)));
  });
}

/** The icon with this name or other name. */
export function findIcon(name: string): IconInfo | undefined {
  const key = name.trim().toLowerCase();
  return listIcons().find(
    (icon) => icon.name === key || icon.aliases.includes(key),
  );
}

export interface AddIconsOptions {
  cwd: string;
  /** Icon names, with or without the `icon/` prefix. */
  names: string[];
  dryRun?: boolean;
  quiet?: boolean;
}

export interface AddIconsResult {
  /** Icons written into the app's `icons.ts`. */
  added: IconInfo[];
  /** Icons the app's `icons.ts` already had. */
  present: IconInfo[];
  /** Whether the `icon` component was copied first. */
  componentAdded: boolean;
  file: string;
  importPath: string;
}

const LIST_MARKER = '\n/** The icons that the components use';

export function resolveIcons(names: string[]): IconInfo[] {
  const requested = [
    ...new Set(names.map((name) => name.replace(/^icon\//, '').trim())),
  ].filter(Boolean);
  if (requested.length === 0) {
    throw new Error(
      'Usage: ng-elemental add icon/<name> [icon/<more>…], e.g. add icon/calendar',
    );
  }
  return requested.map((name) => {
    const icon = findIcon(name);
    if (!icon) {
      const close = searchIcons(name)
        .slice(0, 5)
        .map((match) => match.name);
      throw new Error(
        `Unknown icon "${name}".${close.length ? ` Did you mean ${close.join(', ')}?` : ''} ` +
          'Browse them at https://ng-elemental.co.in/docs/icons. Nothing was added.',
      );
    }
    return icon;
  });
}

/**
 * `add icon/<name>`: makes one icon available in the app. Copies `icon` when it is
 * missing. When the app's `icons.ts` is an older copy without the icon, adds the
 * icon to it and to `elIcons`, and leaves the rest of the file as it is.
 */
export function addIcons(options: AddIconsOptions): AddIconsResult {
  const { cwd, dryRun, quiet } = options;
  const icons = resolveIcons(options.names);
  const config = readConfig(cwd);
  const dir = `${config.componentsDir}/icon`;
  const file = `${dir}/icons.ts`;
  const importPath = toAppImportPath(config.componentsDir, 'icon').replace(
    /icon$/,
    'icons',
  );
  const unique = [...new Map(icons.map((icon) => [icon.name, icon])).values()];

  let componentAdded = false;
  if (!existsSync(join(cwd, dir))) {
    if (!dryRun) {
      addComponents({ cwd, names: ['icon'], quiet: true });
    }
    componentAdded = true;
  }

  const added: IconInfo[] = [];
  const present: IconInfo[] = [];
  const path = join(cwd, file);
  if (componentAdded) {
    present.push(...unique);
  } else {
    let source = existsSync(path) ? readFileSync(path, 'utf8') : '';
    const { blocks } = registryIcons();
    const shared = [...blocks.keys()].filter((name) =>
      /^[A-Z][A-Z_]*$/.test(name),
    );
    for (const icon of unique) {
      if (new RegExp(`export const ${icon.constName}\\b`).test(source)) {
        present.push(icon);
        continue;
      }
      const code = blocks.get(icon.constName) as string;
      const needed = shared.filter(
        (name) =>
          new RegExp(`\\b${name}\\b`).test(code) &&
          !new RegExp(`const ${name}\\b`).test(source),
      );
      const insert = [...needed.map((name) => blocks.get(name)), code].join(
        '\n\n',
      );
      const at = source.indexOf(LIST_MARKER);
      source =
        at === -1
          ? `${source.trimEnd()}\n\n${insert}\n`
          : `${source.slice(0, at)}\n${insert}\n${source.slice(at)}`;
      source = source.replace(
        /(export const elIcons: readonly ElIconData\[\] = \[[\s\S]*?)\n\];/,
        `$1\n  ${icon.constName},\n];`,
      );
      added.push(icon);
    }
    if (added.length > 0 && !dryRun) {
      if (!source.includes("from './icon-data'")) {
        source = `import type { ElIconData, ElIconShape } from './icon-data';\n\n${source}`;
      }
      writeFileSync(path, source);
    }
  }

  if (!quiet) {
    printIcons({ added, present, componentAdded, file, importPath }, dryRun);
  }
  return { added, present, componentAdded, file, importPath };
}

function printIcons(result: AddIconsResult, dryRun?: boolean): void {
  const names = (list: IconInfo[]) => list.map((icon) => icon.name).join(', ');
  if (dryRun) {
    console.log('Dry run — no files written.');
  }
  if (result.componentAdded) {
    console.log(
      wrapText(
        `${dryRun ? 'Would copy' : 'Copied'} icon, which has every icon of the set, to ${result.file.replace(/\/icons\.ts$/, '')}`,
      ),
    );
  }
  if (result.added.length > 0) {
    console.log(
      wrapText(`${dryRun ? 'Would add' : 'Added'} ${names(result.added)} to ${result.file}`, {
        hangingIndent: '  ',
      }),
    );
  }
  if (!result.componentAdded && result.present.length > 0) {
    console.log(
      wrapText(`${result.file} already has ${names(result.present)}`, { hangingIndent: '  ' }),
    );
  }
  const all = [...result.added, ...result.present];
  console.log('');
  console.log(
    wrapText(
      `Import it in a component${/^src\/app(\/|$)/.test(result.file) ? ' (the path is relative to src/app)' : ''}:`,
    ),
  );
  console.log('');
  console.log(formatImport(all.map((icon) => icon.constName), result.importPath));
  console.log('');
  console.log('Pass it to el-icon:');
  console.log('');
  console.log(`  <el-icon [icon]="${all[0].constName}" />`);
}
