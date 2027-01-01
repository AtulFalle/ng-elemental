import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import {
  splitCodeLines,
  type ElCodeHighlighter,
  type ElCodeToken,
} from '../code-block/code-block';
import {
  diffLines,
  parseUnifiedDiff,
  splitLines,
  type ElDiffEntry,
  type ElDiffLine,
  type ElDiffRange,
} from './diff-utils';

export type ElDiffView = 'unified' | 'split';

export {
  diffLines,
  diffSequences,
  parseUnifiedDiff,
  wordRanges,
  type ElDiffEdit,
  type ElDiffEntry,
  type ElDiffGap,
  type ElDiffLine,
  type ElDiffRange,
  type ElParsedPatch,
} from './diff-utils';

/** A piece of a line: text with its highlighter colour and whether it changed. */
interface ElDiffPiece {
  readonly text: string;
  readonly kind: string | null;
  readonly changed: boolean;
}

interface ElDiffLineRow {
  readonly kind: 'line';
  readonly key: string;
  readonly line: ElDiffLine;
  readonly pieces: readonly ElDiffPiece[];
}

interface ElDiffFoldRow {
  readonly kind: 'fold';
  readonly key: string;
  /** Index of the first hidden entry, used to expand the fold. */
  readonly start: number;
  /** Hidden lines, or `null` for a gap in a patch whose length is not known. */
  readonly count: number | null;
  readonly oldStart: number;
  readonly newStart: number;
  /** For a patch gap: the last skipped line of the new text. */
  readonly newEnd: number;
}

type ElDiffRow = ElDiffLineRow | ElDiffFoldRow;

interface ElDiffSplitRow {
  readonly key: string;
  readonly fold: ElDiffFoldRow | null;
  readonly left: ElDiffLineRow | null;
  readonly right: ElDiffLineRow | null;
}

/** Cuts highlighter tokens at the word ranges, so both colours and changes show. */
function toPieces(
  tokens: readonly ElCodeToken[],
  ranges: readonly ElDiffRange[],
): ElDiffPiece[] {
  const cuts = new Set<number>();
  for (const range of ranges) {
    cuts.add(range.start);
    cuts.add(range.end);
  }
  const changedAt = (position: number) =>
    ranges.some((range) => position >= range.start && position < range.end);
  const pieces: ElDiffPiece[] = [];
  let position = 0;
  for (const token of tokens) {
    let rest = token.text;
    while (rest) {
      let length = rest.length;
      for (const cut of cuts) {
        if (cut > position && cut < position + length) {
          length = cut - position;
        }
      }
      const text = rest.slice(0, length);
      const piece = {
        text,
        kind: token.kind ?? null,
        changed: changedAt(position),
      };
      const last = pieces[pieces.length - 1];
      if (last && last.kind === piece.kind && last.changed === piece.changed) {
        pieces[pieces.length - 1] = { ...last, text: last.text + text };
      } else {
        pieces.push(piece);
      }
      position += length;
      rest = rest.slice(length);
    }
  }
  return pieces;
}

@Component({
  selector: 'el-diff',
  templateUrl: './diff.html',
  styleUrl: './diff.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-diff',
    '[class.el-diff--split]': 'view() === "split"',
    '[class.el-diff--unified]': 'view() === "unified"',
  },
})
export class ElDiff {
  /** The old text. Ignored when `patch` is set. */
  readonly before = input('');
  /** The new text. Ignored when `patch` is set. */
  readonly after = input('');
  /** A unified diff for one file, as `git diff` prints it. Used instead of `before` and `after`. */
  readonly patch = input('');
  /** `unified`: one column with removed lines above added ones. `split`: old and new side by side. */
  readonly view = input<ElDiffView>('unified');
  /** Unchanged lines shown around each change. Longer unchanged runs fold. */
  readonly context = input(3, { transform: numberAttribute });
  /** Shown in the header. With `patch`, defaults to the file name in the patch. */
  readonly filename = input('');
  readonly language = input('');
  /** The same highlighter `el-code-block` takes. Whole texts are highlighted, then split into lines. */
  readonly highlighter = input<ElCodeHighlighter | null>(null);
  /** Names the table. Defaults to "Changes to <filename>" or "Changes". */
  readonly ariaLabel = input('');

