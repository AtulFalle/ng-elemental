import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { ElMotion } from '../motion/motion';
import { EL_NAVIGATION_MENU, type ElNavigationMenuContext } from './navigation-menu.token';

export { ElNavigationMenuItem } from './navigation-menu-item';
export { ElNavigationMenuGroup } from './navigation-menu-group';
export {
  ElNavigationMenuDescription,
  ElNavigationMenuLink,
} from './navigation-menu-link';
export { EL_NAVIGATION_MENU, type ElNavigationMenuContext } from './navigation-menu.token';

/** How long a hover opens a panel after it, and keeps it open after leaving, by default. */
export const EL_NAVIGATION_MENU_DELAYS = { open: 150, close: 300 } as const;

/**
 * Top-bar navigation whose items open flyout panels of grouped links. It follows the
 * disclosure navigation pattern: each trigger is a button with `aria-expanded`, the panel
 * follows it in the tab order, and links stay links. One panel is open at a time; the
 * panel background animates between sizes. Below `collapseAt` pixels of its own width the
 * items stack and panels open in place.
 */
@Component({
  selector: 'el-navigation-menu',
  templateUrl: './navigation-menu.html',
  styleUrl: './navigation-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: EL_NAVIGATION_MENU, useExisting: ElNavigationMenu }],
  host: {
    class: 'el-navigation-menu',
    '[class.el-navigation-menu--open]': 'openId() !== null',
    '[class.el-navigation-menu--collapsed]': 'collapsed()',
    '[class.el-navigation-menu--reduced]': 'motion.reduced()',
    '[style.--el-navigation-menu-panel-width.px]': 'panelWidth()',
    '[style.--el-navigation-menu-panel-height.px]': 'panelHeight()',
    '[style.--el-navigation-menu-room.px]': 'room()',
    '(pointerenter)': 'onPointerEnter($event)',
    '(pointerleave)': 'onPointerLeave($event)',
    '(focusout)': 'onFocusOut($event)',
    '(click)': 'onClick($event)',
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class ElNavigationMenu implements ElNavigationMenuContext {
  protected readonly motion = inject(ElMotion);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Name of the `<nav>` landmark, such as "Main". */
  readonly ariaLabel = input('Main');
  /**
   * Below this width of the menu, in pixels, the items stack and panels open in place.
   * They also stack whenever they do not fit on one row.
   */
  readonly collapseAt = input(0, { transform: numberAttribute });
  /** Milliseconds a pointer rests on a trigger before its panel opens. */
  readonly openDelay = input(EL_NAVIGATION_MENU_DELAYS.open, { transform: numberAttribute });
  /** Milliseconds a panel stays open after the pointer leaves the menu. */
  readonly closeDelay = input(EL_NAVIGATION_MENU_DELAYS.close, { transform: numberAttribute });

  readonly openId = signal<string | null>(null);
  private readonly width = signal<number | null>(null);
  /** Width the items need on one row, measured while they are on one row. */
  private readonly rowWidth = signal(0);
  readonly collapsed = computed(() => {
    const width = this.width();
    return width !== null && width < Math.max(this.collapseAt(), this.rowWidth());
  });

  /** Width from the menu's start edge to the window's far edge, less a margin. */
  protected readonly room = signal<number | null>(null);
  protected readonly panelWidth = signal(0);
  protected readonly panelHeight = signal(0);
  /** False until a panel was measured, so the first one does not grow from nothing. */
  protected readonly sized = signal(false);

  private openTimer: ReturnType<typeof setTimeout> | null = null;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingId: string | null = null;
  private hoverOpenedAt = 0;
  private hoverOpenedId: string | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.host.nativeElement;
      const list = el.querySelector<HTMLElement>('.el-navigation-menu__list');
      const measure = () => {
        // On one row the list is as wide as its items; stacked, it is not, so keep the last.
        if (list && !this.collapsed()) {
          this.rowWidth.set(list.offsetWidth);
        }
        this.width.set(el.clientWidth);
      };
      measure();
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      if (list) {
        observer.observe(list);
      }
      destroyRef.onDestroy(() => observer.disconnect());
    });
    destroyRef.onDestroy(() => this.clearTimers());
  }

  open(id: string): void {
    this.clearTimers();
    this.measureRoom();
    this.openId.set(id);
  }

  close(id?: string): void {
    this.clearTimers();
    if (id === undefined || this.openId() === id) {
      this.openId.set(null);
      this.sized.set(false);
    }
  }

  hoverOpen(id: string): void {
    this.cancelClose();
    if (this.openId() === id) {
      return;
    }
    this.cancelOpen();
    this.pendingId = id;
    this.openTimer = setTimeout(() => {
      this.openTimer = null;
      this.pendingId = null;
      this.hoverOpenedAt = Date.now();
      this.hoverOpenedId = id;
      this.measureRoom();
      this.openId.set(id);
    }, this.openDelay());
  }

  hoverCancel(id: string): void {
    if (this.pendingId === id) {
      this.cancelOpen();
    }
  }

  openedByHoverJustNow(id: string): boolean {
    return this.hoverOpenedId === id && Date.now() - this.hoverOpenedAt < 500;
  }

  setPanelSize(id: string, width: number, height: number): void {
    if (this.openId() !== id) {
      return;
    }
    this.panelWidth.set(width);
    this.panelHeight.set(height);
    // The first panel takes its size at once; later ones animate from the last size.
    if (!this.sized()) {
      setTimeout(() => this.sized.set(true));
    }
  }

  protected onPointerEnter(event: PointerEvent): void {
    if (event.pointerType !== 'touch') {
      this.cancelClose();
    }
  }

  protected onPointerLeave(event: PointerEvent): void {
    if (event.pointerType === 'touch' || this.collapsed()) {
      return;
    }
    this.cancelOpen();
    if (this.openId() === null) {
      return;
    }
    // A panel opened by click or keyboard stays until a click outside, Escape or focus leaves.
    if (this.hoverOpenedId !== this.openId()) {
      return;
    }
    this.cancelClose();
    this.closeTimer = setTimeout(() => {
      this.closeTimer = null;
      this.openId.set(null);
      this.sized.set(false);
    }, this.closeDelay());
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.host.nativeElement.contains(next)) {
      this.close();
    }
  }

  /** Following a link closes the panel, so it is not left open after in-app navigation. */
  protected onClick(event: Event): void {
    const target = event.target as Element | null;
    if (this.openId() !== null && target?.closest?.('a[href]')) {
      this.close();
    }
  }

  onDocumentClick(event: Event): void {
    const target = event.target as Node | null;
    if (this.openId() !== null && target && !this.host.nativeElement.contains(target)) {
      this.close();
    }
  }

  /** Panels start at the menu's start edge; this keeps them inside the window. */
  private measureRoom(): void {
    const el = this.host.nativeElement;
    const rect = el.getBoundingClientRect();
    const viewport = el.ownerDocument.documentElement.clientWidth;
    const rtl = getComputedStyle(el).direction === 'rtl';
    this.room.set(Math.max(0, (rtl ? rect.right : viewport - rect.left) - 16));
  }

  private cancelOpen(): void {
    if (this.openTimer !== null) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    this.pendingId = null;
  }

  private cancelClose(): void {
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }

  private clearTimers(): void {
    this.cancelOpen();
    this.cancelClose();
    this.hoverOpenedId = null;
  }
}
