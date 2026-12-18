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

export type ElTextTypeCursor = 'bar' | 'block' | 'underscore' | 'none';
export type ElTextTypeTrigger = 'mount' | 'in-view' | 'manual';

type Phase = 'idle' | 'waiting' | 'typing' | 'holding' | 'deleting';

/**
 * Types strings character by character with a blinking cursor, and can delete
 * each one and type the next. Characters are graphemes, so emoji and accents
 * are typed whole.
 *
 * Timing runs on the shared frame loop: it pauses off-screen and in hidden
 * tabs, and frames are written to the text node without change detection.
 * Screen readers read the text once from a hidden copy. Reduced motion and
 * the server show the last string with a still cursor.
 */
@Component({
  selector: 'el-text-type',
  templateUrl: './text-type.html',
  styleUrl: './text-type.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-text-type',
    '[class.el-text-type--active]':
      'phase() === "typing" || phase() === "deleting"',
    '[class.el-text-type--still]': 'reduced()',
    '[class.el-text-type--bar]': 'cursor() === "bar"',
    '[class.el-text-type--block]': 'cursor() === "block"',
    '[class.el-text-type--underscore]': 'cursor() === "underscore"',
    '[class.el-text-type--none]': 'cursor() === "none"',
  },
})
export class ElTextType {
  /** Strings typed one after another. */
  readonly strings = input.required<readonly string[]>();
  /** Milliseconds per character while typing. */
  readonly speed = input(50);
  /** Random variation of `speed`, 0–1, so typing does not sound mechanical. */
  readonly speedJitter = input(0.3);
  /** Milliseconds per character while deleting. */
  readonly deleteSpeed = input(30);
  /** Time a finished string stays before it is deleted, in ms. */
  readonly pause = input(1500);
  /** After the last string, delete it and start over. */
  readonly loop = input(false, { transform: booleanAttribute });
  readonly cursor = input<ElTextTypeCursor>('bar');
  /** Delay before the first character, in ms. */
  readonly startDelay = input(0);
  /**
   * `mount` types after the first render, `in-view` when the text scrolls into
   * view, `manual` only when `play()` is called.
   */
  readonly trigger = input<ElTextTypeTrigger>('in-view');

  /** A string was typed out in full; emits its index. */
  readonly typed = output<number>();
  /** The last string was typed and `loop` is off. Emitted right away under reduced motion. */
  readonly finished = output<void>();

  private readonly motion = inject(ElMotion);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly screen = viewChild<ElementRef<HTMLElement>>('screen');

  protected readonly reduced = computed(() => this.motion.reduced());
  protected readonly phase = signal<Phase>('idle');
  /** Text bound in the template: the last string, or '' while waiting. */
  protected readonly held = signal<string | null>(null);

  private readonly graphemes = computed(() =>
    this.strings().map((s) => splitText(s, 'chars').map((part) => part.text)),
  );
  protected readonly finalText = computed(
    () => this.strings()[this.strings().length - 1] ?? '',
  );
  /** One string is read as is; several are read once, in order. */
  protected readonly label = computed(() => this.strings().join(' '));
  protected readonly text = computed(() => this.held() ?? this.finalText());

  private readonly visible = elInViewport(this.host, { threshold: 0.4 });
  private readonly loopTimer = elRafLoop((dt) => this.tick(dt), {
    host: this.host,
    autoStart: false,
  });

  private index = 0;
  private shown = 0;
  private wait = 0;
  private started = false;

  constructor() {
    if (!this.browser) {
      return;
    }

    effect(() => {
      const reduced = this.reduced();
      untracked(() => {
        if (reduced) {
          this.complete(this.phase() !== 'idle');
        } else if (this.phase() === 'idle' && !this.started) {
          this.held.set('');
        }
      });
    });

    afterNextRender(() => {
      if (this.trigger() === 'mount') {
        this.play();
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
  }

  /** Type from the first string. Under reduced motion, show the last one and emit `finished`. */
  play(): void {
    if (!this.browser) {
      return;
    }
    this.started = true;
    if (this.reduced() || this.strings().length === 0) {
      this.complete(true);
      return;
    }
    this.index = 0;
    this.shown = 0;
    this.wait = this.startDelay();
    this.held.set('');
    this.write('');
    this.phase.set('waiting');
    this.loopTimer.start();
  }

  private delay(base: number): number {
    const jitter = Math.min(Math.max(this.speedJitter(), 0), 1);
    return base * (1 + jitter * (Math.random() * 2 - 1));
  }

  private tick(dt: number): void {
    this.wait -= dt;
    // Several characters per frame when the speed is below a frame.
    while (this.wait <= 0 && this.phase() !== 'idle') {
      this.step();
    }
  }

  private step(): void {
    const chars = this.graphemes()[this.index] ?? [];
    switch (this.phase()) {
      case 'waiting':
        this.phase.set('typing');
        this.wait += this.delay(this.speed());
        return;
      case 'typing':
        this.shown++;
        this.write(chars.slice(0, this.shown).join(''));
        if (this.shown < chars.length) {
          this.wait += this.delay(this.speed());
          return;
        }
        this.typed.emit(this.index);
        if (this.index === this.strings().length - 1 && !this.loop()) {
          this.complete(true);
          return;
        }
        this.phase.set('holding');
        this.wait += this.pause();
        return;
      case 'holding':
        this.phase.set('deleting');
        this.wait += this.deleteSpeed();
        return;
      case 'deleting':
        this.shown--;
        this.write(chars.slice(0, this.shown).join(''));
        if (this.shown > 0) {
          this.wait += this.deleteSpeed();
          return;
        }
        this.index = (this.index + 1) % this.strings().length;
        this.phase.set('typing');
        this.wait += this.delay(this.speed());
        return;
    }
  }

  /** Show the last string and stop. */
  private complete(emit: boolean): void {
    this.loopTimer.stop();
    this.wait = 0;
    this.phase.set('idle');
    this.write(this.finalText());
    this.held.set(null);
    if (emit) {
      this.finished.emit();
    }
  }

  /** Writes a frame without change detection. Before the view exists, the binding shows `text()`. */
  private write(text: string): void {
    const node = this.screen()?.nativeElement;
    if (node && node.textContent !== text) {
      node.textContent = text;
    }
  }
}
