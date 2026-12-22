import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';

/**
 * Lets the keyboard reach a box once its content is wider or taller than the box (WCAG 2.1.1):
 * it gets `tabindex="0"` and a name, and a `div` or `pre` also a `group` role, so screen readers
 * say what it is. Boxes that fit stay out of the tab order. `group` rather than `region`, because
 * landmarks must have unique names and a page can have many such boxes.
 */
@Directive({
  selector: '[appScrollFocus]',
  host: {
    '[attr.tabindex]': 'scrolls() ? 0 : null',
    '[attr.role]': 'scrolls() && generic ? "group" : null',
    '[attr.aria-label]': 'scrolls() ? appScrollFocus() : null',
  },
})
export class ScrollFocus {
  /** The name read out when the box gets focus, such as "Props" or "Command output". */
  readonly appScrollFocus = input.required<string>();

  protected readonly scrolls = signal(false);
  /** A `ul` or `table` keeps its own role; only a box without one becomes a group. */
  protected readonly generic: boolean;

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    this.generic = ['DIV', 'PRE', 'SPAN'].includes(host.tagName);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() =>
        this.scrolls.set(
          host.scrollWidth > host.clientWidth ||
            host.scrollHeight > host.clientHeight,
        ),
      );
      observer.observe(host);
      if (host.firstElementChild) observer.observe(host.firstElementChild);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
