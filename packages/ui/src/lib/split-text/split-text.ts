import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { ElMotion, elInViewport, splitText } from '../motion/motion';

export type ElSplitTextBy = 'chars' | 'words' | 'lines';
export type ElSplitTextPreset = 'fade-up' | 'blur-up' | 'slide-left' | 'scale';
export type ElSplitTextTrigger = 'mount' | 'in-view' | 'manual';
/** A `--el-duration-*` token name, or milliseconds. */
export type ElSplitTextDuration =
  'instant' | 'fast' | 'normal' | 'slow' | 'slower' | number;

/** One animated piece: a grapheme, a word, or a word placed on a measured line. */
interface Part {
  readonly text: string;
  readonly index: number;
}

/** Pieces that must not wrap apart, or a run of whitespace between them. */
type Group =
  | { readonly space: true; readonly text: string }
  | { readonly space: false; readonly parts: readonly Part[] };

// Han and kana have a line break opportunity between every character, so they
// are never glued into one non-wrapping group.
const CJK = /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}]/u;

/**
 * Groups segments into runs that wrap as a unit ("faster." stays together)
 * separated by whitespace, which is rendered as plain text so lines wrap
 * where they would without the effect.
 */
function group(text: string, by: 'chars' | 'words'): Group[] {
  const groups: Group[] = [];
  let run: Part[] = [];
  const flush = () => {
    if (run.length) {
      groups.push({ space: false, parts: run });
      run = [];
    }
  };
  for (const segment of splitText(text, by)) {
    if (segment.whitespace) {
      flush();
      groups.push({ space: true, text: segment.text });
      continue;
    }
    if (CJK.test(segment.text)) {
      flush();
      groups.push({
        space: false,
        parts: [{ text: segment.text, index: segment.index }],
      });
      continue;
    }
    run.push({ text: segment.text, index: segment.index });
  }
  flush();
  return groups;
}

/**
 * Splits a line of text into letters, words or lines and staggers each piece
 * in. The animation is CSS keyframes delayed by `--i`, so nothing runs per
 * frame in TypeScript.
 *
 * Screen readers get the sentence once from a visually hidden copy; the
 * animated pieces are `aria-hidden`. Under reduced motion, and on the server,
 * the text renders in its final state.
 */
@Component({
  selector: 'el-split-text',
  templateUrl: './split-text.html',
  styleUrl: './split-text.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-split-text',
    '[class.el-split-text--pending]': 'state() === "pending"',
    '[class.el-split-text--playing]': 'state() === "playing"',
    '[class.el-split-text--fade-up]': 'preset() === "fade-up"',
    '[class.el-split-text--blur-up]': 'preset() === "blur-up"',
    '[class.el-split-text--slide-left]': 'preset() === "slide-left"',
    '[class.el-split-text--scale]': 'preset() === "scale"',
    '[style.--el-split-text-stagger]': 'stagger() + "ms"',
    '[style.--el-split-text-delay]': 'delay() + "ms"',
    '[style.--el-split-text-duration]': 'durationValue()',
    '(animationend)': 'onAnimationEnd($event)',
  },
})
export class ElSplitText {
  /** The text to animate. */
  readonly text = input.required<string>();
  /** Unit that animates: graphemes, words, or the lines the text wraps into. */
  readonly by = input<ElSplitTextBy>('words');
  readonly preset = input<ElSplitTextPreset>('fade-up');
  /** Delay between two pieces, in ms. */
  readonly stagger = input(30);
  readonly duration = input<ElSplitTextDuration>('slow');
  /** Delay before the first piece, in ms. */
  readonly delay = input(0);
  /**
   * `mount` plays after the first render, `in-view` when the text scrolls
   * into view, `manual` only when `play()` is called.
   */
  readonly trigger = input<ElSplitTextTrigger>('in-view');
  /** With `in-view`: play only the first time. Off, it replays each time it enters. */
  readonly once = input(true, { transform: booleanAttribute });
  /** Locale for word and grapheme boundaries. Defaults to the runtime's. */
  readonly locale = input<string>();

  /** The last piece finished. Emitted right away under reduced motion. */
  readonly finished = output<void>();

