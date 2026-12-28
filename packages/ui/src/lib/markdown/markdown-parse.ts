/**
 * A small markdown parser for `el-markdown`, written for model replies and user text.
 *
 * It reads a CommonMark subset plus three GitHub additions: headings (ATX and setext),
 * paragraphs, emphasis, strong, strikethrough, inline code, links and autolinks, nested
 * lists, task lists, block quotes, fenced code, tables and horizontal rules.
 *
 * There is no HTML output and no raw HTML: the result is a tree of plain objects that the
 * component renders with Angular bindings, so `<script>` and `onerror=` in the source stay
 * text. Links keep only `http:`, `https:` and `mailto:` URLs, plus relative ones.
 */

export type ElMarkdownAlign = '' | 'left' | 'center' | 'right';

export type ElMarkdownInline =
  | { readonly type: 'text'; readonly text: string }
  | { readonly type: 'code'; readonly text: string }
  | { readonly type: 'break' }
  /** `[^2]`: a numbered reference. `el-markdown` draws it as a citation when it has `sources`. */
  | { readonly type: 'citation'; readonly index: number; readonly text: string }
  | {
      readonly type: 'em' | 'strong' | 'del';
      readonly children: readonly ElMarkdownInline[];
    }
  | {
      readonly type: 'link';
      readonly href: string;
      readonly title: string;
      readonly children: readonly ElMarkdownInline[];
    };

export interface ElMarkdownListItem {
  /** `true` or `false` for a task list item (`- [x]`), `null` otherwise. */
  readonly checked: boolean | null;
  readonly children: readonly ElMarkdownBlock[];
}

export type ElMarkdownBlock = (
  | {
      readonly type: 'heading';
      readonly level: 1 | 2 | 3 | 4 | 5 | 6;
      readonly children: readonly ElMarkdownInline[];
    }
  | { readonly type: 'paragraph'; readonly children: readonly ElMarkdownInline[] }
  | { readonly type: 'code'; readonly language: string; readonly code: string }
  | { readonly type: 'quote'; readonly children: readonly ElMarkdownBlock[] }
  | {
      readonly type: 'list';
      readonly ordered: boolean;
      readonly start: number;
      /** No blank lines between items: items hold their text without paragraphs. */
      readonly tight: boolean;
      readonly items: readonly ElMarkdownListItem[];
    }
  | {
      readonly type: 'table';
      readonly align: readonly ElMarkdownAlign[];
      readonly head: readonly (readonly ElMarkdownInline[])[];
      readonly rows: readonly (readonly (readonly ElMarkdownInline[])[])[];
    }
  | { readonly type: 'rule' }
) & {
  /** The source lines of the block, used to keep finished blocks while text streams in. */
  readonly raw: string;
};

export interface ElMarkdownParseOptions {
  /**
   * The text is still arriving. The last block hides syntax that is not closed yet, such as
   * an open `**` or a table row without its divider, instead of showing it as text.
   */
  readonly streaming?: boolean;
}

/** Parses markdown into blocks. Never throws; anything it does not read stays text. */
export function parseMarkdown(
  source: string,
  options: ElMarkdownParseOptions = {},
): ElMarkdownBlock[] {
  const lines = normalizeLines(source ?? '');
  const blocks = parseBlocks(lines, 0).blocks;
  if (!options.streaming || blocks.length === 0) {
    return blocks.map((block) => finishBlock(block, false));
  }
  const last = blocks.length - 1;
  const out: ElMarkdownBlock[] = [];
  blocks.forEach((block, index) => {
    if (index < last) {
      out.push(finishBlock(block, false));
      return;
    }
    if (isPendingTail(block)) {
      return;
    }
    out.push(finishBlock(block, true));
  });
  return out;
}

/** URL schemes that survive in links. Anything else becomes plain text. */
const SAFE_SCHEMES = new Set(['http', 'https', 'mailto']);

/**
 * Returns the URL if it is `http:`, `https:`, `mailto:` or relative, otherwise `null`.
 * Control characters and spaces are removed first, so `java\tscript:` is caught too.
 */
