import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { ElCitation, type ElSource } from '../citation/citation';
import { ElCodeBlock, type ElCodeHighlighter } from '../code-block/code-block';
import {
  parseMarkdown,
  type ElMarkdownBlock,
  type ElMarkdownInline,
} from './markdown-parse';

export {
  parseInline,
  parseMarkdown,
  plainText,
  safeMarkdownUrl,
  type ElMarkdownAlign,
  type ElMarkdownBlock,
  type ElMarkdownInline,
  type ElMarkdownListItem,
  type ElMarkdownParseOptions,
} from './markdown-parse';

/** Where links open. `''` leaves it to the browser (same tab). */
export type ElMarkdownLinkTarget = '' | '_blank';

interface Parsed {
  readonly blocks: readonly ElMarkdownBlock[];
  /** One key per block: its source and whether it was parsed as the end of a stream. */
  readonly keys: readonly string[];
}

/**
 * Renders markdown as safe HTML, for model replies and text people write. Raw HTML in the
 * source shows as text, and links keep only `http:`, `https:` and `mailto:` URLs.
 *
 * While `streaming` is set, finished blocks keep their DOM nodes as text arrives, and the
 * last block hides syntax that is not closed yet, such as an open `**`.
 */
@Component({
  selector: 'el-markdown',
  imports: [ElCitation, ElCodeBlock, NgTemplateOutlet],
  templateUrl: './markdown.html',
  styleUrl: './markdown.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-markdown',
    '[class.el-markdown--streaming]': 'streaming()',
    '[attr.aria-busy]': 'streaming() || null',
  },
})
export class ElMarkdown {
  /** The markdown text. */
  readonly source = input<string>('');
  /** The text is still arriving. Set it back to `false` when the reply is complete. */
  readonly streaming = input(false, { transform: booleanAttribute });
  /** Colours fenced code. Passed to each `el-code-block` with the fence's language. */
  readonly highlighter = input<ElCodeHighlighter | null>(null);
  /** `'_blank'` opens links in a new tab. Links always get `rel="noopener noreferrer"`. */
  readonly linkTarget = input<ElMarkdownLinkTarget>('');
  /**
   * Sources for `[^1]`-style references: `[^2]` becomes an `el-citation` for `sources[1]`.
   * A reference with no source at its number stays text.
   */
  readonly sources = input<readonly ElSource[]>([]);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * Parses the source and keeps the previous block objects where a block's source did not
   * change, so Angular leaves finished blocks alone while a reply streams in.
   */
  private readonly parsed = linkedSignal<
    { source: string; streaming: boolean },
    Parsed
  >({
    source: () => ({ source: this.source() ?? '', streaming: this.streaming() }),
    computation: ({ source, streaming }, previous) => {
      const fresh = parseMarkdown(source, { streaming });
      const keys = fresh.map(
        (block, index) =>
          `${streaming && index === fresh.length - 1 ? 1 : 0}\u0000${block.raw}`,
      );
      const old = previous?.value;
      const blocks = fresh.map((block, index) =>
        old && old.keys[index] === keys[index] ? old.blocks[index] : block,
      );
      return { blocks, keys };
    },
  });

  protected readonly blocks = computed(() => this.parsed().blocks);

  constructor() {
    // Wide tables scroll inside their box; only then do they take a Tab stop.
    afterRenderEffect(() => {
      this.blocks();
      const wraps = this.host.nativeElement.querySelectorAll<HTMLElement>(
        '.el-markdown__table-wrap',
      );
      wraps.forEach((wrap) => {
        if (wrap.scrollWidth > wrap.clientWidth) {
          wrap.setAttribute('tabindex', '0');
        } else {
          wrap.removeAttribute('tabindex');
        }
      });
    });
  }

  /** Template helpers: the recursive templates receive untyped context. */
  protected asBlocks(value: unknown): readonly ElMarkdownBlock[] {
    return value as readonly ElMarkdownBlock[];
  }

  protected asInline(value: unknown): readonly ElMarkdownInline[] {
    return value as readonly ElMarkdownInline[];
  }
}