  private readonly motion = inject(ElMotion);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  /**
   * `idle`: final state, nothing scheduled (server, reduced motion, finished).
   * `pending`: hidden, waiting for the trigger. `playing`: keyframes running.
   */
  protected readonly state = signal<'idle' | 'pending' | 'playing'>('idle');
  /** Bumped on every play, so the pieces are re-created and keyframes restart. */
  protected readonly run = signal(0);
  /** Line of each word with `by="lines"`, from layout. */
  private readonly lines = signal<readonly number[]>([]);
  private ended = 0;

  protected readonly groups = computed(() =>
    group(this.text(), this.by() === 'chars' ? 'chars' : 'words'),
  );

  private readonly count = computed(() =>
    this.groups().reduce((sum, g) => sum + (g.space ? 0 : g.parts.length), 0),
  );

  protected readonly durationValue = computed(() => {
    const duration = this.duration();
    return typeof duration === 'number'
      ? `${duration}ms`
      : `var(--el-duration-${duration})`;
  });

  private readonly visible = elInViewport(this.host, { threshold: 0.2 });

  constructor() {
    if (!this.browser) {
      return;
    }

    // Hide the pieces before the first paint when an entrance is coming.
    effect(() => {
      const reduced = this.motion.reduced();
      untracked(() => {
        if (reduced) {
          this.state.set('idle');
        } else if (this.state() === 'idle' && this.run() === 0) {
          this.state.set('pending');
        }
      });
    });

    afterNextRender(() => {
      if (this.trigger() === 'mount') {
        this.play();
      }
    });

    effect(() => {
      if (this.trigger() !== 'in-view') {
        return;
      }
      const visible = this.visible();
      untracked(() => {
        if (visible && this.state() === 'pending') {
          this.play();
        } else if (!visible && !this.once() && this.run() > 0) {
          this.reset();
        }
      });
    });

    this.measureLines();
  }

  /** Line index for a piece's `--i`; its own index when not splitting by line. */
  protected order(part: Part): number {
    return this.by() === 'lines' ? (this.lines()[part.index] ?? 0) : part.index;
  }

  /** Plays the entrance from the start. Under reduced motion, only emits `finished`. */
  play(): void {
    if (!this.browser || this.motion.reduced()) {
      this.state.set('idle');
      this.finished.emit();
      return;
    }
    this.ended = 0;
    this.run.update((n) => n + 1);
    this.state.set('playing');
    if (this.count() === 0) {
      this.state.set('idle');
      this.finished.emit();
    }
  }

  /** Hides the pieces again, ready for `play()`. Does nothing under reduced motion. */
  reset(): void {
    if (!this.browser || this.motion.reduced()) {
      return;
    }
    this.run.update((n) => n + 1);
    this.state.set('pending');
  }

  protected onAnimationEnd(event: AnimationEvent): void {
    const target = event.target as Element | null;
    if (
      this.state() !== 'playing' ||
      !target?.classList.contains('el-split-text__part')
    ) {
      return;
    }
    this.ended += 1;
    if (this.ended >= this.count()) {
      this.state.set('idle');
      this.finished.emit();
    }
  }

  /**
   * `by="lines"`: words are grouped by their offsetTop after layout, and again
   * whenever the parent is resized (the text may wrap differently).
   */
  private measureLines(): void {
    const measure = () => {
      if (this.by() !== 'lines') {
        return;
      }
      const parts = this.host.nativeElement.querySelectorAll<HTMLElement>(
        '.el-split-text__part',
      );
      const tops: number[] = [];
      const lines: number[] = [];
      parts.forEach((part) => {
        const top = part.offsetTop;
        let line = tops.findIndex((t) => Math.abs(t - top) < 2);
        if (line < 0) {
          tops.push(top);
          line = tops.length - 1;
        }
        lines.push(line);
      });
      const current = this.lines();
      if (
        lines.length !== current.length ||
        lines.some((line, i) => line !== current[i])
      ) {
        this.lines.set(lines);
      }
    };

    let observer: ResizeObserver | null = null;
    afterNextRender(() => {
      measure();
      if (typeof ResizeObserver !== 'undefined') {
        // The host is inline, which ResizeObserver does not report on; the
        // box it wraps in is its parent.
        const host = this.host.nativeElement;
        observer = new ResizeObserver(() => measure());
        observer.observe(host.parentElement ?? host);
      }
    });
    // Text or mode changes re-render the pieces; measure the new layout.
    effect(() => {
      this.groups();
      this.by();
      untracked(() => requestAnimationFrame(measure));
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }
}