export function safeMarkdownUrl(url: string): string | null {
  // eslint-disable-next-line no-control-regex
  const cleaned = url.replace(/[\u0000-\u0020\u007f-\u009f]/g, '');
  if (!cleaned) {
    return null;
  }
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(cleaned);
  if (scheme) {
    return SAFE_SCHEMES.has(scheme[1].toLowerCase()) ? cleaned : null;
  }
  // A colon before any slash, `?` or `#` is a scheme we could not read, such as `&#58;`.
  const colon = cleaned.indexOf(':');
  if (colon !== -1 && !/[/?#]/.test(cleaned.slice(0, colon))) {
    return null;
  }
  return cleaned;
}

// ---------------------------------------------------------------------------
// Blocks. The first pass builds blocks with their inline text unparsed.

type Draft =
  | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; text: string; raw: string }
  | { type: 'paragraph'; text: string; raw: string }
  | { type: 'code'; language: string; code: string; raw: string }
  | { type: 'quote'; children: Draft[]; raw: string }
  | {
      type: 'list';
      ordered: boolean;
      start: number;
      tight: boolean;
      items: { checked: boolean | null; children: Draft[] }[];
      raw: string;
    }
  | {
      type: 'table';
      align: ElMarkdownAlign[];
      head: string[];
      rows: string[][];
      raw: string;
    }
  | { type: 'rule'; raw: string };

