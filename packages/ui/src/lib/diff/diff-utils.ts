/**
 * Line and word diffs for `el-diff`, written from scratch: Myers' O(ND) algorithm on the
 * part between the common prefix and suffix, a cap on the edit distance that falls back to
 * "all removed, all added" for very different inputs, and a reader for unified diffs.
 */

export type ElDiffOp = 'equal' | 'delete' | 'insert';

export interface ElDiffEdit<T> {
  readonly op: ElDiffOp;
  readonly item: T;
}

/** Above this many edits the middle part is reported as removed and added in full. */
export const EL_DIFF_MAX_EDITS = 2000;

/**
 * The shortest edit script from `a` to `b`, as a list of kept, removed and added items.
 * Items are compared with `===`.
 */
export function diffSequences<T>(
  a: readonly T[],
  b: readonly T[],
  maxEdits = EL_DIFF_MAX_EDITS,
): ElDiffEdit<T>[] {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) {
    start++;
  }
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const head = a
    .slice(0, start)
    .map((item) => ({ op: 'equal' as const, item }));
  const tail = a.slice(endA).map((item) => ({ op: 'equal' as const, item }));
  const middle = myers(a.slice(start, endA), b.slice(start, endB), maxEdits);
  return [...head, ...middle, ...tail];
}

function myers<T>(
  a: readonly T[],
  b: readonly T[],
  maxEdits: number,
): ElDiffEdit<T>[] {
  const n = a.length;
  const m = b.length;
  if (n === 0) {
    return b.map((item) => ({ op: 'insert', item }));
  }
  if (m === 0) {
    return a.map((item) => ({ op: 'delete', item }));
  }
  const max = Math.min(n + m, maxEdits);
  const offset = max + 1;
  const v = new Int32Array(2 * max + 3);
  // Each frontier only needs diagonals -d..d, so the saved copies grow with d, not with max.
  const trace: Int32Array[] = [];
  let found = -1;
  for (let d = 0; d <= max; d++) {
    trace.push(v.slice(offset - d - 1, offset + d + 2));
    for (let k = -d; k <= d; k += 2) {
      let x =
        k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])
          ? v[offset + k + 1]
          : v[offset + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }
      v[offset + k] = x;
      if (x >= n && y >= m) {
        found = d;
        break;
      }
    }
    if (found !== -1) {
      break;
    }
  }
  if (found === -1) {
    return [
      ...a.map((item) => ({ op: 'delete' as const, item })),
      ...b.map((item) => ({ op: 'insert' as const, item })),
    ];
  }
  // Walk back through the saved frontiers to recover the path.
  const edits: ElDiffEdit<T>[] = [];
  let x = n;
  let y = m;
  for (let d = found; d > 0; d--) {
    const frontier = trace[d];
    // Index of diagonal k in the saved slice, which starts at diagonal -d-1.
    const at = (diagonal: number) => frontier[diagonal + d + 1];
    const k = x - y;
    const down = k === -d || (k !== d && at(k - 1) < at(k + 1));
    const prevK = down ? k + 1 : k - 1;
    const prevX = at(prevK);
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      edits.push({ op: 'equal', item: a[x - 1] });
      x--;
      y--;
    }
    if (down) {
      edits.push({ op: 'insert', item: b[y - 1] });
      y--;
    } else {
      edits.push({ op: 'delete', item: a[x - 1] });
      x--;
    }
  }
  while (x > 0 && y > 0) {
    edits.push({ op: 'equal', item: a[x - 1] });
    x--;
    y--;
  }
  return edits.reverse();
}

