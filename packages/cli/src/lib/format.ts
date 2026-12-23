/** Terminal output helpers. Everything the CLI prints fits this many columns. */
export const OUTPUT_WIDTH = 80;

/**
 * Word-wraps `text` to `width` columns. Every line starts with `indent`;
 * lines after the first of each paragraph start with `hangingIndent` instead.
 * Words longer than a line are left whole.
 */
export function wrapText(
  text: string,
  options: { width?: number; indent?: string; hangingIndent?: string } = {},
): string {
  const width = options.width ?? OUTPUT_WIDTH;
  const indent = options.indent ?? '';
  const hanging = options.hangingIndent ?? indent;
  return text
    .split('\n')
    .map((paragraph) => {
      const words = paragraph.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        return '';
      }
      const lines: string[] = [];
      let line = indent + words[0];
      for (const word of words.slice(1)) {
        if (line.length + 1 + word.length > width) {
          lines.push(line);
          line = hanging + word;
        } else {
          line += ` ${word}`;
        }
      }
      lines.push(line);
      return lines.join('\n');
    })
    .join('\n');
}

/** An import statement on one line, or one name per line when that is too wide. */
export function formatImport(
  names: readonly string[],
  from: string,
  indent = '  ',
  width = OUTPUT_WIDTH,
): string {
  const single = `${indent}import { ${names.join(', ')} } from '${from}';`;
  if (single.length <= width) {
    return single;
  }
  return [
    `${indent}import {`,
    ...names.map((name) => `${indent}  ${name},`),
    `${indent}} from '${from}';`,
  ].join('\n');
}

/**
 * Indents a template or TypeScript snippet and breaks lines that are too wide:
 * an HTML opening tag gets one attribute per line, other code wraps at a space
 * with a deeper indent.
 */
export function formatSnippet(
  code: string,
  indent = '  ',
  width = OUTPUT_WIDTH,
): string {
  return code
    .split('\n')
    .map((line) => fitLine(indent + line, width))
    .join('\n');
}

function fitLine(line: string, width: number): string {
  if (line.length <= width) {
    return line;
  }
  const lead = /^\s*/.exec(line)?.[0] ?? '';
  const body = line.slice(lead.length);
  const tagStart = body.indexOf('<');
  if (tagStart >= 0 && /^<[a-zA-Z]/.test(body.slice(tagStart))) {
    const tag = parseOpeningTag(body.slice(tagStart));
    if (tag && tag.attributes.length > 0) {
      return breakTag(lead, body.slice(0, tagStart).trimEnd(), tag, width);
    }
  }
  return wrapCode(lead, body, width);
}

/** Breaks code after the last `, ` that fits, or else at the last space, with a deeper indent. */
function wrapCode(lead: string, body: string, width: number): string {
  const lines: string[] = [];
  let prefix = lead;
  let rest = body;
  while (prefix.length + rest.length > width) {
    const room = width - prefix.length;
    const comma = rest.lastIndexOf(', ', room - 1);
    const space = rest.lastIndexOf(' ', room);
    const at = comma > 0 ? comma + 1 : space;
    if (at <= 0) {
      break;
    }
    lines.push(prefix + rest.slice(0, at).trimEnd());
    rest = rest.slice(at).trimStart();
    prefix = `${lead}    `;
  }
  lines.push(prefix + rest);
  return lines.join('\n');
}

interface OpeningTag {
  name: string;
  attributes: string[];
  /** `>` or `/>` */
  close: string;
  /** Everything after the opening tag, such as `Add item</el-button>`. */
  rest: string;
}

function parseOpeningTag(source: string): OpeningTag | undefined {
  const name = /^<([^\s/>]+)/.exec(source)?.[1];
  if (!name) {
    return undefined;
  }
  const attributes: string[] = [];
  let i = name.length + 1;
  while (i < source.length) {
    while (/\s/.test(source[i] ?? '')) {
      i++;
    }
    if (source.startsWith('/>', i) || source[i] === '>') {
      const close = source[i] === '>' ? '>' : '/>';
      return { name, attributes, close, rest: source.slice(i + close.length) };
    }
    const start = i;
    while (
      i < source.length &&
      !/[\s=>]/.test(source[i]) &&
      !source.startsWith('/>', i)
    ) {
      i++;
    }
    if (source[i] === '=') {
      i++;
      const quote = source[i];
      if (quote === '"' || quote === "'") {
        const end = source.indexOf(quote, i + 1);
        if (end < 0) {
          return undefined;
        }
        i = end + 1;
      } else {
        while (i < source.length && !/[\s>]/.test(source[i])) {
          i++;
        }
      }
    }
    if (i === start) {
      return undefined;
    }
    attributes.push(source.slice(start, i));
  }
  return undefined;
}

function breakTag(
  lead: string,
  text: string,
  tag: OpeningTag,
  width: number,
): string {
  const lines: string[] = [];
  if (text) {
    lines.push(fitLine(lead + text, width));
  }
  lines.push(`${lead}<${tag.name}`);
  for (const attribute of tag.attributes) {
    lines.push(`${lead}  ${attribute}`);
  }
  const closing = `${lead}${tag.close}${tag.rest}`;
  if (closing.length <= width || !tag.rest) {
    lines.push(closing);
    return lines.join('\n');
  }
  const end = tag.rest.lastIndexOf('</');
  const content = end > 0 ? tag.rest.slice(0, end) : tag.rest;
  lines.push(`${lead}${tag.close}`);
  lines.push(fitLine(`${lead}  ${content.trim()}`, width));
  if (end > 0) {
    lines.push(`${lead}${tag.rest.slice(end)}`);
  }
  return lines.join('\n');
}