const FENCE = /^( {0,3})(`{3,}|~{3,})[ \t]*([^\s`]*)[^`]*$/;
const ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?[ \t]*$/;
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const QUOTE = /^ {0,3}> ?/;
const LIST = /^( {0,3})([-+*]|(\d{1,9})([.)]))(?:([ \t]+)(.*))?$/;
const SETEXT = /^ {0,3}(=+|-+)[ \t]*$/;
const TABLE_DIVIDER =
  /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;

function normalizeLines(source: string): string[] {
  return source
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => {
      // Leading tabs count as four spaces, so indentation compares the same way.
      const lead = /^[ \t]*/.exec(line)?.[0] ?? '';
      return lead.includes('\t')
        ? lead.replace(/\t/g, '    ') + line.slice(lead.length)
        : line;
    });
}

const isBlank = (line: string) => line.trim() === '';

function indentOf(line: string): number {
  return /^ */.exec(line)?.[0].length ?? 0;
}

interface ListMarker {
  ordered: boolean;
  /** `-`, `+`, `*`, `.` or `)`: items of one list share it. */
  bullet: string;
  start: number;
  /** Columns from the line start to the item's content. */
  offset: number;
  content: string;
}

function listMarker(line: string): ListMarker | null {
  const match = LIST.exec(line);
  if (!match) {
    return null;
  }
  const indent = match[1].length;
  const marker = match[2];
  const spaces = match[5] ?? '';
  const content = match[6] ?? '';
  if (spaces === '' && content !== '') {
    return null;
  }
  const gap = content === '' || spaces.length > 4 ? 1 : spaces.length;
  return {
    ordered: match[3] !== undefined,
    bullet: match[4] ?? marker,
    start: match[3] !== undefined ? Number(match[3]) : 1,
    offset: indent + marker.length + gap,
    content: spaces.length > 4 ? spaces.slice(1) + content : content,
  };
}

function isTableStart(lines: string[], i: number): boolean {
  const head = lines[i];
  const divider = lines[i + 1];
  if (head === undefined || divider === undefined || !head.includes('|')) {
    return false;
  }
  if (!TABLE_DIVIDER.test(divider) || !divider.includes('-')) {
    return false;
  }
  // A divider like `---` alone is a rule or a setext heading, not a table.
  if (!divider.includes('|') && splitRow(head).length < 2) {
    return false;
  }
  return splitRow(head).length === splitRow(divider).length;
}

/** Whether a line starts a block that ends a paragraph. */
function interruptsParagraph(lines: string[], i: number): boolean {
  const line = lines[i];
  if (FENCE.test(line) || ATX.test(line) || RULE.test(line)) {
    return true;
  }
  if (QUOTE.test(line)) {
    return true;
  }
  const marker = listMarker(line);
  if (marker && marker.content.trim() !== '') {
    if (!marker.ordered || marker.start === 1) {
      return true;
    }
  }
  return isTableStart(lines, i);
}

function parseBlocks(
  lines: string[],
  depth: number,
): { blocks: Draft[]; gaps: boolean } {
  const blocks: Draft[] = [];
  let gaps = false;
  let i = 0;
  let sawBlank = false;
  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) {
      sawBlank = blocks.length > 0;
      i++;
      continue;
    }
    if (sawBlank) {
      gaps = true;
      sawBlank = false;
    }
    const start = i;

    const fence = FENCE.exec(line);
    if (fence) {
      const indent = fence[1].length;
      const mark = fence[2];
      const body: string[] = [];
      i++;
      while (i < lines.length) {
        const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(lines[i]);
        if (close && close[1][0] === mark[0] && close[1].length >= mark.length) {
          i++;
          break;
        }
        body.push(lines[i].replace(new RegExp(`^ {0,${indent}}`), ''));
        i++;
      }
      blocks.push({
        type: 'code',
        language: decodeText(fence[3] ?? ''),
        code: body.join('\n'),
        raw: lines.slice(start, i).join('\n'),
      });
      continue;
    }

    const atx = ATX.exec(line);
    if (atx) {
      const text = (atx[2] ?? '').replace(/(^|[ \t]+)#+[ \t]*$/, '').trim();
      blocks.push({
        type: 'heading',
        level: atx[1].length as 1 | 2 | 3 | 4 | 5 | 6,
        text,
        raw: line,
      });
      i++;
      continue;
    }

    if (RULE.test(line)) {
      blocks.push({ type: 'rule', raw: line });
      i++;
      continue;
    }

    if (QUOTE.test(line)) {
      const inner: string[] = [];
      while (i < lines.length) {
        const current = lines[i];
        if (QUOTE.test(current)) {
          inner.push(current.replace(QUOTE, ''));
          i++;
          continue;
        }
        // Lazy continuation: a plain line right after quoted paragraph text.
        const previous = inner[inner.length - 1];
        if (
          !isBlank(current) &&
          previous !== undefined &&
          !isBlank(previous) &&
          !interruptsParagraph(lines, i) &&
          !FENCE.test(previous)
        ) {
          inner.push(current);
          i++;
          continue;
        }
        break;
      }
      blocks.push({
        type: 'quote',
        children: depth > 32 ? [] : parseBlocks(inner, depth + 1).blocks,
        raw: lines.slice(start, i).join('\n'),
      });
      continue;
    }

    const marker = listMarker(line);
    if (marker) {
      const result = parseList(lines, i, marker, depth);
      blocks.push(result.list);
      i = result.next;
      continue;
    }

    if (isTableStart(lines, i)) {
      const head = splitRow(line);
      const align = splitRow(lines[i + 1]).map(alignOf);
      const rows: string[][] = [];
      i += 2;
      while (
        i < lines.length &&
        !isBlank(lines[i]) &&
        !FENCE.test(lines[i]) &&
        !ATX.test(lines[i]) &&
        !QUOTE.test(lines[i]) &&
        !RULE.test(lines[i])
      ) {
        const cells = splitRow(lines[i]);
        rows.push(head.map((_, column) => cells[column] ?? ''));
        i++;
      }
      blocks.push({
        type: 'table',
        align,
        head,
        rows,
        raw: lines.slice(start, i).join('\n'),
      });
      continue;
    }

    // Paragraph, possibly turned into a setext heading by an underline.
    const text: string[] = [line];
    i++;
    let setext: 1 | 2 | 0 = 0;
    while (i < lines.length && !isBlank(lines[i])) {
      const underline = SETEXT.exec(lines[i]);
      if (underline) {
        setext = underline[1][0] === '=' ? 1 : 2;
        i++;
        break;
      }
      if (interruptsParagraph(lines, i)) {
        break;
      }
      text.push(lines[i]);
      i++;
    }
    const raw = lines.slice(start, i).join('\n');
    const joined = text.map((part) => part.replace(/^ +/, '')).join('\n');
    blocks.push(
      setext
        ? { type: 'heading', level: setext, text: joined.trim(), raw }
        : { type: 'paragraph', text: joined.replace(/[ \t]+$/, ''), raw },
    );
  }
  return { blocks, gaps };
}

function parseList(
  lines: string[],
  from: number,
  first: ListMarker,
  depth: number,
): { list: Draft; next: number } {
  const items: { checked: boolean | null; children: Draft[] }[] = [];
  let tight = true;
  let i = from;
  let marker: ListMarker | null = first;
  while (marker) {
    const body: string[] = [marker.content];
    const offset = marker.offset;
    i++;
    let ended = false;
    while (i < lines.length) {
      const line = lines[i];
      if (isBlank(line)) {
        body.push('');
        i++;
        continue;
      }
      if (indentOf(line) >= offset) {
        body.push(line.slice(offset));
        i++;
        continue;
      }
      const previous = body[body.length - 1];
      const next = listMarker(line);
      if (next) {
        break;
      }
      // Lazy continuation of the item's paragraph.
      if (
        previous !== undefined &&
        !isBlank(previous) &&
        !interruptsParagraph(lines, i) &&
        !SETEXT.test(line)
      ) {
        body.push(line);
        i++;
        continue;
      }
      ended = true;
      break;
    }
    // Blank lines at the end of an item belong between items, not inside it.
    let trailing = 0;
    while (body.length > 1 && isBlank(body[body.length - 1])) {
      body.pop();
      trailing++;
    }
    let checked: boolean | null = null;
    const task = /^\[([ xX])\](?:[ \t]+|$)/.exec(body[0]);
    if (task) {
      checked = task[1] !== ' ';
      body[0] = body[0].slice(task[0].length);
    }
    const parsed =
      depth > 32 ? { blocks: [], gaps: false } : parseBlocks(body, depth + 1);
    if (parsed.gaps) {
      tight = false;
    }
    items.push({ checked, children: parsed.blocks });

    marker = null;
    if (!ended && i < lines.length) {
      const next = listMarker(lines[i]);
      if (
        next &&
        next.ordered === first.ordered &&
        next.bullet === first.bullet &&
        !RULE.test(lines[i])
      ) {
        marker = next;
        if (trailing > 0) {
          tight = false;
        }
      }
    }
    if (!marker && trailing > 0) {
      // Give the blank lines back, so the caller sees the gap after the list.
      i -= trailing;
    }
  }
  return {
    list: {
      type: 'list',
      ordered: first.ordered,
      start: first.start,
      tight,
      items,
      raw: lines.slice(from, i).join('\n'),
    },
    next: i,
  };
}

function splitRow(line: string): string[] {
  let row = line.trim();
  if (row.startsWith('|')) {
    row = row.slice(1);
  }
  if (row.endsWith('|') && !row.endsWith('\\|')) {
    row = row.slice(0, -1);
  }
  const cells: string[] = [];
  let cell = '';
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (char === '\\' && row[i + 1] === '|') {
      cell += '|';
      i++;
    } else if (char === '|') {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += char;
    }
  }
  cells.push(cell.trim());
  return cells;
}

function alignOf(cell: string): ElMarkdownAlign {
  const left = cell.startsWith(':');
  const right = cell.endsWith(':');
  if (left && right) {
    return 'center';
  }
  return right ? 'right' : left ? 'left' : '';
}

/** While streaming, a last block that would only show syntax is held back. */
function isPendingTail(block: Draft): boolean {
  if (block.type === 'paragraph') {
    // A table header row that is still waiting for its divider.
    return block.raw.split('\n').every((line) => line.trim().startsWith('|'));
  }
  if (block.type === 'heading') {
    return block.text === '';
  }
  return false;
}

function finishBlock(block: Draft, tail: boolean): ElMarkdownBlock {
  const inline = (text: string) => parseInline(text, tail);
  switch (block.type) {
    case 'heading':
      return {
        type: 'heading',
        level: block.level,
        children: inline(block.text),
        raw: block.raw,
      };
    case 'paragraph':
      return { type: 'paragraph', children: inline(block.text), raw: block.raw };
    case 'code':
      return {
        type: 'code',
        language: block.language,
        code: block.code,
        raw: block.raw,
      };
    case 'quote':
      return {
        type: 'quote',
        children: block.children.map((child) => finishBlock(child, tail)),
        raw: block.raw,
      };
    case 'list':
      return {
        type: 'list',
        ordered: block.ordered,
        start: block.start,
        tight: block.tight,
        items: block.items.map((item) => ({
          checked: item.checked,
          children: item.children.map((child) => finishBlock(child, tail)),
        })),
        raw: block.raw,
      };
    case 'table':
      return {
        type: 'table',
        align: block.align,
        head: block.head.map(inline),
        rows: block.rows.map((row) => row.map(inline)),
        raw: block.raw,
      };
    case 'rule':
      return { type: 'rule', raw: block.raw };
  }
}

// ---------------------------------------------------------------------------
// Inline text.

type Piece =
  | ElMarkdownInline
  | {
      type: 'delim';
      char: '*' | '_' | '~';
      count: number;
      original: number;
      canOpen: boolean;
      canClose: boolean;
    }
  | { type: 'bracket'; image: boolean; active: boolean };

const PUNCTUATION = /[\p{P}\p{S}]/u;
const WHITESPACE = /\s/u;
const ESCAPABLE = /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/;

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  copy: '©',
  reg: '®',
  trade: '™',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  larr: '←',
  rarr: '→',
  times: '×',
  middot: '·',
};

function decodeEntity(text: string, at: number): [string, number] | null {
  const match = /^&(?:#(\d{1,7})|#[xX]([0-9a-fA-F]{1,6})|([a-zA-Z]{2,8}));/.exec(
    text.slice(at, at + 12),
  );
  if (!match) {
    return null;
  }
  let value: string | undefined;
  if (match[1] || match[2]) {
    const code = match[1] ? Number(match[1]) : parseInt(match[2], 16);
    value =
      code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)
        ? '\ufffd'
        : String.fromCodePoint(code);
  } else {
    value = ENTITIES[match[3]];
  }
  return value === undefined ? null : [value, match[0].length];
}

/** Applies backslash escapes and entities to plain text, such as a code language. */
function decodeText(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '\\' && ESCAPABLE.test(text[i + 1] ?? '')) {
      out += text[i + 1];
      i++;
    } else if (char === '&') {
      const entity = decodeEntity(text, i);
      if (entity) {
        out += entity[0];
        i += entity[1] - 1;
      } else {
        out += char;
      }
    } else {
      out += char;
    }
  }
  return out;
}

/**
 * Parses one block's text. With `tail`, the text is the end of a stream: openers without a
 * closer and a half-written link are dropped rather than shown as `**` or `[`.
 */
export function parseInline(text: string, tail = false): ElMarkdownInline[] {
  const pieces: Piece[] = [];
  let buffer = '';
  const flush = () => {
    if (buffer) {
      pieces.push({ type: 'text', text: buffer });
      buffer = '';
    }
  };

  let i = 0;
  while (i < text.length) {
    const char = text[i];

    if (char === '\\') {
      const next = text[i + 1];
      if (next === '\n') {
        flush();
        pieces.push({ type: 'break' });
        i += 2;
        continue;
      }
      if (next !== undefined && ESCAPABLE.test(next)) {
        buffer += next;
        i += 2;
        continue;
      }
      buffer += char;
      i++;
      continue;
    }

    if (char === '`') {
      let run = 1;
      while (text[i + run] === '`') {
        run++;
      }
      const fence = '`'.repeat(run);
      let close = -1;
      let search = i + run;
      while (search < text.length) {
        const found = text.indexOf(fence, search);
        if (found === -1) {
          break;
        }
        let end = found + run;
        while (text[end] === '`') {
          end++;
        }
        if (end - found === run) {
          close = found;
          break;
        }
        search = end;
      }
      if (close === -1 && !tail) {
        buffer += fence;
        i += run;
        continue;
      }
      flush();
      let code = text
        .slice(i + run, close === -1 ? text.length : close)
        .replace(/\n/g, ' ');
      if (
        code.length > 1 &&
        code.startsWith(' ') &&
        code.endsWith(' ') &&
        code.trim() !== ''
      ) {
        code = code.slice(1, -1);
      }
      if (code !== '' || close !== -1) {
        pieces.push({ type: 'code', text: code });
      }
      i = close === -1 ? text.length : close + run;
      continue;
    }

    if (char === '*' || char === '_' || char === '~') {
      let run = 1;
      while (text[i + run] === char) {
        run++;
      }
      const before = i === 0 ? ' ' : text[i - 1];
      const after = i + run >= text.length ? ' ' : text[i + run];
      const afterSpace = WHITESPACE.test(after);
      const beforeSpace = WHITESPACE.test(before);
      const afterPunct = PUNCTUATION.test(after);
      const beforePunct = PUNCTUATION.test(before);
      const left =
        !afterSpace && (!afterPunct || beforeSpace || beforePunct);
      const right =
        !beforeSpace && (!beforePunct || afterSpace || afterPunct);
      let canOpen = left;
      let canClose = right;
      if (char === '_') {
        canOpen = left && (!right || beforePunct);
        canClose = right && (!left || afterPunct);
      }
      if (char === '~' && run > 2) {
        canOpen = canClose = false;
      }
      const atEnd = i + run >= text.length;
      if (!canOpen && !canClose) {
        // A run at the very end of a stream is about to open something.
        if (!(tail && atEnd)) {
          buffer += char.repeat(run);
        }
        i += run;
        continue;
      }
      flush();
      pieces.push({
        type: 'delim',
        char,
        count: run,
        original: run,
        canOpen,
        canClose,
      });
      i += run;
      continue;
    }

    if (char === '!' && text[i + 1] === '[') {
      flush();
      pieces.push({ type: 'bracket', image: true, active: true });
      i += 2;
      continue;
    }

    if (char === '[' && text[i + 1] === '^') {
      const reference = /^\[\^(\d{1,3})\]/.exec(text.slice(i, i + 6));
      if (reference && Number(reference[1]) > 0) {
        flush();
        pieces.push({ type: 'citation', index: Number(reference[1]), text: reference[0] });
        i += reference[0].length;
        continue;
      }
      // `[^1` at the end of a stream: hide it until the `]` arrives.
      if (tail && /^\[\^\d{0,3}$/.test(text.slice(i))) {
        flush();
        i = text.length;
        continue;
      }
    }

    if (char === '[') {
      flush();
      pieces.push({ type: 'bracket', image: false, active: true });
      i++;
      continue;
    }

    if (char === ']') {
      const openerIndex = findLast(
        pieces,
        (piece) => piece.type === 'bracket',
      );
      const opener =
        openerIndex === -1 ? null : (pieces[openerIndex] as Piece & {
          type: 'bracket';
        });
      if (!opener || !opener.active) {
        if (opener) {
          pieces.splice(openerIndex, 1, {
            type: 'text',
            text: opener.image ? '![' : '[',
          });
        }
        buffer += char;
        i++;
        continue;
      }
      const destination = readDestination(text, i + 1);
      if (!destination) {
        if (tail && text[i + 1] === '(' && !text.includes(')', i + 1)) {
          // `[text](http://exa` while the URL arrives: show only the text.
          flush();
          const inner = pieces.splice(openerIndex);
          inner.shift();
          pieces.push(...inner);
          i = text.length;
          continue;
        }
        pieces.splice(openerIndex, 1, {
          type: 'text',
          text: opener.image ? '![' : '[',
        });
        buffer += char;
        i++;
        continue;
      }
      flush();
      const inner = pieces.splice(openerIndex);
      inner.shift();
      const children = resolveEmphasis(inner, tail);
      const href = safeMarkdownUrl(destination.url);
      if (href === null) {
        pieces.push(...(opener.image ? altText(children) : children));
      } else {
        pieces.push({
          type: 'link',
          href,
          title: destination.title,
          // Images are not loaded: they become links named by their alt text.
          children: opener.image ? altText(children) : children,
        });
        if (!opener.image) {
          // Links cannot hold links: earlier `[` openers become text.
          for (const piece of pieces) {
            if (piece.type === 'bracket' && !piece.image) {
              piece.active = false;
            }
          }
        }
      }
      i = destination.end;
      continue;
    }

    if (char === '<') {
      const auto =
        /^<([a-zA-Z][a-zA-Z0-9+.-]{1,31}:[^\s<>]*)>/.exec(text.slice(i)) ??
        /^<([a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)>/.exec(
          text.slice(i),
        );
      if (auto) {
        const isEmail = !auto[1].includes(':');
        const href = safeMarkdownUrl(isEmail ? `mailto:${auto[1]}` : auto[1]);
        if (href !== null) {
          flush();
          pieces.push({
            type: 'link',
            href,
            title: '',
            children: [{ type: 'text', text: auto[1] }],
          });
          i += auto[0].length;
          continue;
        }
      }
      buffer += char;
      i++;
      continue;
    }

    if (
      (char === 'h' || char === 'H') &&
      (i === 0 || /[\s*_~(]/.test(text[i - 1]))
    ) {
      const bare = /^https?:\/\/[^\s<]*/i.exec(text.slice(i));
      if (bare) {
        let url = bare[0];
        // Trailing punctuation ends the sentence, not the URL. Keep balanced `)`.
        while (/[?!.,:*_~'"]$/.test(url) || unbalancedParen(url)) {
          url = url.slice(0, -1);
        }
        if (/^https?:\/\/[^/?#\s]+/i.test(url)) {
          flush();
          pieces.push({
            type: 'link',
            href: url,
            title: '',
            children: [{ type: 'text', text: url }],
          });
          i += url.length;
          continue;
        }
      }
    }

    if (char === '&') {
      const entity = decodeEntity(text, i);
      if (entity) {
        buffer += entity[0];
        i += entity[1];
        continue;
      }
    }

    if (char === '\n') {
      const hard = / {2,}$/.test(buffer);
      buffer = buffer.replace(/ +$/, '');
      if (hard) {
        flush();
        pieces.push({ type: 'break' });
      } else {
        buffer += '\n';
      }
      i++;
      continue;
    }

    buffer += char;
    i++;
  }
  flush();

  // Unused brackets are text again.
  const settled = pieces.map((piece): Piece =>
    piece.type === 'bracket'
      ? tail
        ? { type: 'text', text: '' }
        : { type: 'text', text: piece.image ? '![' : '[' }
      : piece,
  );
  return mergeText(resolveEmphasis(settled, tail));
}

function unbalancedParen(url: string): boolean {
  if (!url.endsWith(')')) {
    return false;
  }
  const open = url.split('(').length - 1;
  const close = url.split(')').length - 1;
  return close > open;
}

function findLast<T>(list: T[], test: (item: T) => boolean): number {
  for (let i = list.length - 1; i >= 0; i--) {
    if (test(list[i])) {
      return i;
    }
  }
  return -1;
}

/** Reads `(url "title")` right after a `]`. */
function readDestination(
  text: string,
  at: number,
): { url: string; title: string; end: number } | null {
  if (text[at] !== '(') {
    return null;
  }
  let i = at + 1;
  while (i < text.length && /[ \t\n]/.test(text[i])) {
    i++;
  }
  let url = '';
  if (text[i] === '<') {
    const close = text.indexOf('>', i);
    if (close === -1 || text.slice(i + 1, close).includes('\n')) {
      return null;
    }
    url = text.slice(i + 1, close);
    i = close + 1;
  } else {
    let depth = 0;
    while (i < text.length) {
      const char = text[i];
      if (char === '\\' && ESCAPABLE.test(text[i + 1] ?? '')) {
        url += text[i + 1];
        i += 2;
        continue;
      }
      if (/\s/.test(char)) {
        break;
      }
      if (char === '(') {
        depth++;
      } else if (char === ')') {
        if (depth === 0) {
          break;
        }
        depth--;
      }
      url += char;
      i++;
    }
  }
  while (i < text.length && /[ \t\n]/.test(text[i])) {
    i++;
  }
  let title = '';
  const quote = text[i];
  if (quote === '"' || quote === "'" || quote === '(') {
    const closeChar = quote === '(' ? ')' : quote;
    const close = text.indexOf(closeChar, i + 1);
    if (close === -1) {
      return null;
    }
    title = decodeText(text.slice(i + 1, close));
    i = close + 1;
    while (i < text.length && /[ \t\n]/.test(text[i])) {
      i++;
    }
  }
  if (text[i] !== ')') {
    return null;
  }
  return { url: decodeText(url), title, end: i + 1 };
}

function altText(nodes: readonly ElMarkdownInline[]): ElMarkdownInline[] {
  const text = plainText(nodes);
  return text ? [{ type: 'text', text }] : [];
}

/** The text of inline nodes without their formatting. */
export function plainText(nodes: readonly ElMarkdownInline[]): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'text':
        case 'code':
        case 'citation':
          return node.text;
        case 'break':
          return '\n';
        default:
          return plainText(node.children);
      }
    })
    .join('');
}

