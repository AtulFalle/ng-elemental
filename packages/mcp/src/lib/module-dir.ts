import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Directory of the calling module.
 *
 * The CJS esbuild bundle (npx @ng-elemental/mcp) empties `import.meta`, so we
 * read `__dirname` there. The Vercel function compiles this file as ESM, where
 * `__dirname` is missing and `import.meta.url` is the real file URL.
 */
export function moduleDir(importMetaUrl: string): string {
  const cjsDir = readCjsDirname();
  if (cjsDir) {
    return cjsDir;
  }
  if (typeof importMetaUrl === 'string' && importMetaUrl.length > 0) {
    return dirname(fileURLToPath(importMetaUrl));
  }
  throw new Error('Cannot resolve module directory');
}

function readCjsDirname(): string | undefined {
  // `typeof` on an undeclared name is safe, so this is undefined in ESM.
  return typeof __dirname === 'string' && __dirname.length > 0
    ? __dirname
    : undefined;
}
