import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ElButton } from '../button/button';
import { elIconCheck, elIconCopy } from '../icon/icons';

/**
 * One piece of coloured code. `kind` becomes the class `el-code-block__token--<kind>`; the
 * block colours `comment`, `keyword`, `string`, `number`, `tag`, `attr`, `name` and `punct`.
 * Pieces without a kind keep the text colour.
 */
export interface ElCodeToken {
  readonly text: string;
  readonly kind?: string;
}

/**
 * Splits code into coloured pieces. The pieces must add up to the code, so the copy button
 * and the screen stay the same. Plug in any highlighter by mapping its output to tokens.
 */
export type ElCodeHighlighter = (
  code: string,
  language: string,
) => readonly ElCodeToken[];

/** Lines to mark: `"3"`, `"2,4-6"` or `[2, 4, 5, 6]`. Lines count from 1. */
export type ElCodeLines = string | readonly number[];

interface ElCodeLine {
  readonly number: number;
  readonly tokens: readonly ElCodeToken[];
  readonly highlighted: boolean;
}

/** How long the copy button shows its "copied" state, in ms. */
export const EL_CODE_BLOCK_COPIED_MS = 2000;

/** Reads `"2,4-6"` or `[2, 4, 5, 6]` into a set of line numbers. Bad parts are skipped. */
export function parseCodeLines(
  lines: ElCodeLines | null | undefined,
): Set<number> {
  const out = new Set<number>();
  if (!lines) {
    return out;
  }
  if (typeof lines !== 'string') {
    for (const n of lines) {
      if (Number.isInteger(n) && n > 0) {
        out.add(n);
      }
    }
    return out;
  }
  for (const part of lines.split(',')) {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(part);
    if (!match) {
      continue;
    }
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    for (let n = Math.min(start, end); n <= Math.max(start, end); n++) {
      if (n > 0) {
        out.add(n);
      }
    }
  }
  return out;
}

/**
 * Cuts tokens at line breaks. Trailing line breaks at the very end do not make an empty last
 * line, so a code string read from a file looks the same as one written inline.
 */
export function splitCodeLines(
  tokens: readonly ElCodeToken[],
): ElCodeToken[][] {
  const lines: ElCodeToken[][] = [[]];
  for (const token of tokens) {
    const parts = token.text.split('\n');
    parts.forEach((text, index) => {
      if (index > 0) {
        lines.push([]);
      }
      if (text) {
        lines[lines.length - 1].push(
          token.kind ? { text, kind: token.kind } : { text },
        );
      }
    });
  }
  while (lines.length > 1 && lines[lines.length - 1].length === 0) {
    lines.pop();
  }
  return lines;
}

/**
 * Code on the page, with a copy button, an optional file name, line numbers and marked lines.
 * It has no highlighter of its own: pass `highlighter` to colour the code.
 */
@Component({
  selector: 'el-code-block',
  imports: [ElButton],
  templateUrl: './code-block.html',
  styleUrl: './code-block.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-code-block',
    '[class.el-code-block--numbered]': 'lineNumbers()',
    '[class.el-code-block--titled]': '!!filename()',
    '[attr.data-language]': 'language() || null',
    '[style.--el-code-block-gutter]': 'gutter()',
  },
})
export class ElCodeBlock {
  protected readonly checkIcon = elIconCheck;
  protected readonly copyIcon = elIconCopy;

  /** The code, exactly as it is copied. */
  readonly code = input.required<string>();
  /** Passed to the highlighter and set as `data-language` on the host. */
  readonly language = input('');
  /** Shown in a bar above the code, such as `app.config.ts`. */
  readonly filename = input('');
  /** Numbers each line. The numbers are not copied and not read out. */
  readonly lineNumbers = input(false, { transform: booleanAttribute });
  /** Lines to mark, such as `"2,4-6"`. */
  readonly highlightLines = input<ElCodeLines>('');
  /** Shows the copy button. */
  readonly copyable = input(true, { transform: booleanAttribute });
  /** Colours the code. Without one, the code is one colour. */
  readonly highlighter = input<ElCodeHighlighter | null>(null);
  /** Names the code for screen readers when it scrolls. Defaults to the file name, then "Code". */
  readonly ariaLabel = input('');
  /** Emits the copied code after a successful copy. */
  readonly copied = output<string>();

  private readonly destroyRef = inject(DestroyRef);
  private readonly pre = viewChild.required<ElementRef<HTMLElement>>('pre');
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly justCopied = signal(false);
  /**
   * The code is wider or taller than its box, so the keyboard has to reach it. The box is then a
   * named `group`, not a `region`: a page can hold many code blocks, and landmarks need unique names.
   */
  protected readonly scrolls = signal(false);

  protected readonly lines = computed<readonly ElCodeLine[]>(() => {
    const code = this.code() ?? '';
    const highlight = this.highlighter();
    const tokens: readonly ElCodeToken[] = highlight
      ? highlight(code, this.language())
      : [{ text: code }];
    const marked = parseCodeLines(this.highlightLines());
    return splitCodeLines(tokens).map((lineTokens, index) => ({
      number: index + 1,
      tokens: lineTokens,
      highlighted: marked.has(index + 1),
    }));
  });

  protected readonly gutter = computed(() =>
    this.lineNumbers() ? `${String(this.lines().length).length}ch` : null,
  );

  protected readonly label = computed(
    () => this.ariaLabel() || this.filename() || 'Code',
  );

  protected readonly copyLabel = computed(() => {
    const what = this.filename() || 'code';
    return this.justCopied() ? `Copied ${what}` : `Copy ${what}`;
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.clearTimer());
    afterRenderEffect((onCleanup) => {
      this.lines();
      const pre = this.pre().nativeElement;
      const measure = () =>
        this.scrolls.set(
          pre.scrollWidth > pre.clientWidth ||
            pre.scrollHeight > pre.clientHeight,
        );
      measure();
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(measure);
      observer.observe(pre);
      onCleanup(() => observer.disconnect());
    });
  }

  protected tokenClass(kind: string | undefined): string {
    return kind
      ? `el-code-block__token el-code-block__token--${kind}`
      : 'el-code-block__token';
  }

  /** Copies the code, never the line numbers. */
  async copy(): Promise<void> {
    const text = this.code() ?? '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    this.clearTimer();
    this.justCopied.set(true);
    this.copied.emit(text);
    this.resetTimer = setTimeout(
      () => this.justCopied.set(false),
      EL_CODE_BLOCK_COPIED_MS,
    );
  }

  private clearTimer(): void {
    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }
}
