import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

export const STYLES_SNIPPET_MARKER = 'theme/tokens';

export interface StylesSearch {
  /** The stylesheet to patch, when one was found. */
  path?: string;
  /** What was checked, in order, for the message shown when nothing is found. */
  looked: string[];
}

export function detectStylesPath(cwd: string): string | undefined {
  return findStylesPath(cwd).path;
}

/** Looks for the global stylesheet and records each place it checked. */
export function findStylesPath(cwd: string): StylesSearch {
  const looked: string[] = [];
  for (const candidate of ['src/styles.scss', 'src/styles.css']) {
    if (existsSync(join(cwd, candidate))) {
      return { path: candidate, looked };
    }
    looked.push(`${candidate}: not found`);
  }

  for (const file of ['angular.json', 'project.json']) {
    const full = join(cwd, file);
    if (!existsSync(full)) {
      looked.push(`${file}: not found`);
      continue;
    }

    let styles: unknown[] | undefined;
    try {
      styles = findStylesArray(JSON.parse(readFileSync(full, 'utf8')) as unknown);
    } catch {
      looked.push(`${file}: could not be read as JSON`);
      continue;
    }
    const first = styles?.find((entry) => typeof entry === 'string');
    if (typeof first !== 'string') {
      looked.push(`${file}: no "styles" entry`);
    } else if (existsSync(join(cwd, first))) {
      return { path: first, looked };
    } else {
      looked.push(`${file}: "styles" lists ${first}, which does not exist`);
    }
  }

  return { looked };
}

function findStylesArray(value: unknown): unknown[] | undefined {
  if (!value || typeof value !== 'object') {
    return undefined;
  }

  const record = value as Record<string, unknown>;
  if (Array.isArray(record['styles'])) {
    return record['styles'];
  }

  for (const nested of Object.values(record)) {
    const found = findStylesArray(nested);
    if (found) {
      return found;
    }
  }

  return undefined;
}

export function toTokensUsePath(stylesFileAbs: string, componentsDirAbs: string): string {
  const to = join(componentsDirAbs, 'theme', 'tokens');
  let rel = relative(dirname(stylesFileAbs), to).replace(/\\/g, '/');
  if (!rel.startsWith('.')) {
    rel = `./${rel}`;
  }
  return rel;
}

export function buildStylesSnippet(usePath: string): string {
  const typographyPath = usePath.replace(/tokens$/, 'typography');
  return `
@use '${usePath}';
@use '${typographyPath}';

// Load Inter (a <link> tag or @fontsource/inter) for --el-font-sans.
// Text classes: .el-text-h1 … .el-text-muted, .el-text-blockquote and
// .el-text-inline-code
`;
}

export function patchStylesFile(
  cwd: string,
  stylesRelativePath: string,
  componentsDir: string,
): boolean {
  const stylesAbs = join(cwd, stylesRelativePath);
  if (!existsSync(stylesAbs)) {
    return false;
  }

  const existing = readFileSync(stylesAbs, 'utf8');
  if (existing.includes(STYLES_SNIPPET_MARKER)) {
    return false;
  }

  const usePath = toTokensUsePath(stylesAbs, join(cwd, componentsDir));
  writeFileSync(stylesAbs, `${existing.trimEnd()}\n${buildStylesSnippet(usePath)}`, 'utf8');
  return true;
}
