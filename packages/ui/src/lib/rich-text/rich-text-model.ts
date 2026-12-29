/**
 * The document model of `el-rich-text`: a list of blocks (paragraphs and list items), each
 * a list of text runs with marks. Commands are plain functions that take a document and a
 * selection and return a new document, so undo keeps old documents as they are.
 *
 * HTML goes in and out through an allowlist: paragraphs, list items, bold, italic and
 * links with `http:`, `https:`, `mailto:` or relative URLs. Everything else (scripts,
 * styles, images, attributes) is dropped or kept as plain text.
 */
import {
  parseMarkdown,
  safeMarkdownUrl,
  type ElMarkdownBlock,
  type ElMarkdownInline,
} from '../markdown/markdown-parse';

export type ElRichTextBlockType = 'paragraph' | 'bullet' | 'ordered';
export type ElRichTextMark = 'bold' | 'italic';

export interface ElRichTextRun {
  readonly text: string;
  readonly bold: boolean;
  readonly italic: boolean;
  /** The link URL, or `null`. */
  readonly link: string | null;
}

export interface ElRichTextBlock {
  readonly type: ElRichTextBlockType;
  readonly runs: readonly ElRichTextRun[];
}

export type ElRichTextDoc = readonly ElRichTextBlock[];

/** A place in the document: a block index and a character offset inside it. */
export interface ElRichTextPosition {
  readonly block: number;
  readonly offset: number;
}

export interface ElRichTextSelection {
  readonly anchor: ElRichTextPosition;
  readonly focus: ElRichTextPosition;
}

/** Marks applied to text typed at a collapsed caret. */
export interface ElRichTextMarks {
  readonly bold: boolean;
  readonly italic: boolean;
  readonly link: string | null;
}

const PLAIN: ElRichTextMarks = { bold: false, italic: false, link: null };

export function emptyDoc(): ElRichTextDoc {
  return [{ type: 'paragraph', runs: [] }];
}

export function run(
  text: string,
  marks: Partial<ElRichTextMarks> = {},
): ElRichTextRun {
  return { text, ...PLAIN, ...marks };
}

function sameMarks(a: ElRichTextMarks, b: ElRichTextMarks): boolean {
  return a.bold === b.bold && a.italic === b.italic && a.link === b.link;
}

/** Joins neighbouring runs with the same marks and drops empty ones. */
export function normalizeRuns(runs: readonly ElRichTextRun[]): ElRichTextRun[] {
  const out: ElRichTextRun[] = [];
  for (const item of runs) {
    if (!item.text) {
      continue;
    }
    const last = out[out.length - 1];
    if (last && sameMarks(last, item)) {
      out[out.length - 1] = { ...last, text: last.text + item.text };
    } else {
      out.push(item);
    }
  }
  return out;
}

function normalizeDoc(doc: readonly ElRichTextBlock[]): ElRichTextDoc {
  const blocks = doc.map((block) => ({
    type: block.type,
    runs: normalizeRuns(block.runs),
  }));
  return blocks.length ? blocks : emptyDoc();
}

export function blockText(block: ElRichTextBlock): string {
  return block.runs.map((item) => item.text).join('');
}

export function docText(doc: ElRichTextDoc): string {
  return doc.map(blockText).join('\n');
}

export function isDocEmpty(doc: ElRichTextDoc): boolean {
  return doc.length === 1 && doc[0].type === 'paragraph' && !blockText(doc[0]);
}

export function comparePositions(
  a: ElRichTextPosition,
  b: ElRichTextPosition,
): number {
  return a.block === b.block ? a.offset - b.offset : a.block - b.block;
}

/** The selection with `start` before `end`. */
export function orderedRange(selection: ElRichTextSelection): {
  start: ElRichTextPosition;
  end: ElRichTextPosition;
} {
  return comparePositions(selection.anchor, selection.focus) <= 0
    ? { start: selection.anchor, end: selection.focus }
    : { start: selection.focus, end: selection.anchor };
}

export function isCollapsed(selection: ElRichTextSelection): boolean {
  return comparePositions(selection.anchor, selection.focus) === 0;
}

