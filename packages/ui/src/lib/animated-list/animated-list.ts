import { NgTemplateOutlet } from '@angular/common';
import {
  type AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  output,
  signal,
  TemplateRef,
  untracked,
} from '@angular/core';
import { ElMotion } from '../motion/motion';

export type ElAnimatedListPreset = 'fade' | 'slide-up' | 'slide-left' | 'scale';

export interface ElAnimatedListItemContext<T> {
  $implicit: T;
  index: number;
}

interface Row<T> {
  readonly item: T;
  readonly key: unknown;
  /** Position among the items that arrived together; sets the delay. */
  readonly order: number;
  /** Joined a list that already had items, so its height grows in. */
  readonly grows: boolean;
}

/** The template for one item. `let-item` is the item, `let-index="index"` its position. */
@Directive({ selector: 'ng-template[elAnimatedListItem]' })
export class ElAnimatedListItem {
  readonly template =
    inject<TemplateRef<ElAnimatedListItemContext<unknown>>>(TemplateRef);
}

/**
 * List whose items animate in and out. The first items enter one after another;
 * later ones grow into place, and a removed item fades while its height
 * collapses, then leaves the DOM.
 *
 * Each item sits in a wrapper the list owns, because Angular runs leave
 * animations only on the element that is removed, not on elements inside it.
 * Under reduced motion items appear and disappear at once.
 */
@Component({
  selector: 'el-animated-list',
  imports: [NgTemplateOutlet],
  templateUrl: './animated-list.html',
  styleUrl: './animated-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-animated-list',
    '[class.el-animated-list--fade]': 'preset() === "fade"',
    '[class.el-animated-list--slide-up]': 'preset() === "slide-up"',
    '[class.el-animated-list--slide-left]': 'preset() === "slide-left"',
    '[class.el-animated-list--scale]': 'preset() === "scale"',
    '[class.el-animated-list--reduced]': 'reduced()',
    '[style.--el-animated-list-stagger]': 'stagger() + "ms"',
  },
})
export class ElAnimatedList<T> {
  readonly items = input.required<readonly T[]>();
  /** Identity of an item. Needed when items are re-created, e.g. after a refetch. */
  readonly trackBy = input<(item: T) => unknown>((item) => item);
  readonly preset = input<ElAnimatedListPreset>('slide-up');
  /** Delay between items that arrive together, in ms. */
  readonly stagger = input(40, { transform: numberAttribute });
  /** Show at most this many; the oldest leave. 0 shows all. */
  readonly maxVisible = input(0, { transform: numberAttribute });
  /** Which end of `items` is the newest, so `maxVisible` knows which to drop. */
  readonly newest = input<'first' | 'last'>('first');
  /** Text to announce for each new item. Off when not set. */
  readonly announce = input<((item: T) => string) | null>(null);
  readonly ariaLabel = input<string>();
  /** `none` when the template brings its own list item, such as `el-list-item`. */
  readonly itemRole = input<'listitem' | 'none'>('listitem');

  /** The item left the DOM: removed from `items`, or pushed out by `maxVisible`. */
  readonly itemLeft = output<T>();

  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  private destroyed = false;

  protected readonly template = contentChild.required(ElAnimatedListItem);
  protected readonly reduced = computed(() => this.motion.reduced());
  protected readonly message = signal('');

  private readonly shown = computed(() => {
    const items = this.items();
    const max = Math.floor(this.maxVisible());
    if (!(max > 0) || items.length <= max) {
      return items;
    }
    return this.newest() === 'first' ? items.slice(0, max) : items.slice(-max);
  });

  protected readonly rows = linkedSignal<readonly T[], readonly Row<T>[]>({
    source: this.shown,
    computation: (items, previous) => {
      const key = untracked(this.trackBy);
      const before = new Map(previous?.value.map((row) => [row.key, row]));
      let order = 0;
      return items.map((item) => {
        const id = key(item);
        const old = before.get(id);
        return old
          ? { ...old, item }
          : { item, key: id, order: order++, grows: before.size > 0 };
      });
    },
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));

    let known: ReadonlySet<unknown> | null = null;
    effect(() => {
      const rows = this.rows();
      const announce = this.announce();
      const seen = known;
      known = new Set(rows.map((row) => row.key));
      if (!announce || !seen) {
        return;
      }
      const text = rows
        .filter((row) => !seen.has(row.key))
        .map((row) => announce(row.item))
        .join(', ');
      if (text) {
        this.message.set(text);
      }
    });
  }

  protected onLeave(event: AnimationCallbackEvent, item: T): void {
    const element = event.target as HTMLElement;
    const finish = () => {
      event.animationComplete();
      if (!this.destroyed) {
        this.itemLeft.emit(item);
      }
    };
    this.moveFocus(element);
    // On its way out: not clickable, not read.
    element.inert = true;
    if (this.reduced()) {
      finish();
      return;
    }
    element.classList.add('el-animated-list__item--leave');
    const animations = element.getAnimations?.({ subtree: true }) ?? [];
    void Promise.allSettled(
      animations
        // Only ours: an endless animation in the content would never finish.
        .filter(
          ({ effect: e }) =>
            e?.getComputedTiming().endTime !== Infinity &&
            this.isPart((e as KeyframeEffect | null)?.target ?? null, element),
        )
        .map((animation) => animation.finished),
    ).then(finish);
  }

  private isPart(target: Element | null, item: Element): boolean {
    return target === item || target?.parentElement === item;
  }

  /** Removing the item that has focus would drop focus to the page; hand it to a neighbour. */
  private moveFocus(leaving: HTMLElement): void {
    if (!leaving.contains(leaving.ownerDocument.activeElement)) {
      return;
    }
    const items = Array.from(
      this.host.querySelectorAll<HTMLElement>(
        ':scope > .el-animated-list__items > .el-animated-list__item',
      ),
    );
    const at = items.indexOf(leaving);
    const next =
      items.slice(at + 1).find((item) => !item.inert) ??
      items
        .slice(0, at)
        .reverse()
        .find((item) => !item.inert);
    if (!next) {
      return;
    }
    next.tabIndex = -1;
    next.addEventListener('blur', () => next.removeAttribute('tabindex'), {
      once: true,
    });
    next.focus({ preventScroll: true });
  }
}
