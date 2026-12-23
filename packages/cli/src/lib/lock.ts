import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isRegistryFilenameAllowed } from './component-registry';
import { cliPackageDir } from './registry';

/** Records which version of each copied component the app has, and the hash of each file. */
export const LOCK_FILENAME = 'elemental-lock.json';

export interface LockedComponent {
  /** CLI version that copied the files. */
  version: string;
  /** SHA-256 of each file as it was copied, by file name. */
  files: Record<string, string>;
}

export interface ElementalLock {
  lockfileVersion: 1;
  components: Record<string, LockedComponent>;
}

export function hashContent(content: string | Buffer): string {
  return createHash('sha256').update(content).digest('hex');
}

/** Hashes of the component files in `dir`, by file name. Story files are ignored. */
export function hashDir(dir: string): Record<string, string> {
  const files: Record<string, string> = {};
  if (!existsSync(dir)) {
    return files;
  }
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !isRegistryFilenameAllowed(entry.name)) {
      continue;
    }
    files[entry.name] = hashContent(readFileSync(join(dir, entry.name)));
  }
  return sortKeys(files);
}

export function readLock(cwd: string): ElementalLock {
  const path = join(cwd, LOCK_FILENAME);
  if (!existsSync(path)) {
    return { lockfileVersion: 1, components: {} };
  }
  const parsed = JSON.parse(
    readFileSync(path, 'utf8'),
  ) as Partial<ElementalLock>;
  return {
    lockfileVersion: 1,
    components:
      parsed.components && typeof parsed.components === 'object'
        ? parsed.components
        : {},
  };
}

export function writeLock(cwd: string, lock: ElementalLock): void {
  const sorted: ElementalLock = {
    lockfileVersion: 1,
    components: sortKeys(lock.components),
  };
  writeFileSync(
    join(cwd, LOCK_FILENAME),
    `${JSON.stringify(sorted, null, 2)}\n`,
    'utf8',
  );
}

/** Stores the current version and file hashes of `name`, copied to `destDir`. */
export function recordComponent(
  cwd: string,
  name: string,
  destDir: string,
): void {
  const lock = readLock(cwd);
  lock.components[name] = { version: cliVersion(), files: hashDir(destDir) };
  writeLock(cwd, lock);
}

let cachedVersion: string | undefined;

/** Version of the running CLI, from its package.json. */
export function cliVersion(): string {
  if (cachedVersion) {
    return cachedVersion;
  }
  for (const dir of [cliPackageDir(), join(cliPackageDir(), '../..')]) {
    const path = join(dir, 'package.json');
    if (!existsSync(path)) {
      continue;
    }
    try {
      const pkg = JSON.parse(readFileSync(path, 'utf8')) as {
        name?: string;
        version?: string;
      };
      if (pkg.name === '@ng-elemental/cli' && pkg.version) {
        cachedVersion = pkg.version;
        return cachedVersion;
      }
    } catch {
      // Try the next location.
    }
  }
  cachedVersion = '0.0.0';
  return cachedVersion;
}

function sortKeys<T>(record: Record<string, T>): Record<string, T> {
  return Object.fromEntries(
    Object.entries(record).sort(([a], [b]) => a.localeCompare(b)),
  );
}
