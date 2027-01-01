/** Editing commands of `el-rich-text`: plain functions from a document and a selection to a new document. */
import {
  type ElRichTextBlock,
  type ElRichTextBlockType,
  type ElRichTextDoc,
  type ElRichTextMark,
  type ElRichTextMarks,
  type ElRichTextPosition,
  type ElRichTextRun,
  type ElRichTextSelection,
  PLAIN,
  blockText,
  caret,
  isCollapsed,
  normalizeDoc,
  normalizeRuns,
  orderedRange,
  run,
} from './rich-text-model';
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
