type Op = { kind: ' ' | '-' | '+'; line: string; a: number; b: number };

/**
 * Line diff of `before` and `after` in unified format, with `context` unchanged
 * lines around each change. Returns an empty string when the texts are equal.
 */
export function unifiedDiff(
  before: string,
  after: string,
  labels: { before: string; after: string },
  context = 3,
): string {
  if (before === after) {
    return '';
  }
  const a = splitLines(before);
  const b = splitLines(after);
  const ops = diffLines(a, b);

  const hunks: Op[][] = [];
  let current: Op[] = [];
  let lastChange = -Infinity;
  ops.forEach((op, index) => {
    if (op.kind === ' ') {
      return;
    }
    const start = Math.max(0, index - context);
    if (current.length > 0 && start <= lastChange + context + 1) {
      for (let i = lastChange + 1; i <= index; i++) {
        current.push(ops[i]);
      }
    } else {
      if (current.length > 0) {
        hunks.push(closeHunk(current, ops, lastChange, context));
      }
      current = ops.slice(start, index + 1);
    }
    lastChange = index;
  });
  if (current.length > 0) {
    hunks.push(closeHunk(current, ops, lastChange, context));
  }

  const out = [`--- ${labels.before}`, `+++ ${labels.after}`];
  for (const hunk of hunks) {
    const first = hunk[0];
    const aCount = hunk.filter((op) => op.kind !== '+').length;
    const bCount = hunk.filter((op) => op.kind !== '-').length;
    out.push(`@@ -${first.a + 1},${aCount} +${first.b + 1},${bCount} @@`);
    for (const op of hunk) {
      out.push(`${op.kind}${op.line}`);
    }
  }
  return out.join('\n');
}

function closeHunk(
  hunk: Op[],
  ops: Op[],
  lastChange: number,
  context: number,
): Op[] {
  const end = Math.min(ops.length - 1, lastChange + context);
  for (let i = lastChange + 1; i <= end; i++) {
    hunk.push(ops[i]);
  }
  return hunk;
}

function splitLines(text: string): string[] {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  if (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

/** Longest common subsequence diff. `a` and `b` positions are 0-based. */
function diffLines(a: string[], b: string[]): Op[] {
  // Trim the shared start and end so the table stays small.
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

  const midA = a.slice(start, endA);
  const midB = b.slice(start, endB);
  const n = midA.length;
  const m = midB.length;
  const table: Uint32Array[] = Array.from(
    { length: n + 1 },
    () => new Uint32Array(m + 1),
  );
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      table[i][j] =
        midA[i] === midB[j]
          ? table[i + 1][j + 1] + 1
          : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }

  const ops: Op[] = [];
  for (let i = 0; i < start; i++) {
    ops.push({ kind: ' ', line: a[i], a: i, b: i });
  }
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && midA[i] === midB[j]) {
      ops.push({ kind: ' ', line: midA[i], a: start + i, b: start + j });
      i++;
      j++;
    } else if (i < n && (j === m || table[i + 1][j] >= table[i][j + 1])) {
      ops.push({ kind: '-', line: midA[i], a: start + i, b: start + j });
      i++;
    } else {
      ops.push({ kind: '+', line: midB[j], a: start + i, b: start + j });
      j++;
    }
  }
  for (let k = 0; k < a.length - endA; k++) {
    ops.push({ kind: ' ', line: a[endA + k], a: endA + k, b: endB + k });
  }
  return ops;
}
