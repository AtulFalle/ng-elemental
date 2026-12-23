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

export type FontChoice =
  | { kind: 'inter' }
  | { kind: 'system' }
  | { kind: 'custom'; family: string };

export const SYSTEM_FONT_STACK =
  "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

/** Removes characters that would break out of a CSS string or declaration. */
export function sanitizeFontFamily(family: string): string {
  return family.replace(/['"`;{}\\<>]/g, '').replace(/\s+/g, ' ').trim();
}

export function toFontUsePath(tokensUsePath: string): string {
  return tokensUsePath.replace(/theme\/tokens$/, 'font-inter/inter');
}

/** Only the font part of the snippet, for a stylesheet that already uses the tokens. */
export function buildFontSnippet(tokensUsePath: string, font: FontChoice): string {
  return font.kind === 'inter'
    ? `@use '${toFontUsePath(tokensUsePath)}';`
    : fontSnippet(font).trim();
}

/** True when the stylesheet already loads Inter or sets --el-font-sans. */
export function stylesHaveFont(contents: string, font: FontChoice): boolean {
  return font.kind === 'inter'
    ? contents.includes('font-inter/inter')
    : contents.includes('--el-font-sans');
}

function fontSnippet(font: FontChoice | undefined): string {
  if (!font || font.kind === 'inter') {
    return '';
  }
  if (font.kind === 'system') {
    return `
// Font: the system UI font. Every component reads --el-font-sans.
:root {
  --el-font-sans: ${SYSTEM_FONT_STACK};
}
`;
  }
  const family = sanitizeFontFamily(font.family);
  return `
// Font: ${family}. Load it yourself (a local @font-face, an npm font
// package or a hosted stylesheet); every component reads --el-font-sans.
:root {
  --el-font-sans: '${family}', ui-sans-serif, system-ui, sans-serif;
}
`;
}

export function buildStylesSnippet(usePath: string, font?: FontChoice): string {
  const typographyPath = usePath.replace(/tokens$/, 'typography');
  const fontUse = font?.kind === 'inter' ? `@use '${toFontUsePath(usePath)}';\n` : '';
  const fontNote = font
    ? ''
    : '\n// Fonts: `npx @ng-elemental/cli add font-inter` self-hosts Inter, or set\n// --el-font-sans to your own font.';
  return `
@use '${usePath}';
@use '${typographyPath}';
${fontUse}${fontNote}
// Text classes: .el-text-h1 … .el-text-muted, .el-text-blockquote and
// .el-text-inline-code
${fontSnippet(font)}`;
}

export function patchStylesFile(
  cwd: string,
  stylesRelativePath: string,
  componentsDir: string,
  font?: FontChoice,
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
  writeFileSync(stylesAbs, `${existing.trimEnd()}\n${buildStylesSnippet(usePath, font)}`, 'utf8');
  return true;
}
