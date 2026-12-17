import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function cliPackageVersion(): string {
  const here = moduleDir(import.meta.url);
  const candidates = [
    join(here, 'package.json'),
    join(here, '../package.json'),
    join(here, '../../package.json'),
    join(process.cwd(), 'packages/cli/package.json'),
  ];

  for (const candidate of candidates) {
    if (!existsSync(candidate)) {
      continue;
    }
    try {
      const pkg = JSON.parse(readFileSync(candidate, 'utf8')) as {
        name?: unknown;
        version?: unknown;
      };
      if (pkg.name === '@ng-elemental/cli' && typeof pkg.version === 'string' && pkg.version.length > 0) {
        return pkg.version;
      }
    } catch {
      // try the next candidate
    }
  }

  throw new Error(`Could not resolve @ng-elemental/cli version (looked next to ${here})`);
}

function moduleDir(importMetaUrl: string): string {
  // The CJS bundle has `__dirname`. Vitest runs this file as ESM, where
  // `typeof` reports the name as undefined instead of throwing.
  if (typeof __dirname === 'string' && __dirname.length > 0) {
    return __dirname;
  }
  return dirname(fileURLToPath(importMetaUrl));
}
