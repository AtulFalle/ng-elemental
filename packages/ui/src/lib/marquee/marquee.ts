import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  PLATFORM_ID,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import { elIconPause, elIconPlay } from '../icon/icons';
import { elInViewport, ElMotion } from '../motion/motion';

export type ElMarqueeDirection = 'left' | 'right' | 'up' | 'down';

/** Upper bound on copies, for a tiny item in a very wide row. */
const MAX_COPIES = 50;

/** Marks one item. It is a template, so the marquee can render copies of it. */
@Directive({ selector: 'ng-template[elMarqueeItem]' })
export class ElMarqueeItem {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * Endless row (or column) of items. The items are rendered once for everyone,
 * then repeated as `inert`, `aria-hidden` copies until they cover the box, and
 * the whole track moves by exactly one set of items per lap. The lap time comes
 * from the measured size, so `speed` stays the same however many items there
 * are.
 *
 * Moves with one CSS animation. It pauses on hover, on focus inside,
 * off-screen, and with the pause button. Under reduced motion, and on the
 * server, the items are a plain wrapped row.
 */
@Component({
  selector: 'el-marquee',
  imports: [NgTemplateOutlet, ElIcon],
  templateUrl: './marquee.html',
  styleUrl: './marquee.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-marquee',
    '[class.el-marquee--vertical]': 'vertical()',
    '[class.el-marquee--fade]': 'fadeEdges()',
    '[class.el-marquee--static]': 'reduced()',
    '[class.el-marquee--reverse]': 'reversed()',
    '[class.el-marquee--ready]': 'ready()',
    '[class.el-marquee--halted]': 'halted()',
    '[class.el-marquee--user-paused]': 'paused()',
    '[class.el-marquee--rewound]': 'rewound()',
    '[style.--el-marquee-gap]': 'gap() + "px"',
    '[style.--el-marquee-shift]': 'shift()',
    '[style.--el-marquee-duration]': 'duration()',
  },
})
export class ElMarquee {
  protected readonly playIcon = elIconPlay;
  protected readonly pauseIcon = elIconPause;

  /** Pixels per second. */
  readonly speed = input(40, { transform: numberAttribute });
  readonly direction = input<ElMarqueeDirection>('left');
  /** Stop while the pointer is over the items. Focus inside always stops it. */
  readonly pauseOnHover = input(true, { transform: booleanAttribute });
  /** Fade the items out at both ends. */
  readonly fadeEdges = input(true, { transform: booleanAttribute });
  /** Space between items, in px. */
  readonly gap = input(32, { transform: numberAttribute });
  /** Copies to render. 0 works it out from the size of the box. */
  readonly repeat = input(0, { transform: numberAttribute });
  /** Stopped by the pause button. Two-way, so your own control can set it. */
  readonly paused = model(false);
  /** Name of the list, e.g. "Customers". */
  readonly ariaLabel = input<string>();
  readonly pauseLabel = input('Pause scrolling');
  readonly playLabel = input('Resume scrolling');

  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  private readonly injector = inject(Injector);
  private readonly onScreen = elInViewport(this.host);

  protected readonly items = contentChildren(ElMarqueeItem);
  private readonly viewport =
    viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly group = viewChild.required<ElementRef<HTMLElement>>('group');

  private readonly boxSize = signal({ width: 0, height: 0 });
  private readonly groupSize = signal({ width: 0, height: 0 });
  private readonly rtl = signal(false);
  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);
  /** Keyboard focus is inside: the track sits at its start so focus is visible. */
  protected readonly rewound = signal(false);

  protected readonly reduced = computed(() => this.motion.reduced());
  protected readonly vertical = computed(
    () => this.direction() === 'up' || this.direction() === 'down',
  );
  /** Length of one set of items plus the gap after it, in px. */
  private readonly period = computed(() => {
    const { width, height } = this.groupSize();
    const length = this.vertical() ? height : width;
    return length > 0 ? length + this.gap() : 0;
  });
  protected readonly ready = computed(
    () => !this.reduced() && this.period() > 0,
  );
  /** The first set is real; these are the decorative copies after it. */
  protected readonly copies = computed(() => {
    if (!this.ready()) {
      return [];
    }
    const box = this.vertical() ? this.boxSize().height : this.boxSize().width;
    // One set scrolls out while the others still have to cover the box.
    const needed = Math.ceil(box / this.period());
    const count = Math.max(needed, Math.floor(this.repeat()), 1);
    return Array.from({ length: Math.min(count, MAX_COPIES) }, (_, i) => i);
  });
  /** In RTL the track grows to the left, so a lap runs the other way. */
  private readonly mirrored = computed(() => this.rtl() && !this.vertical());
  protected readonly shift = computed(() =>
    this.ready()
      ? `${this.mirrored() ? this.period() : -this.period()}px`
      : null,
  );
  protected readonly reversed = computed(() => {
    const backwards =
      this.direction() === 'right' || this.direction() === 'down';
    return backwards !== this.mirrored();
  });
  protected readonly duration = computed(() =>
    this.ready() ? `${this.period() / Math.max(this.speed(), 1)}s` : null,
  );
  protected readonly halted = computed(
    () =>
      this.paused() ||
      !this.onScreen() ||
      this.focused() ||
      (this.pauseOnHover() && this.hovered()),
  );

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    let observer: ResizeObserver | null = null;
    afterNextRender(() => {
      this.measure();
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => this.measure());
        observer.observe(this.viewport().nativeElement);
        observer.observe(this.group().nativeElement);
      }
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }

  private measure(): void {
    const box = this.viewport().nativeElement;
    const group = this.group().nativeElement.getBoundingClientRect();
    this.rtl.set(getComputedStyle(this.host).direction === 'rtl');
    this.boxSize.set({ width: box.clientWidth, height: box.clientHeight });
    this.groupSize.set({ width: group.width, height: group.height });
  }

  protected onFocusIn(event: FocusEvent): void {
    this.focused.set(true);
    const target = event.target as HTMLElement;
    // A click must not move the track under the pointer; Tab may land on an
    // item that has already scrolled out, so go back to the start and show it.
    if (this.ready() && target.matches(':focus-visible')) {
      this.rewound.set(true);
      afterNextRender(
        () => target.scrollIntoView({ block: 'nearest', inline: 'nearest' }),
        { injector: this.injector },
      );
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const viewport = this.viewport().nativeElement;
    if (viewport.contains(event.relatedTarget as Node | null)) {
      return;
    }
    this.focused.set(false);
    this.rewound.set(false);
    viewport.scrollTo({ left: 0, top: 0, behavior: 'instant' });
  }
}