/** Splits text into lines, without a trailing empty line for a final newline. */
export function splitLines(text: string): string[] {
  if (!text) {
    return [];
  }
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  if (lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

/** A character range of a line that changed, for word-level highlights. */
export interface ElDiffRange {
  readonly start: number;
  readonly end: number;
}

/** Words, runs of spaces and single punctuation marks. */
function words(text: string): string[] {
  return text.match(/[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}_\s]/gu) ?? [];
}

/**
 * The changed character ranges of a removed and an added line, word by word. When almost
 * nothing is shared the lines are unrelated, and the result marks nothing (the whole line
 * already shows as changed).
 */
export function wordRanges(
  before: string,
  after: string,
): { before: ElDiffRange[]; after: ElDiffRange[] } {
  const edits = diffSequences(words(before), words(after), 400);
  const ranges = { before: [] as ElDiffRange[], after: [] as ElDiffRange[] };
  let posA = 0;
  let posB = 0;
  let shared = 0;
  const push = (list: ElDiffRange[], start: number, end: number) => {
    const last = list[list.length - 1];
    if (last && last.end === start) {
      list[list.length - 1] = { start: last.start, end };
    } else {
      list.push({ start, end });
    }
  };
  for (const edit of edits) {
    const length = edit.item.length;
    if (edit.op === 'equal') {
      if (edit.item.trim()) {
        shared += length;
      }
      posA += length;
      posB += length;
    } else if (edit.op === 'delete') {
      push(ranges.before, posA, posA + length);
      posA += length;
    } else {
      push(ranges.after, posB, posB + length);
      posB += length;
    }
  }
  const longest = Math.max(before.trim().length, after.trim().length, 1);
  if (shared / longest < 0.3) {
    return { before: [], after: [] };
  }
  return ranges;
}

/** One row of a diff, before any collapsing. */
export interface ElDiffLine {
  readonly type: 'context' | 'delete' | 'insert';
  readonly text: string;
  /** Line number in the old text, or `null` for an added line. */
  readonly oldNumber: number | null;
  /** Line number in the new text, or `null` for a removed line. */
  readonly newNumber: number | null;
  /** Word-level changes inside the line. */
  readonly ranges: readonly ElDiffRange[];
}

/** A gap in a unified diff: lines the patch does not include. */
export interface ElDiffGap {
  readonly type: 'gap';
  readonly oldNumber: number;
  readonly newNumber: number;
  /** The last skipped line of the new text. */
  readonly newEnd: number;
}

export type ElDiffEntry = ElDiffLine | ElDiffGap;

/** Pairs neighbouring removed and added lines, one to one, and adds word ranges to them. */
function addWordRanges(lines: ElDiffEntry[]): ElDiffEntry[] {
  const out = [...lines];
  let index = 0;
  while (index < out.length) {
    if (out[index].type !== 'delete') {
      index++;
      continue;
    }
    let delEnd = index;
    while (delEnd < out.length && out[delEnd].type === 'delete') {
      delEnd++;
    }
    let insEnd = delEnd;
    while (insEnd < out.length && out[insEnd].type === 'insert') {
      insEnd++;
    }
    const pairs = Math.min(delEnd - index, insEnd - delEnd);
    for (let p = 0; p < pairs; p++) {
      const removed = out[index + p] as ElDiffLine;
      const added = out[delEnd + p] as ElDiffLine;
      const ranges = wordRanges(removed.text, added.text);
      out[index + p] = { ...removed, ranges: ranges.before };
      out[delEnd + p] = { ...added, ranges: ranges.after };
    }
    index = insEnd;
  }
  return out;
}

/** The line diff of two texts, with word ranges on changed lines. */
export function diffLines(before: string, after: string): ElDiffLine[] {
  const edits = diffSequences(splitLines(before), splitLines(after));
  let oldNumber = 0;
  let newNumber = 0;
  const lines: ElDiffLine[] = edits.map((edit) => {
    if (edit.op === 'equal') {
      oldNumber++;
      newNumber++;
      return {
        type: 'context',
        text: edit.item,
        oldNumber,
        newNumber,
        ranges: [],
      };
    }
    if (edit.op === 'delete') {
      oldNumber++;
      return {
        type: 'delete',
        text: edit.item,
        oldNumber,
        newNumber: null,
        ranges: [],
      };
    }
    newNumber++;
    return {
      type: 'insert',
      text: edit.item,
      oldNumber: null,
      newNumber,
      ranges: [],
    };
  });
  return addWordRanges(lines) as ElDiffLine[];
}

/** A unified diff read back into lines, with a gap before each hunk that skips lines. */
export interface ElParsedPatch {
  readonly oldName: string;
  readonly newName: string;
  readonly entries: ElDiffEntry[];
}

/**
 * Reads a unified diff (`git diff`, `diff -u`) for one file: the `---` / `+++` names and
 * the `@@ -a,b +c,d @@` hunks. Lines before the first hunk and `\ No newline` notes are
 * skipped.
 */
export function parseUnifiedDiff(patch: string): ElParsedPatch {
  const entries: ElDiffEntry[] = [];
  let oldName = '';
  let newName = '';
  let oldNumber = 0;
  let newNumber = 0;
  let inHunk = false;
  for (const line of splitLines(patch)) {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (hunk) {
      const nextOld = Number(hunk[1]);
      const nextNew = Number(hunk[2]);
      // A hunk that starts after line 1, or after the end of the last one, skips lines.
      if (nextOld > oldNumber + 1 || nextNew > newNumber + 1) {
        entries.push({
          type: 'gap',
          oldNumber: oldNumber + 1,
          newNumber: newNumber + 1,
          newEnd: nextNew - 1,
        });
      }
      oldNumber = Math.max(nextOld - 1, 0);
      newNumber = Math.max(nextNew - 1, 0);
      inHunk = true;
      continue;
    }
    if (!inHunk) {
      if (line.startsWith('--- ')) {
        oldName = line.slice(4).replace(/^a\//, '').split('\t')[0];
      } else if (line.startsWith('+++ ')) {
        newName = line.slice(4).replace(/^b\//, '').split('\t')[0];
      }
      continue;
    }
    const sign = line[0];
    const text = line.slice(1);
    if (sign === '+') {
      newNumber++;
      entries.push({
        type: 'insert',
        text,
        oldNumber: null,
        newNumber,
        ranges: [],
      });
    } else if (sign === '-') {
      oldNumber++;
      entries.push({
        type: 'delete',
        text,
        oldNumber,
        newNumber: null,
        ranges: [],
      });
    } else if (sign === ' ' || line === '') {
      oldNumber++;
      newNumber++;
      entries.push({ type: 'context', text, oldNumber, newNumber, ranges: [] });
    } else if (line.startsWith('diff ') || line.startsWith('--- ')) {
      // The start of another file: this reader handles one.
      break;
    }
  }
  return { oldName, newName, entries: addWordRanges(entries) };
}