  private readonly injector = inject(Injector);
  private readonly scrollRef = viewChild<ElementRef<HTMLElement>>('scroll');

  /** Folds the reader opened, by the index of their first hidden entry. */
  protected readonly expanded = signal<ReadonlySet<number>>(new Set());

  private readonly parsedPatch = computed(() =>
    this.patch() ? parseUnifiedDiff(this.patch()) : null,
  );

  protected readonly entries = computed((): readonly ElDiffEntry[] => {
    const patch = this.parsedPatch();
    return patch ? patch.entries : diffLines(this.before(), this.after());
  });

  protected readonly name = computed(
    () => this.filename() || this.parsedPatch()?.newName || '',
  );

  protected readonly label = computed(
    () =>
      this.ariaLabel() ||
      (this.name() ? `Changes to ${this.name()}` : 'Changes'),
  );

  protected readonly added = computed(
    () => this.entries().filter((entry) => entry.type === 'insert').length,
  );
  protected readonly removed = computed(
    () => this.entries().filter((entry) => entry.type === 'delete').length,
  );

  protected readonly summary = computed(() => {
    const added = this.added();
    const removed = this.removed();
    return `${added} ${added === 1 ? 'line' : 'lines'} added, ${removed} removed`;
  });

  /** Highlighted lines of the old and new texts, by line number minus one. */
  private readonly highlighted = computed(() => {
    const highlight = this.highlighter();
    if (!highlight || this.patch()) {
      return null;
    }
    const language = this.language();
    return {
      old: splitCodeLines(highlight(this.before(), language)),
      new: splitCodeLines(highlight(this.after(), language)),
    };
  });

  private tokensFor(line: ElDiffLine): readonly ElCodeToken[] {
    const highlighted = this.highlighted();
    if (highlighted) {
      const tokens =
        line.type === 'delete'
          ? highlighted.old[(line.oldNumber ?? 1) - 1]
          : highlighted.new[(line.newNumber ?? 1) - 1];
      if (tokens) {
        return tokens;
      }
    }
    const highlight = this.highlighter();
    if (highlight && this.patch()) {
      return splitCodeLines(highlight(line.text, this.language()))[0] ?? [];
    }
    return [{ text: line.text }];
  }

  protected readonly rows = computed((): readonly ElDiffRow[] => {
    const entries = this.entries();
    const context = Math.max(0, this.context());
    const open = this.expanded();
    const rows: ElDiffRow[] = [];
    const lineRow = (line: ElDiffLine, index: number): ElDiffLineRow => ({
      kind: 'line',
      key: `l${index}`,
      line,
      pieces: toPieces(this.tokensFor(line), line.ranges),
    });
    let index = 0;
    while (index < entries.length) {
      const entry = entries[index];
      if (entry.type === 'gap') {
        rows.push({
          kind: 'fold',
          key: `g${index}`,
          start: index,
          count: null,
          oldStart: entry.oldNumber,
          newStart: entry.newNumber,
          newEnd: entry.newEnd,
        });
        index++;
        continue;
      }
      if (entry.type !== 'context') {
        rows.push(lineRow(entry, index));
        index++;
        continue;
      }
      let end = index;
      while (end < entries.length && entries[end].type === 'context') {
        end++;
      }
      const first = index === 0;
      const last = end === entries.length;
      const keepStart = first ? 0 : context;
      const keepEnd = last ? 0 : context;
      const hidden = end - index - keepStart - keepEnd;
      if (hidden <= 1 || open.has(index + keepStart)) {
        for (let i = index; i < end; i++) {
          rows.push(lineRow(entries[i] as ElDiffLine, i));
        }
      } else {
        for (let i = index; i < index + keepStart; i++) {
          rows.push(lineRow(entries[i] as ElDiffLine, i));
        }
        const firstHidden = entries[index + keepStart] as ElDiffLine;
        rows.push({
          kind: 'fold',
          key: `f${index + keepStart}`,
          start: index + keepStart,
          count: hidden,
          oldStart: firstHidden.oldNumber ?? 0,
          newStart: firstHidden.newNumber ?? 0,
          newEnd: (firstHidden.newNumber ?? 0) + hidden - 1,
        });
        for (let i = end - keepEnd; i < end; i++) {
          rows.push(lineRow(entries[i] as ElDiffLine, i));
        }
      }
      index = end;
    }
    return rows;
  });

