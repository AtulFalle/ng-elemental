import {
  afterNextRender,
  afterRenderEffect,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
} from '@angular/core';
import { EL_POPOVER } from './popover.token';

/**
 * `el-button` renders a native `<button>` inside its host. Screen readers and the keyboard
 * meet that inner button, so the popover state and focus belong on it, not on the
 * `el-button` element. Any other host is the target itself.
 */
function focusTarget(host: HTMLElement): HTMLElement {
  if (host.localName === 'el-button') {
    return host.querySelector<HTMLElement>(':scope > button') ?? host;
  }
  return host;
}

@Directive({
  selector: '[elPopoverTrigger]',
  host: {
    // On `el-button` these go to the inner button instead (see `focusTarget`).
    '[attr.aria-haspopup]': 'wrapsButton ? null : "dialog"',
    '[attr.aria-expanded]': 'wrapsButton ? null : popover.open()',
    '[attr.aria-controls]':
      'wrapsButton || !popover.open() ? null : popover.panelId',
    '[attr.aria-disabled]': 'wrapsButton ? null : popover.disabled() || null',
    '(click)': 'onClick($event)',
    '(pointerenter)': 'popover.onHoverEnter()',
    '(pointerleave)': 'onLeave($event)',
    '(keydown.enter)': 'onActivate($event)',
    '(keydown.space)': 'onActivate($event)',
  },
})
export class ElPopoverTrigger {
  private readonly host = inject(ElementRef<HTMLElement>);
  protected readonly popover = inject(EL_POPOVER);

  /** True when the host is `el-button`, whose inner button carries the state. */
  protected readonly wrapsButton = this.host.nativeElement.localName === 'el-button';

  constructor() {
    const host: HTMLElement = this.host.nativeElement;
    this.popover.registerTrigger(host);
    let target: HTMLElement = host;
    inject(DestroyRef).onDestroy(() => {
      this.popover.unregisterTrigger(host);
      this.popover.unregisterTrigger(target);
    });

    if (!this.wrapsButton) {
      return;
    }
    // The inner button exists once `el-button` has rendered: register it so focus can return
    // to it, and keep its ARIA state in sync.
    afterNextRender(() => {
      target = focusTarget(host);
      this.popover.registerTrigger(target);
    });
    afterRenderEffect(() => {
      const button = focusTarget(host);
      const open = this.popover.open();
      setAttr(button, 'aria-haspopup', 'dialog');
      setAttr(button, 'aria-expanded', String(open));
      setAttr(button, 'aria-controls', open ? this.popover.panelId : null);
      setAttr(button, 'aria-disabled', this.popover.disabled() ? 'true' : null);
    });
  }

  protected onClick(event: Event): void {
    if (this.popover.disabled() || this.popover.trigger() !== 'click') {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.popover.toggle();
  }

  protected onActivate(event: Event): void {
    if (this.popover.disabled()) {
      return;
    }
    event.preventDefault();
    if (this.popover.trigger() === 'click') {
      this.popover.toggle();
      return;
    }
    if (!this.popover.open()) {
      this.popover.openPanel();
    }
  }

  protected onLeave(event: PointerEvent): void {
    this.popover.onHoverLeave(event);
  }
}

function setAttr(el: HTMLElement, name: string, value: string | null): void {
  if (value === null) {
    el.removeAttribute(name);
  } else if (el.getAttribute(name) !== value) {
    el.setAttribute(name, value);
  }
}
