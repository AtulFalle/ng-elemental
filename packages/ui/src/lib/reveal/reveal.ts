import { isPlatformBrowser } from '@angular/common';
import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { ElMotion, elInViewport } from '../motion/motion';

export type ElRevealPreset =
  | 'fade'
  | 'fade-up'
  | 'fade-down'
  | 'slide-left'
  | 'slide-right'
  | 'scale'
  | 'blur';
export type ElRevealMode = 'trigger' | 'scrub';
export type ElRevealStaggerFrom = 'start' | 'end' | 'center';

/** Hidden-state styles for a preset; the shown state is the element as authored. */
function hiddenState(
  preset: ElRevealPreset,
  distance: number,
): Record<string, string> {
  switch (preset) {
    case 'fade':
      return { opacity: '0' };
    case 'fade-down':
      return { opacity: '0', transform: `translateY(${-distance}px)` };
    case 'slide-left':
      return { opacity: '0', transform: `translateX(${distance}px)` };
    case 'slide-right':
      return { opacity: '0', transform: `translateX(${-distance}px)` };
    case 'scale':
      return { opacity: '0', transform: 'scale(0.94)' };
    case 'blur':
      return { opacity: '0', filter: 'blur(8px)' };
    default:
      return { opacity: '0', transform: `translateY(${distance}px)` };
  }
}

interface ViewTimelineCtor {
  new (options: { subject: Element }): AnimationTimeline;
}

/**
 * Staggers the `elReveal` elements inside it: they reveal together when the
 * group scrolls into view, `stagger` ms apart.
 */
@Directive({
  selector: '[elRevealGroup]',
  host: { class: 'el-reveal-group' },
})
export class ElRevealGroup {
  /** Milliseconds between two children. */
  readonly stagger = input(60);
  readonly staggerFrom = input<ElRevealStaggerFrom>('start');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly members = signal<readonly ElReveal[]>([]);
  /** True once a fifth of the group is on screen. */
  readonly visible = elInViewport(this.host, { threshold: 0.2 });

  /** @internal */
  register(member: ElReveal): () => void {
    this.members.update((list) => [...list, member]);
    return () =>
      this.members.update((list) => list.filter((m) => m !== member));
  }

  /** @internal Extra delay for a member, from its document position. */
  delayOf(member: ElReveal): number {
    const list = [...this.members()].sort((a, b) =>
      a.element.compareDocumentPosition(b.element) &
      Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1,
    );
    const index = list.indexOf(member);
    if (index < 0) {
      return 0;
    }
    const last = list.length - 1;
    const rank =
      this.staggerFrom() === 'end'
        ? last - index
        : this.staggerFrom() === 'center'
          ? Math.round(Math.abs(index - last / 2))
          : index;
    return rank * Math.max(this.stagger(), 0);
  }
}

/**
 * Animates an element in when it scrolls into view: fade, slide, scale or
 * blur. Works on any element without extra markup.
 *
 * `trigger` mode transitions once the element (or its `elRevealGroup`) is on
 * screen. `scrub` ties progress to the scroll position with a view timeline
 * where the browser has one, and falls back to `trigger` elsewhere.
 *
 * Only opacity, transform and filter change; nothing is hidden from
 * assistive technology. The hidden state is applied in the browser only, so
 * server output is visible, and never under reduced motion. Focus inside a
 * hidden element reveals it at once.
 */
@Directive({
  selector: '[elReveal]',
  host: {
    class: 'el-reveal',
    '[class.el-reveal--hidden]': 'hidden()',
    '[class.el-reveal--in]': 'shown()',
    '[style]': 'styles()',
    '(focusin)': 'revealNow()',
  },
})
export class ElReveal {
  /** Preset. An empty attribute means `fade-up`. */
  readonly elReveal = input<ElRevealPreset | ''>('');
  /** Travel for the slide presets, in px. */
  readonly revealDistance = input(16);
  /** Transition time in ms. Default: `--el-duration-slower`. */
  readonly revealDuration = input<number | null>(null);
  readonly revealDelay = input(0);
  /** Stay revealed after the first time. With false it hides again off-screen. */
  readonly revealOnce = input(true, { transform: booleanAttribute });
  readonly revealMode = input<ElRevealMode>('trigger');

  /** @internal */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly group = inject(ElRevealGroup, { optional: true });
  private readonly ownVisible = elInViewport(this.element, { threshold: 0.15 });

  private readonly preset = computed(() => this.elReveal() || 'fade-up');
  private readonly scrubbing = computed(
    () =>
      this.browser &&
      this.revealMode() === 'scrub' &&
      !this.motion.reduced() &&
      typeof (globalThis as { ViewTimeline?: unknown }).ViewTimeline ===
        'function',
  );
  /** Visibility from the group when there is one, else from the element. */
  private readonly visible = computed(() =>
    this.group && !this.scrubbing() ? this.group.visible() : this.ownVisible(),
  );
  private readonly seen = signal(false);
  private readonly instant = signal(false);

  protected readonly shown = computed(
    () =>
      this.visible() || (this.revealOnce() && this.seen()) || this.instant(),
  );
  /** Trigger mode is armed: browser, motion allowed, not scrubbing. */
  private readonly armed = computed(
    () => this.browser && !this.motion.reduced() && !this.scrubbing(),
  );
  protected readonly hidden = computed(() => this.armed() && !this.shown());

  protected readonly styles = computed(() => {
    if (!this.armed()) {
      return null;
    }
    if (this.hidden()) {
      return {
        ...hiddenState(this.preset(), this.revealDistance()),
        transition: 'none',
      };
    }
    if (this.instant()) {
      return null;
    }
    const duration =
      this.revealDuration() === null
        ? 'calc(var(--el-duration-slower) * var(--el-motion-scale, 1))'
        : `calc(${this.revealDuration()}ms * var(--el-motion-scale, 1))`;
    const delay = `${this.revealDelay() + (this.group?.delayOf(this) ?? 0)}ms`;
    const ease = 'var(--el-ease-decelerate)';
    return {
      transition: ['opacity', 'transform', 'filter']
        .map((p) => `${p} ${duration} ${ease} ${delay}`)
        .join(', '),
    };
  });

  constructor() {
    const unregister = this.group?.register(this);
    let animation: Animation | null = null;
    inject(DestroyRef).onDestroy(() => {
      unregister?.();
      animation?.cancel();
    });

    effect(() => {
      if (this.visible()) {
        untracked(() => this.seen.set(true));
      }
    });

    // Scrub: a view timeline drives the same keyframes as the scroll position changes.
    effect(() => {
      const scrub = this.scrubbing();
      const from = hiddenState(this.preset(), this.revealDistance());
      untracked(() => {
        animation?.cancel();
        animation = null;
        if (!scrub) {
          return;
        }
        const ViewTimeline = (globalThis as { ViewTimeline?: ViewTimelineCtor })
          .ViewTimeline as ViewTimelineCtor;
        animation = this.element.animate(
          [from, { opacity: '1', transform: 'none', filter: 'none' }],
          {
            timeline: new ViewTimeline({ subject: this.element }),
            rangeStart: 'entry 0%',
            rangeEnd: 'cover 40%',
            fill: 'both',
            easing: 'linear',
          } as KeyframeAnimationOptions,
        );
      });
    });
  }

  /** Focus landed inside while hidden: show it now, without a transition. */
  protected revealNow(): void {
    if (this.hidden()) {
      this.instant.set(true);
    }
  }
}
