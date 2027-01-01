import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { ElIcon, type ElIconSource } from '../icon/icon';
import { elIconArrowUp } from '../icon/icons';
import { ElMotion } from '../motion/motion';
import type { ElFabPosition } from './fab';

/**
 * A round button that appears once the reader has scrolled `threshold` pixels, and scrolls
 * back to the top: smoothly, or at once under reduced motion. Focus then moves to
 * `focusTarget`, so keyboard users start from the top too.
 */
@Component({
  selector: 'el-back-to-top',
  template: `<button
    type="button"
    class="el-back-to-top__button"
    [attr.aria-label]="label()"
    (click)="toTop()"
  >
    <el-icon [icon]="icon()" />
  </button>`,
  styleUrl: './back-to-top.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElIcon],
  host: {
    class: 'el-back-to-top',
    '[class.el-back-to-top--shown]': 'shown()',
    '[class.el-back-to-top--contained]': '!fixed()',
    '[class.el-back-to-top--top]': 'position().startsWith("top")',
    '[class.el-back-to-top--start]': 'position().endsWith("start")',
    '[class.el-back-to-top--still]': 'motion.reduced()',
    '[attr.inert]': 'shown() ? null : ""',
  },
})
export class ElBackToTop {
  protected readonly motion = inject(ElMotion);
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Pixels scrolled before the button appears. */
  readonly threshold = input(400);
  /** The element that scrolls. Unset, the page scrolls. */
  readonly scrollRoot = input<HTMLElement | null | undefined>(undefined);
  /** Gets focus after scrolling up, such as the page's main heading. Unset: the scroll root, or the page. */
  readonly focusTarget = input<HTMLElement | null | undefined>(undefined);
  readonly label = input('Back to top');
  readonly icon = input<ElIconSource>(elIconArrowUp);
  readonly position = input<ElFabPosition>('bottom-end');
  /** Fixed to the viewport. False places it in the nearest positioned parent instead. */
  readonly fixed = input(true, { transform: booleanAttribute });

  protected readonly shown = signal(false);
  private browser = false;
  private teardown: (() => void) | null = null;

  constructor() {
    afterNextRender(() => {
      this.browser = true;
      this.listen();
    });
    effect(() => {
      this.scrollRoot();
      this.threshold();
      if (untracked(() => this.browser)) {
        untracked(() => this.listen());
      }
    });
    inject(DestroyRef).onDestroy(() => this.teardown?.());
  }

  /** Scrolls to the top and moves focus. */
  toTop(): void {
    const behavior: ScrollBehavior = this.motion.reduced()
      ? 'instant'
      : 'smooth';
    const root = this.scrollRoot();
    const doc = this.host.ownerDocument;
    if (root) {
      root.scrollTo({ top: 0, behavior });
    } else {
      doc.defaultView?.scrollTo({ top: 0, behavior });
    }
    const target = this.focusTarget() ?? root ?? doc.body;
    if (target) {
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
      }
      target.focus({ preventScroll: true });
    }
  }

  private listen(): void {
    this.teardown?.();
    const root = this.scrollRoot();
    const view = this.host.ownerDocument.defaultView;
    const scroller: HTMLElement | Window | null = root ?? view;
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = root ? root.scrollTop : (view?.scrollY ?? 0);
      this.shown.set(top >= Math.max(0, Number(this.threshold()) || 0));
    };
    const onScroll = () => {
      if (!frame && view) {
        frame = view.requestAnimationFrame(update);
      }
    };
    scroller?.addEventListener('scroll', onScroll, { passive: true });
    update();
    this.teardown = () => {
      scroller?.removeEventListener('scroll', onScroll);
      if (frame) {
        view?.cancelAnimationFrame(frame);
      }
    };
  }
}
