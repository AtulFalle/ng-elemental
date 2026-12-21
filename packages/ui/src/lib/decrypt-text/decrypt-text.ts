import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { ElMotion, elInViewport, elRafLoop, splitText } from '../motion/motion';

export type ElDecryptTextTrigger = 'mount' | 'in-view' | 'hover';
export type ElDecryptTextOrder = 'start' | 'end' | 'center' | 'random';
export type ElDecryptTextCharset = 'alphanumeric' | 'hex' | 'symbols';

const CHARSETS: Record<ElDecryptTextCharset, string> = {
  alphanumeric:
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
  hex: '0123456789ABCDEF',
  symbols: '!#$%&*+-=<>?/\\|~^[]{}',
};

/** How often unresolved characters change glyph, in ms. */
const SHUFFLE_INTERVAL = 50;

/**
 * Shows random glyphs that resolve into `text` one character at a time.
 *
 * The real text stays in the layout and sizes the host, so the width does not
 * change while glyphs shuffle; the scrambled copy sits on top of it and is
 * `aria-hidden`. Screen readers, the server and reduced motion get the real
 * text only.
 */
@Component({
  selector: 'el-decrypt-text',
  templateUrl: './decrypt-text.html',
  styleUrl: './decrypt-text.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-decrypt-text',
    '[class.el-decrypt-text--monospace]': 'monospace()',
    '[class.el-decrypt-text--scrambled]': 'scrambled()',
    '(mouseenter)': 'onHover()',
    '(focusin)': 'onHover()',
  },
})
export class ElDecryptText {
  /** The text that is revealed. */
  readonly text = input.required<string>();
  /**
   * `mount` runs after the first render, `in-view` when half of the text is on
   * screen, `hover` shows the text and runs again on pointer hover or focus.
   */
  readonly trigger = input<ElDecryptTextTrigger>('in-view');
  /** Which characters resolve first. */
  readonly order = input<ElDecryptTextOrder>('start');
  /** Milliseconds between two characters resolving. */
  readonly speed = input(45);
  /** Glyphs shown while scrambled: a preset name or your own characters. */
  readonly charset = input<ElDecryptTextCharset | (string & {})>(
    'alphanumeric',
  );
  /** Use the monospace font so every glyph has the same width. */
  readonly monospace = input(true, { transform: booleanAttribute });

  /** Every character has resolved. */
  readonly decrypted = output<void>();

  private readonly motion = inject(ElMotion);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly screen = viewChild<ElementRef<HTMLElement>>('screen');

  protected readonly reduced = computed(() => this.motion.reduced());
  /** The scrambled copy is visible and the real text is transparent. */
  protected readonly scrambled = signal(false);

  private readonly segments = computed(() => splitText(this.text(), 'chars'));
  private readonly glyphs = computed(() => {
    const charset = this.charset();
    const chars =
      charset in CHARSETS
        ? CHARSETS[charset as ElDecryptTextCharset]
        : charset || CHARSETS.alphanumeric;
    return splitText(chars, 'chars')
      .filter((s) => !s.whitespace)
      .map((s) => s.text);
  });

  private readonly visible = elInViewport(this.host, { threshold: 0.5 });
  private readonly loop = elRafLoop((dt) => this.tick(dt), {
    host: this.host,
    autoStart: false,
  });

  /** Resolve step of each non-whitespace character, by its index. */
  private ranks: number[] = [];
  private elapsed = 0;
  private sinceShuffle = 0;
  private resolved = -1;
  private started = false;

  constructor() {
    if (!this.browser) {
      return;
    }

    afterNextRender(() => {
      const trigger = this.trigger();
      if (trigger === 'mount') {
        this.play();
      } else if (trigger === 'in-view' && !this.started && !this.reduced()) {
        // Waiting to be seen: hold still on scrambled glyphs.
        this.prepare();
        this.render();
      }
    });

    effect(() => {
      if (this.trigger() === 'in-view' && this.visible()) {
        untracked(() => {
          if (!this.started) {
            this.play();
          }
        });
      }
    });

    effect(() => {
      if (this.reduced()) {
        untracked(() => this.finish(false));
      }
    });
  }

  /** Scramble and resolve again. Does nothing under reduced motion. */
  play(): void {
    if (!this.browser) {
      return;
    }
    this.started = true;
    if (this.reduced()) {
      this.finish(true);
      return;
    }
    this.prepare();
    this.render();
    this.loop.start();
  }

  protected onHover(): void {
    if (this.trigger() === 'hover' && !this.reduced() && !this.loop.running()) {
      this.play();
    }
  }

  private prepare(): void {
    const count = this.segments().filter((s) => !s.whitespace).length;
    this.ranks = rankCharacters(count, this.order());
    this.elapsed = 0;
    this.sinceShuffle = 0;
    this.resolved = -1;
    this.scrambled.set(true);
  }

  private tick(dt: number): void {
    this.elapsed += dt;
    this.sinceShuffle += dt;
    const resolved = Math.floor(this.elapsed / Math.max(this.speed(), 1));
    if (resolved >= this.ranks.length) {
      this.finish(true);
      return;
    }
    if (resolved !== this.resolved || this.sinceShuffle >= SHUFFLE_INTERVAL) {
      this.resolved = resolved;
      this.sinceShuffle = 0;
      this.render();
    }
  }

  /** One `textContent` write per frame; characters ranked below `resolved` are final. */
  private render(): void {
    const glyphs = this.glyphs();
    let frame = '';
    for (const segment of this.segments()) {
      frame +=
        segment.whitespace || this.ranks[segment.index] < this.resolved
          ? segment.text
          : glyphs[Math.floor(Math.random() * glyphs.length)];
    }
    const node = this.screen()?.nativeElement;
    if (node) {
      node.textContent = frame;
    }
  }

  private finish(emit: boolean): void {
    this.loop.stop();
    const wasScrambled = this.scrambled();
    this.scrambled.set(false);
    const node = this.screen()?.nativeElement;
    if (node) {
      node.textContent = '';
    }
    if (emit && (wasScrambled || this.reduced())) {
      this.decrypted.emit();
    }
  }
}

/** Step at which each character resolves, for `count` characters. */
function rankCharacters(count: number, order: ElDecryptTextOrder): number[] {
  const positions = Array.from({ length: count }, (_, i) => i);
  if (order === 'end') {
    return positions.map((i) => count - 1 - i);
  }
  if (order === 'center') {
    const middle = (count - 1) / 2;
    const sorted = [...positions].sort(
      (a, b) => Math.abs(a - middle) - Math.abs(b - middle) || a - b,
    );
    const ranks: number[] = [];
    sorted.forEach((position, rank) => (ranks[position] = rank));
    return ranks;
  }
  if (order === 'random') {
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [positions[i], positions[j]] = [positions[j], positions[i]];
    }
  }
  return positions;
}