/** The CommonMark delimiter algorithm, for `*`, `_` and `~`. */
function resolveEmphasis(pieces: Piece[], tail: boolean): ElMarkdownInline[] {
  const list = [...pieces];
  let c = 0;
  while (c < list.length) {
    const closer = list[c];
    if (closer.type !== 'delim' || !closer.canClose || closer.count === 0) {
      c++;
      continue;
    }
    let o = c - 1;
    let found = -1;
    while (o >= 0) {
      const opener = list[o];
      if (
        opener.type === 'delim' &&
        opener.char === closer.char &&
        opener.canOpen &&
        opener.count > 0
      ) {
        const oddMatch =
          (opener.canClose || closer.canOpen) &&
          (opener.original + closer.original) % 3 === 0 &&
          !(opener.original % 3 === 0 && closer.original % 3 === 0);
        const tildeMatch =
          closer.char !== '~' || opener.count === closer.count;
        if (!oddMatch && tildeMatch) {
          found = o;
          break;
        }
      }
      o--;
    }
    if (found === -1) {
      c++;
      continue;
    }
    const opener = list[found] as Piece & { type: 'delim' };
    const use =
      closer.char === '~'
        ? closer.count
        : opener.count >= 2 && closer.count >= 2
          ? 2
          : 1;
    const inner = list.slice(found + 1, c).map(delimToText);
    const node: ElMarkdownInline = {
      type: closer.char === '~' ? 'del' : use === 2 ? 'strong' : 'em',
      children: mergeText(inner as ElMarkdownInline[]),
    };
    opener.count -= use;
    closer.count -= use;
    list.splice(found + 1, c - found - 1, node);
    c = found + 2;
    if (opener.count === 0) {
      list.splice(found, 1);
      c--;
    }
    if (closer.count === 0) {
      list.splice(c, 1);
    }
  }
  return list.flatMap((piece): ElMarkdownInline[] => {
    if (piece.type === 'delim') {
      if (piece.count === 0 || (tail && piece.canOpen)) {
        return [];
      }
      return [{ type: 'text', text: piece.char.repeat(piece.count) }];
    }
    if (piece.type === 'bracket') {
      return [{ type: 'text', text: piece.image ? '![' : '[' }];
    }
    return [piece];
  });
}

function delimToText(piece: Piece): Piece {
  if (piece.type === 'delim') {
    return { type: 'text', text: piece.char.repeat(piece.count) };
  }
  return piece;
}

function mergeText(nodes: readonly ElMarkdownInline[]): ElMarkdownInline[] {
  const out: ElMarkdownInline[] = [];
  for (const node of nodes) {
    if (node.type === 'text') {
      if (node.text === '') {
        continue;
      }
      const last = out[out.length - 1];
      if (last?.type === 'text') {
        out[out.length - 1] = { type: 'text', text: last.text + node.text };
        continue;
      }
    }
    out.push(node);
  }
  return out;
}
