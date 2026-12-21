import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  numberAttribute,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { ElMotion } from '../motion/motion';
import {
  EL_DOCK,
  type ElDockContext,
  ElDockItem,
  type ElDockOrientation,
} from './dock-item';

export { ElDockItem, type ElDockOrientation } from './dock-item';

/**
 * Bar of icon buttons that grow as the pointer comes near, with a label on
 * hover and focus. A `toolbar`: one Tab stop, arrow keys between items.
 *
 * One pointer listener on the dock writes `--el-dock-scale` on each item, at
 * most once per frame and without change detection. The items' boxes grow, so
 * the row makes room for them. Mouse only; touch, reduced motion and the server
 * keep the items at rest.
 */
@Component({
  selector: 'el-dock',
  templateUrl: './dock.html',
  styleUrl: './dock.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_DOCK, useExisting: ElDock }],
  host: {
    class: 'el-dock',
    '[class.el-dock--vertical]': 'orientation() === "vertical"',
    '[class.el-dock--tracking]': 'tracking()',
    '[class.el-dock--quiet]': 'quiet()',
    '(keydown)': 'onKeydown($event)',
    '(focusin)': 'onFocusIn($event)',
    '(focusout)': 'onFocusOut($event)',
    '(pointerleave)': 'quiet.set(false)',
  },
})
export class ElDock implements ElDockContext {
  /** Size of the item under the pointer, as a multiple of its rest size. */
  readonly magnification = input(1.5, { transform: numberAttribute });
  /** How far from an item the pointer still enlarges it, in px. */
  readonly distance = input(120, { transform: numberAttribute });
  readonly orientation = input<ElDockOrientation>('horizontal');
  readonly ariaLabel = input<string>();

  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(ElMotion);
  protected readonly items = contentChildren(ElDockItem);

  private readonly lastFocused = signal<ElDockItem | null>(null);
  readonly current = computed(() => {
    const enabled = this.items().filter((item) => !item.disabled());
    const last = this.lastFocused();
    return last && enabled.includes(last) ? last : (enabled[0] ?? null);
  });

  /** Follow the pointer closely; off, sizes ease back to rest. */
  protected readonly tracking = signal(false);
  /** Escape hides the label until the pointer or focus moves away. */
  protected readonly quiet = signal(false);

  private frame = 0;
  private pointer: number | null = null;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    const view = this.host.ownerDocument.defaultView;
    const ready = signal(false);
    afterNextRender(() => ready.set(true));

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        return;
      }
      this.pointer =
        this.orientation() === 'vertical' ? event.clientY : event.clientX;
      this.frame ||= view?.requestAnimationFrame(() => this.follow()) ?? 0;
    };
    const onLeave = () => {
      this.pointer = null;
      this.cancel();
      this.settle();
    };

    effect((onCleanup) => {
      if (!ready() || this.motion.reduced()) {
        return;
      }
      this.host.addEventListener('pointermove', onMove, { passive: true });
      this.host.addEventListener('pointerleave', onLeave);
      onCleanup(() => {
        this.host.removeEventListener('pointermove', onMove);
        this.host.removeEventListener('pointerleave', onLeave);
        this.pointer = null;
        this.cancel();
        this.reset();
      });
    });
    inject(DestroyRef).onDestroy(() => this.cancel());
  }

  private cancel(): void {
    if (this.frame) {
      this.host.ownerDocument.defaultView?.cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }

  private follow(): void {
    this.frame = 0;
    if (this.pointer === null) {
      return;
    }
    const start = !this.tracking();
    this.magnify(this.pointer);
    if (start) {
      this.tracking.set(true);
    }
  }

  /** Scales every item by its distance from `at`, a client coordinate on the main axis. */
  private magnify(at: number): void {
    const vertical = this.orientation() === 'vertical';
    const reach = Math.max(this.distance(), 1);
    const extra = Math.max(this.magnification(), 1) - 1;
    const items = untracked(this.items);
    // Read every box before the first write.
    const centres = items.map(({ element }) => {
      const box = element.getBoundingClientRect();
      return vertical ? box.top + box.height / 2 : box.left + box.width / 2;
    });
    items.forEach(({ element }, i) => {
      const near = Math.max(0, 1 - Math.abs(at - centres[i]) / reach);
      // Smoothstep: flat at the pointer and at the edge of the reach.
      const scale = 1 + extra * near * near * (3 - 2 * near);
      element.style.setProperty('--el-dock-scale', scale.toFixed(3));
    });
  }

  private reset(): void {
    this.tracking.set(false);
    for (const { element } of untracked(this.items)) {
      element.style.removeProperty('--el-dock-scale');
    }
  }

  /** Without a pointer, the keyboard-focused item is the large one; otherwise all rest. */
  private settle(): void {
    this.reset();
    const focused = untracked(this.items).find(({ element }) =>
      element.querySelector(':focus-visible'),
    );
    if (!focused || this.motion.reduced()) {
      return;
    }
    const box = focused.element.getBoundingClientRect();
    this.magnify(
      this.orientation() === 'vertical'
        ? box.top + box.height / 2
        : box.left + box.width / 2,
    );
  }

  protected onFocusIn(event: FocusEvent): void {
    this.quiet.set(false);
    const item = this.items().find(({ element }) =>
      element.contains(event.target as Node),
    );
    if (item) {
      this.lastFocused.set(item);
    }
    if (this.pointer === null) {
      this.settle();
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    if (
      this.pointer === null &&
      !this.host.contains(event.relatedTarget as Node | null)
    ) {
      this.reset();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.quiet.set(true);
      return;
    }
    const enabled = this.items().filter((item) => !item.disabled());
    const at = enabled.findIndex(({ element }) =>
      element.contains(event.target as Node),
    );
    if (at < 0) {
      return;
    }
    const vertical = this.orientation() === 'vertical';
    const rtl = !vertical && getComputedStyle(this.host).direction === 'rtl';
    const forward = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const count = enabled.length;
    const next = {
      [forward]: (at + 1) % count,
      [back]: (at - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) {
      return;
    }
    event.preventDefault();
    enabled[next].focus();
  }
}