  /** The rows side by side: removed lines on the left facing the added lines they replace. */
  protected readonly splitRows = computed((): readonly ElDiffSplitRow[] => {
    const rows = this.rows();
    const out: ElDiffSplitRow[] = [];
    let index = 0;
    while (index < rows.length) {
      const row = rows[index];
      if (row.kind === 'fold') {
        out.push({ key: row.key, fold: row, left: null, right: null });
        index++;
        continue;
      }
      if (row.line.type === 'context') {
        out.push({ key: row.key, fold: null, left: row, right: row });
        index++;
        continue;
      }
      const removed: ElDiffLineRow[] = [];
      const added: ElDiffLineRow[] = [];
      while (index < rows.length) {
        const next = rows[index];
        if (next.kind !== 'line' || next.line.type === 'context') {
          break;
        }
        if (next.line.type === 'delete') {
          if (added.length) {
            break;
          }
          removed.push(next);
        } else {
          added.push(next);
        }
        index++;
      }
      const count = Math.max(removed.length, added.length);
      for (let i = 0; i < count; i++) {
        out.push({
          key: (removed[i] ?? added[i]).key + (added[i]?.key ?? ''),
          fold: null,
          left: removed[i] ?? null,
          right: added[i] ?? null,
        });
      }
    }
    return out;
  });

  protected readonly unchanged = computed(
    () => this.added() === 0 && this.removed() === 0,
  );

  protected readonly empty = computed(
    () =>
      !this.patch() &&
      splitLines(this.before()).length === 0 &&
      splitLines(this.after()).length === 0,
  );

  protected expand(fold: ElDiffFoldRow): void {
    if (fold.count === null) {
      return;
    }
    this.expanded.update((set) => new Set(set).add(fold.start));
    // The button goes away with the fold: keep focus in the diff, on its scroll area.
    afterNextRender(
      () => this.scrollRef()?.nativeElement.focus({ preventScroll: true }),
      { injector: this.injector },
    );
  }

  protected foldLabel(fold: ElDiffFoldRow): string {
    if (fold.count === null) {
      return fold.newEnd > fold.newStart
        ? `Lines ${fold.newStart}–${fold.newEnd} not in the patch`
        : `Line ${fold.newStart} not in the patch`;
    }
    const lines = fold.count === 1 ? 'line' : 'lines';
    return `Show ${fold.count} unchanged ${lines} (${fold.newStart}–${fold.newStart + fold.count - 1})`;
  }

  protected signLabel(type: ElDiffLine['type']): string {
    return type === 'insert' ? 'Added' : type === 'delete' ? 'Removed' : '';
  }

  protected sign(type: ElDiffLine['type']): string {
    return type === 'insert' ? '+' : type === 'delete' ? '−' : '';
  }

  protected pieceClass(piece: ElDiffPiece): string {
    let name = 'el-diff__piece';
    if (piece.kind) {
      name += ` el-diff__piece--${piece.kind}`;
    }
    if (piece.changed) {
      name += ' el-diff__piece--changed';
    }
    return name;
  }
}
