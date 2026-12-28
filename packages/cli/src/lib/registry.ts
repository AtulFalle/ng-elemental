import { existsSync, readdirSync } from 'node:fs';
import { MODULE_PREFIXES } from './component-registry';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function getRegistryRoot(): string {
  const here = registryDir();
  const bundled = join(here, 'registry');
  if (existsSync(bundled)) {
    return bundled;
  }

  const fromBuiltCli = join(here, '../../../../dist/packages/cli/registry');
  if (existsSync(fromBuiltCli)) {
    return fromBuiltCli;
  }

  return bundled;
}

export function getComponentRegistryDir(name: string): string {
  return join(getRegistryRoot(), name);
}

/**
 * Folders under the components directory that may hold a copied component:
 * `button`, `theme`, `block/<name>` for blocks and `charts/<name>` for charts.
 */
export function installedFolderNames(root: string): string[] {
  if (!existsSync(root)) {
    return [];
  }
  const names: string[] = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }
    names.push(entry.name);
    const prefix = MODULE_PREFIXES.find((item) => item === `${entry.name}/`);
    if (prefix) {
      for (const child of readdirSync(join(root, entry.name), { withFileTypes: true })) {
        if (child.isDirectory()) {
          names.push(`${prefix}${child.name}`);
        }
      }
    }
  }
  return names;
}

/** Folder of the CLI bundle (next to its package.json once built). */
export function cliPackageDir(): string {
  return registryDir();
}

function registryDir(): string {
  // The CJS bundle has `__dirname`. Vercel compiles this file as ESM, where
  // `typeof` reports the name as undefined instead of throwing.
  if (typeof __dirname === 'string' && __dirname.length > 0) {
    return __dirname;
  }
  return dirname(fileURLToPath(import.meta.url));
}