export function caret(block: number, offset: number): ElRichTextSelection {
  return { anchor: { block, offset }, focus: { block, offset } };
}

/** Splits runs at a character offset. */
function splitRuns(
  runs: readonly ElRichTextRun[],
  offset: number,
): [ElRichTextRun[], ElRichTextRun[]] {
  const before: ElRichTextRun[] = [];
  const after: ElRichTextRun[] = [];
  let seen = 0;
  for (const item of runs) {
    const end = seen + item.text.length;
    if (end <= offset) {
      before.push(item);
    } else if (seen >= offset) {
      after.push(item);
    } else {
      before.push({ ...item, text: item.text.slice(0, offset - seen) });
      after.push({ ...item, text: item.text.slice(offset - seen) });
    }
    seen = end;
  }
  return [before, after];
}

/** Calls `change` on the runs between two offsets of every block in the range. */
function mapRange(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
  change: (item: ElRichTextRun) => ElRichTextRun,
): ElRichTextDoc {
  const { start, end } = orderedRange(selection);
  return normalizeDoc(
    doc.map((block, index) => {
      if (index < start.block || index > end.block) {
        return block;
      }
      const from = index === start.block ? start.offset : 0;
      const to = index === end.block ? end.offset : blockText(block).length;
      const [head, rest] = splitRuns(block.runs, from);
      const [middle, tail] = splitRuns(rest, to - from);
      return { ...block, runs: [...head, ...middle.map(change), ...tail] };
    }),
  );
}

/** The runs inside the range, for checking which marks all of them carry. */
function runsInRange(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
): ElRichTextRun[] {
  const { start, end } = orderedRange(selection);
  const found: ElRichTextRun[] = [];
  for (let index = start.block; index <= end.block; index++) {
    const block = doc[index];
    if (!block) {
      continue;
    }
    const from = index === start.block ? start.offset : 0;
    const to = index === end.block ? end.offset : blockText(block).length;
    const [, rest] = splitRuns(block.runs, from);
    const [middle] = splitRuns(rest, to - from);
    found.push(...middle.filter((item) => item.text));
  }
  return found;
}

/** The marks of the character before a position (or after it, at the start of a block). */
export function marksAt(
  doc: ElRichTextDoc,
  position: ElRichTextPosition,
): ElRichTextMarks {
  const block = doc[position.block];
  if (!block) {
    return PLAIN;
  }
  let seen = 0;
  for (const item of block.runs) {
    const end = seen + item.text.length;
    if (position.offset > seen && position.offset <= end) {
      return { bold: item.bold, italic: item.italic, link: item.link };
    }
    seen = end;
  }
  const first = block.runs[0];
  return first && position.offset === 0
    ? { bold: first.bold, italic: first.italic, link: first.link }
    : PLAIN;
}

/** The marks every character of the selection carries. A collapsed one asks `marksAt`. */
export function activeMarks(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
): ElRichTextMarks {
  if (isCollapsed(selection)) {
    return marksAt(doc, selection.focus);
  }
  const runs = runsInRange(doc, selection);
  if (!runs.length) {
    return PLAIN;
  }
  const link = runs[0].link;
  return {
    bold: runs.every((item) => item.bold),
    italic: runs.every((item) => item.italic),
    link: runs.every((item) => item.link === link) ? link : null,
  };
}

/** Bolds (or italicises) the range, or removes the mark when all of it has it already. */
export function toggleMark(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
  mark: ElRichTextMark,
): ElRichTextDoc {
  const on = !activeMarks(doc, selection)[mark];
  return mapRange(doc, selection, (item) => ({ ...item, [mark]: on }));
}

/** Links the range to `href`, or removes links from it when `href` is `null`. */
export function setLink(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
  href: string | null,
): ElRichTextDoc {
  return mapRange(doc, selection, (item) => ({ ...item, link: href }));
}

/** Removes bold, italic and links from the range. */
export function clearMarks(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
): ElRichTextDoc {
  return mapRange(doc, selection, (item) => ({ ...item, ...PLAIN }));
}

