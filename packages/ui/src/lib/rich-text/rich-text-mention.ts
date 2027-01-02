/** Mention tokens in an `el-rich-text` document: finding the query, inserting and deleting whole tokens. Needs no DOM. */
import { findMentionQuery, type ElMentionQuery } from '../mentions/mentions-utils';
import { insertFragment, marksAt } from './rich-text-edit';
import {
  blockText,
  isCollapsed,
  run,
  type ElRichTextDoc,
  type ElRichTextPosition,
  type ElRichTextSelection,
} from './rich-text-model';

/** A trigger and the text typed after it, in block `block`. */
export interface RichTextMentionMatch {
  readonly block: number;
  readonly query: ElMentionQuery;
}

/** Where each mention token of a block starts and ends, as text offsets. */
function mentionSpans(doc: ElRichTextDoc, block: number): { from: number; to: number }[] {
  const spans: { from: number; to: number }[] = [];
  let seen = 0;
  for (const item of doc[block]?.runs ?? []) {
    const end = seen + item.text.length;
    if (item.mention !== undefined) {
      spans.push({ from: seen, to: end });
    }
    seen = end;
  }
  return spans;
}

/**
 * The trigger and query right before a collapsed caret, or `null`. A trigger inside a
 * mention token does not count, so a picked `@Ada` does not open the list again.
 */
export function mentionQueryAt(
  doc: ElRichTextDoc,
  selection: ElRichTextSelection,
  triggers: readonly string[],
): RichTextMentionMatch | null {
  if (!isCollapsed(selection) || !triggers.length) {
    return null;
  }
  const { block, offset } = selection.focus;
  const target = doc[block];
  if (!target) {
    return null;
  }
  const query = findMentionQuery(blockText(target), offset, triggers);
  if (!query) {
    return null;
  }
  const inside = mentionSpans(doc, block).some(
    (span) => query.start < span.to && query.end > span.from,
  );
  return inside ? null : { block, query };
}

/**
 * The token that Backspace (`backward`) or Delete (`forward`) at a collapsed caret would
 * reach, as a selection over all of it; `null` when the next character is not in a token.
 */
export function mentionBeside(
  doc: ElRichTextDoc,
  position: ElRichTextPosition,
  direction: 'backward' | 'forward',
): ElRichTextSelection | null {
  const { block, offset } = position;
  const span = mentionSpans(doc, block).find((item) =>
    direction === 'backward'
      ? offset > item.from && offset <= item.to
      : offset >= item.from && offset < item.to,
  );
  return span
    ? { anchor: { block, offset: span.from }, focus: { block, offset: span.to } }
    : null;
}

/**
 * Puts a token with `text` and `id` in place of the trigger and query, followed by one
 * space unless one follows already, and puts the caret after that space. The token takes
 * the bold and italic of the trigger, never its link.
 */
export function insertMentionToken(
  doc: ElRichTextDoc,
  match: RichTextMentionMatch,
  id: string,
  text: string,
): { doc: ElRichTextDoc; selection: ElRichTextSelection } {
  const { block, query } = match;
  const marks = marksAt(doc, { block, offset: query.start + 1 });
  const after = blockText(doc[block]).slice(query.end);
  const token = { ...run(text, { bold: marks.bold, italic: marks.italic }), mention: id };
  const runs = after.startsWith(' ') ? [token] : [token, run(' ', { bold: marks.bold, italic: marks.italic })];
  const result = insertFragment(
    doc,
    { anchor: { block, offset: query.start }, focus: { block, offset: query.end } },
    [{ type: doc[block].type, runs }],
  );
  const end = query.start + text.length + 1;
  return { doc: result.doc, selection: { anchor: { block, offset: end }, focus: { block, offset: end } } };
}

/** Ids of the tokens in the document, in order, each once. */
export function mentionIds(doc: ElRichTextDoc): string[] {
  const ids: string[] = [];
  for (const block of doc) {
    for (const item of block.runs) {
      if (item.mention !== undefined && !ids.includes(item.mention)) {
        ids.push(item.mention);
      }
    }
  }
  return ids;
}
