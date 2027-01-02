/**
 * The document model of `el-rich-text`: a list of blocks (paragraphs and list items), each
 * a list of text runs with marks. Commands are plain functions that take a document and a
 * selection and return a new document, so undo keeps old documents as they are.
 *
 * HTML goes in and out through an allowlist: paragraphs, list items, bold, italic,
 * links with `http:`, `https:`, `mailto:` or relative URLs, and mention tokens
 * (`<span data-mention="id">`). Everything else (scripts, styles, images, other
 * attributes) is dropped or kept as plain text.
 *
 * The pieces: this file (types, positions, selections), `rich-text-edit.ts` (commands),
 * `rich-text-output.ts` (HTML and markdown out), `rich-text-input.ts` (markdown and DOM
 * nodes in), `rich-text-html.ts` (HTML in), `rich-text-dom.ts` (the editor DOM) and
 * `rich-text-mention.ts` (mention tokens).
 *
 * The component has its own pieces: `rich-text-state.ts` (document, selection, undo and
 * `value`), `rich-text-commands.ts` (toolbar commands and editing events),
 * `rich-text-view.ts` (the editable element), `rich-text-link.ts` (the link form),
 * `rich-text-history.ts` (undo steps), `rich-text-tools.ts` (buttons and shortcuts) and
 * `rich-text-mentions.ts` (the mention list).
 */

export type ElRichTextBlockType = 'paragraph' | 'bullet' | 'ordered';
export type ElRichTextMark = 'bold' | 'italic';

export interface ElRichTextRun {
  readonly text: string;
  readonly bold: boolean;
  readonly italic: boolean;
  /** The link URL, or `null`. */
  readonly link: string | null;
  /** Id of the mentioned option when the run is a mention: one token, typed over as a whole. */
  readonly mention?: string;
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

export const PLAIN: ElRichTextMarks = {
  bold: false,
  italic: false,
  link: null,
};

export function emptyDoc(): ElRichTextDoc {
  return [{ type: 'paragraph', runs: [] }];
}

export function run(
  text: string,
  marks: Partial<ElRichTextMarks> = {},
): ElRichTextRun {
  return { text, ...PLAIN, ...marks };
}

export function sameMarks(a: ElRichTextMarks, b: ElRichTextMarks): boolean {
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
    if (last && sameMarks(last, item) && last.mention === item.mention) {
      out[out.length - 1] = { ...last, text: last.text + item.text };
    } else {
      out.push(item);
    }
  }
  return out;
}

export function normalizeDoc(doc: readonly ElRichTextBlock[]): ElRichTextDoc {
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
