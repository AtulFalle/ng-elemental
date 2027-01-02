/** Markdown and DOM nodes read into an `el-rich-text` document, through the allowlist. */
import {
  parseMarkdown,
  safeMarkdownUrl,
  type ElMarkdownBlock,
  type ElMarkdownInline,
} from '../markdown/markdown-parse';
import {
  type ElRichTextBlock,
  type ElRichTextBlockType,
  type ElRichTextDoc,
  type ElRichTextMarks,
  type ElRichTextRun,
  PLAIN,
  normalizeDoc,
  run,
} from './rich-text-model';

/** How `docToMarkdown` writes a mention's id: `[@Ada](#mention:id)`, a link any viewer shows as its text. */
const MENTION_HREF = '#mention:';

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
        if (node.href.startsWith(MENTION_HREF)) {
          const id = decodeURIComponent(node.href.slice(MENTION_HREF.length));
          out.push(...inlineToRuns(node.children, marks).map((item) => ({ ...item, mention: id })));
        } else {
          out.push(...inlineToRuns(node.children, { ...marks, link: node.href }));
        }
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
    mention?: string,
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
      const item = run(text, marks);
      current?.runs.push(mention === undefined ? item : { ...item, mention });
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
    // A mention token, from the editor or from HTML it wrote: `<span data-mention="id">`.
    const id = tag === 'SPAN' ? element.getAttribute?.('data-mention') : null;
    element.childNodes.forEach((child) => walk(child, inner, listType, id || mention));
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
