import {
  afterNextRender,
  afterRenderEffect,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
} from '@angular/core';
import { EL_MENU, EL_MENUBAR } from './menu.token';

/**
 * `el-button` renders a native `<button>` inside its host. Screen readers and the keyboard
 * meet that inner button, so the menu state and focus belong on it, not on the `el-button`
 * element. Any other host (a native button, a menu item, a context-menu area) is the target.
 */
function focusTarget(host: HTMLElement): HTMLElement {
  if (host.localName === 'el-button') {
    return host.querySelector<HTMLElement>(':scope > button') ?? host;
  }
  return host;
}

@Directive({
  selector: '[elMenuTrigger]',
  host: {
    // On `el-button` these go to the inner button instead (see `focusTarget`).
    '[attr.aria-haspopup]': 'wrapsButton ? null : "menu"',
    '[attr.aria-expanded]': 'wrapsButton ? null : ariaExpanded()',
    '[attr.aria-controls]': 'wrapsButton ? null : ariaControls()',
    '[attr.aria-disabled]': 'wrapsButton ? null : menu.disabled() || null',
    '[attr.tabindex]':
      'menu.trigger() === "contextmenu" && !menu.isSubmenu() ? 0 : null',
    '(click)': 'onClick($event)',
    '(contextmenu)': 'onContextMenu($event)',
    '(keydown)': 'onKeydown($event)',
    '(pointerenter)': 'onPointerEnter()',
    '(focusin)': 'onFocusIn()',
  },
})
export class ElMenuTrigger {
  private readonly host = inject(ElementRef<HTMLElement>);
  protected readonly menu = inject(EL_MENU);
  private readonly menubar = inject(EL_MENUBAR, { optional: true });

  /** True when the host is `el-button`, whose inner button carries the state. */
  protected readonly wrapsButton = this.host.nativeElement.localName === 'el-button';
  /** True for a top-level trigger inside `el-menubar`. */
  private readonly inBar = !!this.menubar && !this.menu.isSubmenu();

  constructor() {
    const host: HTMLElement = this.host.nativeElement;
    this.menu.registerTrigger(host);
    let target: HTMLElement = host;
    inject(DestroyRef).onDestroy(() => {
      this.menu.unregisterTrigger(host);
      this.menu.unregisterTrigger(target);
    });

    // The inner button of `el-button` exists once it has rendered: register it so focus
    // returns to it (Escape, menubar arrows).
    if (this.wrapsButton) {
      afterNextRender(() => {
        target = focusTarget(host);
        this.menu.registerTrigger(target);
      });
    }
    afterRenderEffect(() => {
      const el = focusTarget(host);
      if (this.wrapsButton) {
        setAttr(el, 'aria-haspopup', 'menu');
        setAttr(el, 'aria-expanded', this.ariaExpanded());
        setAttr(el, 'aria-controls', this.ariaControls());
        setAttr(el, 'aria-disabled', this.menu.disabled() ? 'true' : null);
      }
      // Inside a menubar the top-level triggers are its menu items, and the bar is one tab
      // stop: arrow keys move between the triggers.
      if (this.inBar) {
        setAttr(el, 'role', 'menuitem');
        setAttr(el, 'tabindex', this.menubar?.isTabStop(this.menu.menuId) ? '0' : '-1');
      }
    });
  }

  /**
   * A context-menu area is not a button, and `aria-expanded` is only allowed on roles that
   * can expand (button, menuitem, combobox…), so the area does not get it.
   */
  protected ariaExpanded(): string | null {
    return this.menu.trigger() === 'contextmenu' && !this.menu.isSubmenu()
      ? null
      : String(this.menu.isOpen());
  }

  protected ariaControls(): string | null {
    return this.menu.isOpen() ? this.menu.panelId : null;
  }

  protected onClick(event: Event): void {
    if (this.menu.disabled()) {
      return;
    }
    if (this.menu.trigger() === 'contextmenu' && !this.menu.isSubmenu()) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.menu.toggle();
  }

  protected onContextMenu(event: MouseEvent): void {
    if (this.menu.disabled() || this.menu.trigger() !== 'contextmenu') {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.menu.setAnchorPoint({ x: event.clientX, y: event.clientY });
    this.menu.openPanel();
  }

  protected onFocusIn(): void {
    if (this.inBar) {
      this.menubar?.setTabStop(this.menu.menuId);
    }
  }

  protected onPointerEnter(): void {
    this.menu.onTriggerPointerEnter();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.menu.disabled()) {
      return;
    }

    if (this.menubar && !this.menu.isSubmenu()) {
      this.menubar.onTriggerKeydown(event, this.menu.menuId);
    }

    if (
      this.menu.trigger() === 'contextmenu' &&
      !this.menu.isSubmenu() &&
      (event.key === 'ContextMenu' ||
        (event.key === 'F10' && event.shiftKey))
    ) {
      event.preventDefault();
      this.openContextMenuAtHost();
      return;
    }

    if (
      event.key === 'ArrowDown' ||
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault();
      this.menu.openPanel();
    }

    if (event.key === 'ArrowUp' && !this.menu.isSubmenu()) {
      event.preventDefault();
      this.menu.openPanel('last');
    }

    if (event.key === 'ArrowRight' && this.menu.isSubmenu()) {
      event.preventDefault();
      this.menu.openPanel();
    }
  }

  private openContextMenuAtHost(): void {
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.menu.setAnchorPoint({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    this.menu.openPanel();
  }
}

function setAttr(el: HTMLElement, name: string, value: string | null): void {
  if (value === null) {
    el.removeAttribute(name);
  } else if (el.getAttribute(name) !== value) {
    el.setAttribute(name, value);
  }
}