/** The type every block of the range has, or `null` when they differ. */
export function activeBlockType(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
): ElRichTextBlockType | null {
  const { start, end } = orderedRange(selection);
  const type = doc[start.block]?.type ?? null;
  for (let index = start.block; index <= end.block; index++) {
    if (doc[index]?.type !== type) {
      return null;
    }
  }
  return type;
}

/** Turns the blocks of the range into list items, or back into paragraphs when they are already. */
export function toggleBlockType(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
  type: Exclude<ElRichTextBlockType, 'paragraph'>,
): ElRichTextDoc {
  const { start, end } = orderedRange(selection);
  const next: ElRichTextBlockType =
    activeBlockType(doc, selection) === type ? 'paragraph' : type;
  return doc.map((block, index) =>
    index >= start.block && index <= end.block
      ? { ...block, type: next }
      : block,
  );
}

/** The start and end offsets of the link around a position, or `null` outside a link. */
export function linkExtent(
  doc: ElRichTextDoc,
  position: ElRichTextPosition,
): ElRichTextSelection | null {
  const block = doc[position.block];
  const href = marksAt(doc, position).link;
  if (!block || !href) {
    return null;
  }
  const spans: { from: number; to: number; link: string | null }[] = [];
  let seen = 0;
  for (const item of block.runs) {
    spans.push({ from: seen, to: seen + item.text.length, link: item.link });
    seen += item.text.length;
  }
  let index = spans.findIndex(
    (span) =>
      span.link === href &&
      position.offset >= span.from &&
      position.offset <= span.to,
  );
  if (index === -1) {
    return null;
  }
  let first = index;
  while (first > 0 && spans[first - 1].link === href) {
    first--;
  }
  while (index < spans.length - 1 && spans[index + 1].link === href) {
    index++;
  }
  return {
    anchor: { block: position.block, offset: spans[first].from },
    focus: { block: position.block, offset: spans[index].to },
  };
}

/** Removes the text of the range and joins its first and last blocks. */
export function deleteRange(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
): { doc: ElRichTextDoc; position: ElRichTextPosition } {
  const { start, end } = orderedRange(selection);
  if (isCollapsed(selection)) {
    return { doc, position: start };
  }
  const first = doc[start.block];
  const last = doc[end.block];
  const [head] = splitRuns(first.runs, start.offset);
  const [, tail] = splitRuns(last.runs, end.offset);
  const joined: ElRichTextBlock = {
    type: first.type,
    runs: [...head, ...tail],
  };
  return {
    doc: normalizeDoc([
      ...doc.slice(0, start.block),
      joined,
      ...doc.slice(end.block + 1),
    ]),
    position: start,
  };
}

/** Types text at the selection with the given marks. */
export function insertText(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
  text: string,
  marks: ElRichTextMarks,
): { doc: ElRichTextDoc; selection: ElRichTextSelection } {
  return insertFragment(doc, selection, [
    {
      type: doc[orderedRange(selection).start.block]?.type ?? 'paragraph',
      runs: [run(text, marks)],
    },
  ]);
}

/**
 * Puts blocks at the selection, as paste does. The first block's runs join the block at
 * the caret and the last block takes the text after the caret.
 */
export function insertFragment(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
  fragment: ElRichTextDoc,
): { doc: ElRichTextDoc; selection: ElRichTextSelection } {
  const removed = deleteRange(doc, selection);
  const at = removed.position;
  const target = removed.doc[at.block];
  const [head, tail] = splitRuns(target.runs, at.offset);
  if (!fragment.length) {
    return { doc: removed.doc, selection: caret(at.block, at.offset) };
  }
  if (fragment.length === 1) {
    const inserted = fragment[0].runs;
    const length = inserted.reduce((sum, item) => sum + item.text.length, 0);
    const next = normalizeDoc([
      ...removed.doc.slice(0, at.block),
      { type: target.type, runs: [...head, ...inserted, ...tail] },
      ...removed.doc.slice(at.block + 1),
    ]);
    return { doc: next, selection: caret(at.block, at.offset + length) };
  }
  const lastFragment = fragment[fragment.length - 1];
  const middle = fragment.slice(1, -1);
  const lastLength = blockText(lastFragment).length;
  const blocks: ElRichTextBlock[] = [
    // An empty paragraph at the caret takes the type of the first pasted block.
    {
      type: head.length ? target.type : fragment[0].type,
      runs: [...head, ...fragment[0].runs],
    },
    ...middle,
    { type: lastFragment.type, runs: [...lastFragment.runs, ...tail] },
  ];
  const next = normalizeDoc([
    ...removed.doc.slice(0, at.block),
    ...blocks,
    ...removed.doc.slice(at.block + 1),
  ]);
  return {
    doc: next,
    selection: caret(at.block + fragment.length - 1, lastLength),
  };
}

