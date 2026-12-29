import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  numberAttribute,
  viewChild,
} from '@angular/core';
import { ElIcon } from '../icon/icon';
import { elIconChevronDown } from '../icon/icons';
import { EL_NAVIGATION_MENU } from './navigation-menu.token';

let nextItemId = 0;

/**
 * One entry of `el-navigation-menu`. With a `label` it is a button that opens a panel of
 * the content inside it (usually `el-navigation-menu-group`s). Without one, it holds a
 * top-level `<a elNavigationMenuLink>`.
 */
@Component({
  selector: 'el-navigation-menu-item',
  imports: [ElIcon],
  templateUrl: './navigation-menu-item.html',
  styleUrl: './navigation-menu-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-navigation-menu-item',
    role: 'listitem',
    '[class.el-navigation-menu-item--open]': 'isOpen()',
    '[class.el-navigation-menu-item--trigger]': '!!label()',
    '(keydown.escape)': 'onEscape($event)',
  },
})
export class ElNavigationMenuItem {
  private readonly menu = inject(EL_NAVIGATION_MENU);
  private readonly triggerRef = viewChild<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');

  /** Text of the button that opens the panel. Leave it out for a plain link. */
  readonly label = input('');
  /** Columns of groups in the panel on wide screens. */
  readonly columns = input(2, { transform: numberAttribute });

  readonly id = `el-navigation-menu-item-${nextItemId++}`;
  protected readonly panelId = `${this.id}-panel`;
  protected readonly chevron = elIconChevronDown;

  readonly isOpen = computed(() => this.menu.openId() === this.id);

  constructor() {
    // Report the open panel's size, so the background behind it can follow.
    let observer: ResizeObserver | null = null;
    afterRenderEffect(() => {
      observer?.disconnect();
      observer = null;
      const panel = this.panelRef()?.nativeElement;
      if (!panel || !this.label() || !this.isOpen() || typeof ResizeObserver === 'undefined') {
        return;
      }
      observer = new ResizeObserver(() =>
        this.menu.setPanelSize(this.id, panel.offsetWidth, panel.offsetHeight),
      );
      observer.observe(panel);
      this.menu.setPanelSize(this.id, panel.offsetWidth, panel.offsetHeight);
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }

  /** Focuses the item's button. */
  focus(options?: FocusOptions): void {
    this.triggerRef()?.nativeElement.focus(options);
  }

  protected onClick(): void {
    if (this.isOpen()) {
      if (!this.menu.openedByHoverJustNow(this.id)) {
        this.menu.close(this.id);
      }
      return;
    }
    this.menu.open(this.id);
  }

  protected onPointerEnter(event: PointerEvent): void {
    if (event.pointerType === 'touch' || this.menu.collapsed()) {
      return;
    }
    this.menu.hoverOpen(this.id);
  }

  protected onPointerLeave(event: PointerEvent): void {
    if (event.pointerType === 'touch') {
      return;
    }
    this.menu.hoverCancel(this.id);
  }

  protected onEscape(event: Event): void {
    if (!this.isOpen()) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.menu.close(this.id);
    this.focus();
  }
}
