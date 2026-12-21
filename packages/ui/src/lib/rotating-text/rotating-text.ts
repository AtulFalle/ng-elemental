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
  Injector,
  input,
  output,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { ElMotion, elRafLoop, splitText } from '../motion/motion';

export type ElRotatingTextPreset = 'slide-up' | 'blur' | 'flip';
export type ElRotatingTextBy = 'word' | 'chars';
/** What reduced motion shows: the first word, or every word joined by " / ". */
export type ElRotatingTextReducedMode = 'first' | 'all';

/**
 * Shows one word from a list at a time and swaps to the next on an interval.
 * The outgoing word leaves with `animate.leave`, the incoming one enters with
 * `animate.enter`, and the width eases between the two.
 *
 * Timing runs on the shared frame loop, so it pauses off-screen and in hidden
 * tabs, and it also pauses on hover and while focus is inside. Screen readers
 * read the whole list once. Under reduced motion, and on the server, nothing
 * rotates.
 */
@Component({
  selector: 'el-rotating-text',
  templateUrl: './rotating-text.html',
  styleUrl: './rotating-text.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-rotating-text',
    '[class.el-rotating-text--ready]': 'ready()',
    '[class.el-rotating-text--slide-up]': 'preset() === "slide-up"',
    '[class.el-rotating-text--blur]': 'preset() === "blur"',
    '[class.el-rotating-text--flip]': 'preset() === "flip"',
    '[class.el-rotating-text--chars]': 'by() === "chars"',
    '[style.--el-rotating-text-width]': 'reduced() ? null : width()',
    '[style.--el-rotating-text-stagger]': 'stagger() + "ms"',
    '(pointerenter)': 'hovered.set(true)',
    '(pointerleave)': 'hovered.set(false)',
    '(focusin)': 'focused.set(true)',
    '(focusout)': 'focused.set(false)',
  },
})
export class ElRotatingText {
  /** Words to cycle through, in order. */
  readonly words = input.required<readonly string[]>();
  /** Time each word stays, in ms, including its entrance. */
  readonly interval = input(2500);
  readonly preset = input<ElRotatingTextPreset>('slide-up');
  /** `chars` staggers the letters of the incoming word. */
  readonly by = input<ElRotatingTextBy>('word');
  /** Delay between letters with `by="chars"`, in ms. */
  readonly stagger = input(25);
  /** Stop rotating while the pointer is over the text. */
  readonly pauseOnHover = input(true, { transform: booleanAttribute });
  /** Start over after the last word. Off, it stops on the last word. */
  readonly loop = input(true, { transform: booleanAttribute });
  /** Stop rotating, e.g. from a user's pause control. */
  readonly paused = input(false, { transform: booleanAttribute });
  readonly reducedMode = input<ElRotatingTextReducedMode>('first');

  /** Index of the word now shown. Not emitted for the first word. */
  readonly changed = output<number>();

  private readonly motion = inject(ElMotion);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly index = signal(0);
  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);
  /** Set after the first measurement, so the first width does not animate. */
  protected readonly ready = signal(false);
  protected readonly width = signal<string | null>(null);
  private readonly done = signal(false);

  protected readonly reduced = computed(() => this.motion.reduced());
  protected readonly showAll = computed(
    () => this.reduced() && this.reducedMode() === 'all',
  );
  /** Index into `words`, safe when the list shrinks. */
  protected readonly current = computed(() => {
    const count = this.words().length;
    return count === 0 ? 0 : this.index() % count;
  });
  protected readonly label = computed(() => this.words().join(', '));
  protected readonly joined = computed(() => this.words().join(' / '));
  /** Graphemes of every word, so emoji and accents stay whole with `by="chars"`. */
  protected readonly wordChars = computed(() =>
    this.words().map((word) => splitText(word, 'chars').map((s) => s.text)),
  );

  private readonly halted = computed(
    () =>
      this.paused() ||
      this.done() ||
      this.focused() ||
      (this.pauseOnHover() && this.hovered()) ||
      this.words().length < 2,
  );

  private elapsed = 0;
  private readonly timer = elRafLoop((dt) => this.tick(dt), {
    host: this.host,
    autoStart: false,
  });
  private observer: ResizeObserver | null = null;

  constructor() {
    if (!this.browser) {
      return;
    }

    effect(() => {
      const halted = this.halted();
      untracked(() => (halted ? this.timer.stop() : this.timer.start()));
    });

    // Under reduced motion go back to the first word and stay there. Either
    // way a different node is on screen afterwards, so measure again.
    effect(() => {
      const reduced = this.reduced();
      this.showAll();
      untracked(() => {
        if (reduced) {
          this.index.set(0);
          this.elapsed = 0;
        }
        afterNextRender(() => this.measure(), { injector: this.injector });
      });
    });

    // A new list starts over.
    effect(() => {
      this.words();
      untracked(() => {
        this.index.set(0);
        this.elapsed = 0;
        this.done.set(false);
      });
    });

    inject(DestroyRef).onDestroy(() => this.observer?.disconnect());
  }

  private tick(dt: number): void {
    this.elapsed += dt;
    if (this.elapsed < this.interval()) {
      return;
    }
    this.elapsed = 0;
    const count = this.words().length;
    const next = this.current() + 1;
    if (next >= count && !this.loop()) {
      this.done.set(true);
      return;
    }
    this.index.set(next % count);
    this.changed.emit(next % count);
    if (next + 1 >= count && !this.loop()) {
      this.done.set(true);
    }
    afterNextRender(() => this.measure(), { injector: this.injector });
  }

  /** Tracks the width of the word on screen (fonts can load late). */
  private measure(): void {
    this.observer?.disconnect();
    const word = this.host.nativeElement.querySelector<HTMLElement>(
      '.el-rotating-text__word:not(.el-rotating-text__word--leave)',
    );
    if (!word) {
      return;
    }
    const apply = () => {
      this.width.set(`${word.offsetWidth}px`);
      if (!this.ready()) {
        // Next frame, so the first width is applied without a transition.
        requestAnimationFrame(() => this.ready.set(true));
      }
    };
    if (typeof ResizeObserver === 'undefined') {
      apply();
      return;
    }
    this.observer = new ResizeObserver(apply);
    this.observer.observe(word);
  }
}
