import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

export type ElButtonGroupOrientation = 'horizontal' | 'vertical';

/**
 * The buttons a toolbar moves between: native buttons inside `host` that are not disabled,
 * not inside an open menu panel and not inside a nested toolbar.
 */
export function toolbarButtons(host: HTMLElement): HTMLButtonElement[] {
  return Array.from(host.querySelectorAll<HTMLButtonElement>('button')).filter(
    (button) =>
      !button.disabled &&
      !button.closest('[role="menu"]') &&
      button.parentElement?.closest('[role="toolbar"]') === host,
  );
}

/**
 * Shared by `el-button-group` and `el-toggle-group`: the group role and name, the joined
 * shape, and with `toolbar` one tab stop and arrow keys between the buttons.
 */
@Directive({
  host: {
    '[attr.role]': 'toolbar() ? "toolbar" : "group"',
    '[attr.aria-label]': 'ariaLabel() || null',
    '[attr.aria-orientation]':
      'toolbar() && orientation() === "vertical" ? "vertical" : null',
    '[class.el-button-group--vertical]': 'orientation() === "vertical"',
    '[class.el-button-group--attached]': 'attached()',
    '(keydown)': 'onKeydown($event)',
    '(focusin)': 'onFocusIn($event)',
  },
})
export abstract class ElButtonGroupBase {
  protected readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  /** Name of the group, such as "Text style". Screen readers read it on entering. */
  readonly ariaLabel = input('');
  readonly orientation = input<ElButtonGroupOrientation>('horizontal');
  /**
   * Makes the group a toolbar: one tab stop, and the arrow keys move between its buttons,
   * including the buttons of groups inside it.
   */
  readonly toolbar = input(false, { transform: booleanAttribute });
  /** Joins the buttons into one shape. Turn it off for a toolbar that holds groups. */
  readonly attached = input(true, { transform: booleanAttribute });

  /** The button that is the tab stop of the toolbar. */
  private current: HTMLButtonElement | null = null;
  /** Buttons whose `tabindex` this group set, so it can take it off again. */
  private readonly managed = new Set<HTMLButtonElement>();

  constructor() {
    afterRenderEffect(() => {
      this.toolbar();
      this.syncTabStops();
    });
    afterNextRender(() => {
      const observer = new MutationObserver(() => this.syncTabStops());
      observer.observe(this.host, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['disabled'],
      });
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected onFocusIn(event: FocusEvent): void {
    if (!this.toolbar()) {
      return;
    }
    const target = event.target as HTMLElement;
    if (
      target instanceof HTMLButtonElement &&
      toolbarButtons(this.host).includes(target)
    ) {
      this.current = target;
      this.syncTabStops();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (
      !this.toolbar() ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }
    const buttons = toolbarButtons(this.host);
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (index < 0) {
      return;
    }
    const vertical = this.orientation() === 'vertical';
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    const prev = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    let to: number;
    switch (event.key) {
      case prev:
        to = (index - 1 + buttons.length) % buttons.length;
        break;
      case next:
        to = (index + 1) % buttons.length;
        break;
      case 'Home':
        to = 0;
        break;
      case 'End':
        to = buttons.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.current = buttons[to];
    this.syncTabStops();
    buttons[to].focus();
  }

  /** In a toolbar only one button is in the tab order: the last focused, a pressed one or the first. */
  private syncTabStops(): void {
    if (!this.toolbar()) {
      for (const button of this.managed) {
        button.removeAttribute('tabindex');
      }
      this.managed.clear();
      return;
    }
    const buttons = toolbarButtons(this.host);
    if (!this.current || !buttons.includes(this.current)) {
      this.current =
        buttons.find((b) => b.getAttribute('aria-pressed') === 'true') ??
        buttons[0] ??
        null;
    }
    for (const button of this.managed) {
      if (!buttons.includes(button)) {
        button.removeAttribute('tabindex');
        this.managed.delete(button);
      }
    }
    for (const button of buttons) {
      button.tabIndex = button === this.current ? 0 : -1;
      this.managed.add(button);
    }
  }
}

/**
 * Joins buttons, toggles and a menu trigger into one shape: a split button (Save with a
 * menu next to it), or a set of related actions. With `toolbar` it is one tab stop and the
 * arrow keys move between the buttons.
 */
@Component({
  selector: 'el-button-group',
  template: '<ng-content />',
  styleUrl: './button-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-button-group' },
})
export class ElButtonGroup extends ElButtonGroupBase {}
