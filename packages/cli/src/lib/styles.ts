import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

export const STYLES_SNIPPET_MARKER = 'theme/tokens';

export function detectStylesPath(cwd: string): string | undefined {
  const candidates = ['src/styles.scss', 'src/styles.css'];
  for (const candidate of candidates) {
    if (existsSync(join(cwd, candidate))) {
      return candidate;
    }
  }
  return detectStylesFromProjectConfig(cwd);
}

function detectStylesFromProjectConfig(cwd: string): string | undefined {
  for (const file of ['angular.json', 'project.json']) {
    const full = join(cwd, file);
    if (!existsSync(full)) {
      continue;
    }

    try {
      const parsed = JSON.parse(readFileSync(full, 'utf8')) as unknown;
      const styles = findStylesArray(parsed);
      const first = styles?.find((entry) => typeof entry === 'string');
      if (typeof first === 'string' && existsSync(join(cwd, first))) {
        return first;
      }
    } catch {
      // Ignore malformed project config and keep looking.
    }
  }

  return undefined;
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
// Font: ${family}. Load it yourself (a local @font-face, an npm font package or a
// hosted stylesheet); every component reads --el-font-sans.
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
    : '\n// Fonts: `npx @ng-elemental/cli add font-inter` self-hosts Inter; or set --el-font-sans to your own font.';
  return `
@use '${usePath}';
@use '${typographyPath}';
${fontUse}${fontNote}
// Text utilities: .el-text-h1 … .el-text-muted, .el-text-blockquote, .el-text-inline-code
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