/**
 * Enter: splits the block at the selection. On an empty list item it ends the list
 * instead, turning the item into a paragraph.
 */
export function splitBlock(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
): { doc: ElRichTextDoc; selection: ElRichTextSelection } {
  const removed = deleteRange(doc, selection);
  const at = removed.position;
  const target = removed.doc[at.block];
  if (target.type !== 'paragraph' && !blockText(target)) {
    const next = removed.doc.map((block, index) =>
      index === at.block ? { ...block, type: 'paragraph' as const } : block,
    );
    return { doc: next, selection: caret(at.block, 0) };
  }
  const [head, tail] = splitRuns(target.runs, at.offset);
  const next = [
    ...removed.doc.slice(0, at.block),
    { type: target.type, runs: normalizeRuns(head) },
    { type: target.type, runs: normalizeRuns(tail) },
    ...removed.doc.slice(at.block + 1),
  ];
  return { doc: next, selection: caret(at.block + 1, 0) };
}

/* ------------------------------------------------------------------ */
/* HTML out                                                            */
/* ------------------------------------------------------------------ */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function runsToHtml(runs: readonly ElRichTextRun[]): string {
  return runs
    .map((item) => {
      let html = escapeHtml(item.text.replace(/\u00a0/g, ' '));
      if (item.italic) {
        html = `<em>${html}</em>`;
      }
      if (item.bold) {
        html = `<strong>${html}</strong>`;
      }
      if (item.link) {
        html = `<a href="${escapeHtml(item.link)}">${html}</a>`;
      }
      return html;
    })
    .join('');
}

/** Groups neighbouring list items of one kind into lists. */
function groupBlocks(
  doc: ElRichTextDoc,
): { type: ElRichTextBlockType; blocks: ElRichTextBlock[] }[] {
  const groups: { type: ElRichTextBlockType; blocks: ElRichTextBlock[] }[] = [];
  for (const block of doc) {
    const last = groups[groups.length - 1];
    if (last && block.type !== 'paragraph' && last.type === block.type) {
      last.blocks.push(block);
    } else {
      groups.push({ type: block.type, blocks: [block] });
    }
  }
  return groups;
}

/** The document as HTML with `<p>`, `<ul>`, `<ol>`, `<li>`, `<strong>`, `<em>` and `<a href>` only. */
export function docToHtml(doc: ElRichTextDoc): string {
  if (isDocEmpty(doc)) {
    return '';
  }
  return groupBlocks(doc)
    .map((group) => {
      if (group.type === 'paragraph') {
        return group.blocks
          .map((block) => `<p>${runsToHtml(block.runs)}</p>`)
          .join('');
      }
      const tag = group.type === 'bullet' ? 'ul' : 'ol';
      const items = group.blocks
        .map((block) => `<li>${runsToHtml(block.runs)}</li>`)
        .join('');
      return `<${tag}>${items}</${tag}>`;
    })
    .join('');
}

/* ------------------------------------------------------------------ */
/* Markdown out and in                                                 */
/* ------------------------------------------------------------------ */

function escapeMarkdown(text: string): string {
  return text.replace(/([\\`*_[\]<>#])/g, '\\$1');
}

function runsToMarkdown(runs: readonly ElRichTextRun[]): string {
  return runs
    .map((item) => {
      // Emphasis markers cannot wrap leading or trailing spaces, so they stay outside.
      const text = item.text.replace(/\u00a0/g, ' ');
      const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(text) ?? ['', '', text, ''];
      let core = escapeMarkdown(match[2]);
      if (core) {
        if (item.italic) {
          core = `_${core}_`;
        }
        if (item.bold) {
          core = `**${core}**`;
        }
        if (item.link) {
          core = `[${core}](${item.link.replace(/[()\s]/g, encodeURIComponent)})`;
        }
      }
      return match[1] + core + match[3];
    })
    .join('');
}

/** The document as markdown: paragraphs, `-` and `1.` lists, `**bold**`, `_italic_` and links. */
export function docToMarkdown(doc: ElRichTextDoc): string {
  if (isDocEmpty(doc)) {
    return '';
  }
  return groupBlocks(doc)
    .map((group) => {
      if (group.type === 'paragraph') {
        return group.blocks
          .map((block) => runsToMarkdown(block.runs))
          .join('\n\n');
      }
      return group.blocks
        .map(
          (block, index) =>
            `${group.type === 'bullet' ? '-' : `${index + 1}.`} ${runsToMarkdown(block.runs)}`,
        )
        .join('\n');
    })
    .join('\n\n');
}

function inlineToRuns(
  nodes: readonly ElMarkdownInline[],
  marks: ElRichTextMarks = PLAIN,
): ElRichTextRun[] {
  const out: ElRichTextRun[] = [];
  for (const node of nodes) {
    switch (node.type) {
      case 'text':
      case 'code':
        out.push(run(node.text, marks));
        break;
      case 'break':
        out.push(run(' ', marks));
        break;
      case 'citation':
        out.push(run(node.text, marks));
        break;
      case 'strong':
        out.push(...inlineToRuns(node.children, { ...marks, bold: true }));
        break;
      case 'em':
        out.push(...inlineToRuns(node.children, { ...marks, italic: true }));
        break;
      case 'del':
        out.push(...inlineToRuns(node.children, marks));
        break;
      case 'link':
        out.push(...inlineToRuns(node.children, { ...marks, link: node.href }));
        break;
    }
  }
  return out;
}

function markdownBlocks(
  blocks: readonly ElMarkdownBlock[],
  listType: ElRichTextBlockType = 'paragraph',
): ElRichTextBlock[] {
  const out: ElRichTextBlock[] = [];
  for (const block of blocks) {
    switch (block.type) {
      case 'heading':
      case 'paragraph':
        out.push({ type: listType, runs: inlineToRuns(block.children) });
        break;
      case 'list':
        for (const item of block.items) {
          const type: ElRichTextBlockType = block.ordered
            ? 'ordered'
            : 'bullet';
          const inner = markdownBlocks(item.children, type);
          out.push(...(inner.length ? inner : [{ type, runs: [] }]));
        }
        break;
      case 'quote':
        out.push(...markdownBlocks(block.children, listType));
        break;
      case 'code':
        for (const line of block.code.split('\n')) {
          out.push({ type: listType, runs: [run(line)] });
        }
        break;
      case 'table':
        for (const row of [block.head, ...block.rows]) {
          out.push({
            type: listType,
            runs: row.flatMap((cell, index) => [
              ...(index ? [run(' | ')] : []),
              ...inlineToRuns(cell),
            ]),
          });
        }
        break;
      case 'rule':
        break;
    }
  }
  return out;
}

/** Reads markdown with the `el-markdown` parser. Headings, quotes and code become paragraphs. */
export function markdownToDoc(markdown: string): ElRichTextDoc {
  return normalizeDoc(markdownBlocks(parseMarkdown(markdown ?? '')));
}

/* ------------------------------------------------------------------ */
/* DOM in and out                                                      */
/* ------------------------------------------------------------------ */

/** Elements dropped with everything inside them. */
const DROPPED = new Set([
  'SCRIPT',
  'STYLE',
  'TEMPLATE',
  'NOSCRIPT',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'HEAD',
  'TITLE',
  'META',
  'LINK',
  'SVG',
  'MATH',
  'CANVAS',
  'VIDEO',
  'AUDIO',
  'IMG',
  'BUTTON',
  'SELECT',
  'INPUT',
  'TEXTAREA',
]);

/** Elements that start a new block. */
const BLOCKS = new Set([
  'P',
  'DIV',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'BLOCKQUOTE',
  'PRE',
  'SECTION',
  'ARTICLE',
  'HEADER',
  'FOOTER',
  'TR',
  'DT',
  'DD',
  'FIGCAPTION',
]);

/**
 * The part of a DOM node that `domToDoc` reads. Browser nodes fit it, and so does the tree
 * `parseHtml` builds, which never goes through the browser's HTML parser.
 */
export interface ElRichTextSourceNode {
  readonly nodeType: number;
  readonly textContent: string | null;
  readonly childNodes: {
    forEach(callback: (child: ElRichTextSourceNode) => void): void;
  };
  readonly tagName?: string;
  getAttribute?(name: string): string | null;
}

function elementMarks(
  element: ElRichTextSourceNode,
  marks: ElRichTextMarks,
): ElRichTextMarks {
  const tag = (element.tagName ?? '').toUpperCase();
  let next = marks;
  const style = element.getAttribute?.('style') ?? '';
  if (
    tag === 'B' ||
    tag === 'STRONG' ||
    /font-weight\s*:\s*(bold|[6-9]00)/i.test(style)
  ) {
    next = { ...next, bold: true };
  }
  if (tag === 'I' || tag === 'EM' || /font-style\s*:\s*italic/i.test(style)) {
    next = { ...next, italic: true };
  }
  if (tag === 'A') {
    const href = safeMarkdownUrl(element.getAttribute?.('href') ?? '');
    next = { ...next, link: href };
  }
  return next;
}

/**
 * Reads a DOM tree (the editor, or pasted HTML) into a document, keeping only what the
 * model knows. Whitespace runs collapse the way a browser shows them.
 */
export function domToDoc(
  root: ElRichTextSourceNode,
  options: { readonly editor?: boolean } = {},
): ElRichTextDoc {
  const blocks: ElRichTextBlock[] = [];
  let current: { type: ElRichTextBlockType; runs: ElRichTextRun[] } | null =
    null;

  const close = () => {
    if (current) {
      blocks.push(current);
      current = null;
    }
  };
  const open = (type: ElRichTextBlockType) => {
    close();
    current = { type, runs: [] };
  };

  const walk = (
    node: ElRichTextSourceNode,
    marks: ElRichTextMarks,
    listType: ElRichTextBlockType | null,
  ): void => {
    if (node.nodeType === 3) {
      // The editor's own text is kept as typed; pasted HTML collapses whitespace like a browser.
      const text = options.editor
        ? (node.textContent ?? '')
        : (node.textContent ?? '').replace(/[\t\n\r ]+/g, ' ');
      if (!current) {
        if (!text.trim()) {
          return;
        }
        open('paragraph');
      }
      current?.runs.push(run(text, marks));
      return;
    }
    if (node.nodeType !== 1) {
      return;
    }
    const element = node;
    const tag = (element.tagName ?? '').toUpperCase();
    if (DROPPED.has(tag)) {
      return;
    }
    if (tag === 'BR') {
      if (current && current.runs.length) {
        // A line break inside a block starts a new block of the same kind.
        open(current.type);
      }
      return;
    }
    if (tag === 'UL' || tag === 'OL') {
      close();
      const type = tag === 'UL' ? 'bullet' : 'ordered';
      element.childNodes.forEach((child) => walk(child, marks, type));
      close();
      return;
    }
    if (tag === 'LI') {
      open(listType ?? 'bullet');
      element.childNodes.forEach((child) => walk(child, marks, listType));
      close();
      return;
    }
    if (BLOCKS.has(tag)) {
      open(listType ?? 'paragraph');
      element.childNodes.forEach((child) => walk(child, marks, listType));
      close();
      return;
    }
    const inner = elementMarks(element, marks);
    element.childNodes.forEach((child) => walk(child, inner, listType));
  };

  root.childNodes.forEach((child) => walk(child, PLAIN, null));
  close();
  if (options.editor) {
    return normalizeDoc(blocks);
  }
  // Trim the spaces a browser would not show at the start and end of a block.
  const trimmed = blocks.map((block) => {
    const runs = [...block.runs];
    if (runs.length) {
      runs[0] = { ...runs[0], text: runs[0].text.replace(/^ +/, '') };
      const last = runs.length - 1;
      runs[last] = { ...runs[last], text: runs[last].text.replace(/ +$/, '') };
    }
    return { type: block.type, runs };
  });
  return normalizeDoc(trimmed);
}

/** Elements whose content is raw text up to their closing tag. */
const RAW_TEXT = new Set([
  'SCRIPT',
  'STYLE',
  'TEXTAREA',
  'TITLE',
  'NOSCRIPT',
  'IFRAME',
  'NOEMBED',
  'NOFRAMES',
  'XMP',
]);

/** Elements without a closing tag. */
const VOID = new Set([
  'AREA',
  'BASE',
  'BR',
  'COL',
  'EMBED',
  'HR',
  'IMG',
  'INPUT',
  'LINK',
  'META',
  'SOURCE',
  'TRACK',
  'WBR',
]);

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
};

function decodeEntities(text: string): string {
  return text.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
    (match, name: string) => {
      if (name[0] === '#') {
        const code =
          name[1] === 'x' || name[1] === 'X'
            ? parseInt(name.slice(2), 16)
            : parseInt(name.slice(1), 10);
        return code > 0 && code <= 0x10ffff
          ? String.fromCodePoint(code)
          : match;
      }
      return ENTITIES[name.toLowerCase()] ?? match;
    },
  );
}

interface ParsedElement extends ElRichTextSourceNode {
  readonly children: ElRichTextSourceNode[];
}

function textNode(text: string): ElRichTextSourceNode {
  return { nodeType: 3, textContent: text, childNodes: [] };
}

function elementNode(
  tag: string,
  attrs: Record<string, string>,
): ParsedElement {
  const children: ElRichTextSourceNode[] = [];
  return {
    nodeType: 1,
    tagName: tag,
    textContent: null,
    children,
    childNodes: children,
    getAttribute: (name) => attrs[name.toLowerCase()] ?? null,
  };
}

/**
 * A small HTML reader for pasted and passed-in HTML. It builds plain objects, never browser
 * nodes, so nothing in the input can run or load: `<script>` and `<style>` content is
 * skipped, and only the `href` and `style` attributes are read later. Works on the server.
 */
export function parseHtml(html: string): ElRichTextSourceNode {
  const root = elementNode('BODY', {});
  const stack: ParsedElement[] = [root];
  const top = () => stack[stack.length - 1];
  // Attributes are read as quoted strings or single other characters: no nested repeats, so
  // matching stays linear on any input.
  const tagPattern =
    /<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\?[^>]*>|<\/?([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
  const attrPattern =
    /([^\s/>"'=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*)))?/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = tagPattern.exec(html))) {
    if (match.index > last) {
      top().children.push(
        textNode(decodeEntities(html.slice(last, match.index))),
      );
    }
    last = tagPattern.lastIndex;
    const name = match[1]?.toUpperCase();
    if (!name) {
      continue; // A comment, doctype or processing instruction.
    }
    if (match[0][1] === '/') {
      const index = stack.map((element) => element.tagName).lastIndexOf(name);
      if (index > 0) {
        stack.length = index;
      }
      continue;
    }
    if (RAW_TEXT.has(name)) {
      // Skip everything up to the closing tag.
      const close = html.toLowerCase().indexOf(`</${name.toLowerCase()}`, last);
      const end = close === -1 ? html.length : html.indexOf('>', close);
      last = end === -1 ? html.length : end + 1;
      tagPattern.lastIndex = last;
      continue;
    }
    const attrs: Record<string, string> = {};
    let attr: RegExpExecArray | null;
    attrPattern.lastIndex = 0;
    while ((attr = attrPattern.exec(match[2] ?? ''))) {
      attrs[attr[1].toLowerCase()] = decodeEntities(
        attr[2] ?? attr[3] ?? attr[4] ?? '',
      );
    }
    // A new paragraph or list item closes an open one, as browsers do.
    if (name === 'P' || name === 'LI') {
      const open = stack.map((element) => element.tagName).lastIndexOf(name);
      const list = Math.max(
        stack.map((element) => element.tagName).lastIndexOf('UL'),
        stack.map((element) => element.tagName).lastIndexOf('OL'),
      );
      if (open > 0 && (name === 'P' || open > list)) {
        stack.length = open;
      }
    }
    const element = elementNode(name, attrs);
    top().children.push(element);
    if (!VOID.has(name) && !match[0].endsWith('/>')) {
      stack.push(element);
    }
  }
  if (last < html.length) {
    top().children.push(textNode(decodeEntities(html.slice(last))));
  }
  return root;
}

/** Reads limited HTML: the allowlist above, nothing else. */
export function htmlToDoc(html: string): ElRichTextDoc {
  return html ? domToDoc(parseHtml(html)) : emptyDoc();
}

/** Plain text: one paragraph per line. */
export function textToDoc(text: string): ElRichTextDoc {
  const lines = (text ?? '').replace(/\r\n?/g, '\n').split('\n');
  return normalizeDoc(
    lines.map((line) => ({ type: 'paragraph', runs: [run(line)] })),
  );
}

/** Builds the editor DOM for a document: one `<p>` or `<li>` per block. */
export function renderDoc(
  doc: ElRichTextDoc,
  target: Document,
): DocumentFragment {
  const fragment = target.createDocumentFragment();
  for (const group of groupBlocks(doc)) {
    const parent =
      group.type === 'paragraph'
        ? fragment
        : fragment.appendChild(
            target.createElement(group.type === 'bullet' ? 'ul' : 'ol'),
          );
    for (const block of group.blocks) {
      const element = target.createElement(
        group.type === 'paragraph' ? 'p' : 'li',
      );
      for (const item of block.runs) {
        let node: Node = target.createTextNode(item.text);
        if (item.italic) {
          const em = target.createElement('em');
          em.appendChild(node);
          node = em;
        }
        if (item.bold) {
          const strong = target.createElement('strong');
          strong.appendChild(node);
          node = strong;
        }
        if (item.link) {
          const anchor = target.createElement('a');
          anchor.setAttribute('href', item.link);
          anchor.appendChild(node);
          node = anchor;
        }
        element.appendChild(node);
      }
      if (!block.runs.length) {
        element.appendChild(target.createElement('br'));
      }
      parent.appendChild(element);
    }
  }
  return fragment;
}

/** The `<p>` and `<li>` elements of the editor, in block order. */
export function blockElements(root: Element): Element[] {
  return Array.from(
    root.querySelectorAll(':scope > p, :scope > ul > li, :scope > ol > li'),
  );
}

/** The model position of a DOM point inside the editor, or `null` outside a block. */
export function domToPosition(
  root: Element,
  node: Node,
  offset: number,
): ElRichTextPosition | null {
  const elements = blockElements(root);
  if (!elements.length) {
    return null;
  }
  const index = elements.findIndex(
    (element) => element === node || element.contains(node),
  );
  if (index === -1) {
    // A point between blocks, such as the editor itself: the block after it, or the end.
    const child = node === root ? root.childNodes[offset] : null;
    const next = child
      ? elements.findIndex(
          (element) => element === child || child.contains(element),
        )
      : -1;
    if (next !== -1) {
      return { block: next, offset: 0 };
    }
    const last = elements.length - 1;
    return { block: last, offset: (elements[last].textContent ?? '').length };
  }
  const range = root.ownerDocument.createRange();
  range.setStart(elements[index], 0);
  range.setEnd(node, offset);
  return { block: index, offset: range.toString().length };
}

/** The DOM point for a model position, for restoring the caret after a render. */
export function positionToDom(
  root: Element,
  position: ElRichTextPosition,
): { node: Node; offset: number } | null {
  const element = blockElements(root)[position.block];
  if (!element) {
    return null;
  }
  const walker = element.ownerDocument.createTreeWalker(element, 4);
  let text = walker.nextNode();
  let count = 0;
  let last: Node | null = null;
  while (text) {
    const length = (text.textContent ?? '').length;
    if (position.offset <= count + length) {
      return { node: text, offset: position.offset - count };
    }
    count += length;
    last = text;
    text = walker.nextNode();
  }
  return last
    ? { node: last, offset: (last.textContent ?? '').length }
    : { node: element, offset: 0 };
}
