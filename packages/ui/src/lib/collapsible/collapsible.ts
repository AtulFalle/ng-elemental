import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  inject,
  input,
  model,
} from '@angular/core';

let nextId = 0;

/**
 * One section that opens and closes: a "Show 3 more" list, or advanced settings under a
 * form. Put an `elCollapsibleTrigger` button and an `el-collapsible-content` inside.
 */
@Component({
  selector: 'el-collapsible',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-collapsible',
    '[class.el-collapsible--open]': 'open()',
    '[attr.data-state]': 'open() ? "open" : "closed"',
  },
})
export class ElCollapsible {
  /** Open or closed, two-way with `[(open)]`. */
  readonly open = model(false);
  /** The trigger does nothing while disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Id of the content, for `aria-controls` on the trigger. */
  readonly contentId = `el-collapsible-${nextId++}`;

  toggle(): void {
    if (!this.disabled()) {
      this.open.set(!this.open());
    }
  }
}

/**
 * `el-button` renders a native `<button>` inside its host, and that is the element screen
 * readers and the keyboard meet, so the state goes there.
 */
function stateTarget(host: HTMLElement): HTMLElement {
  return host.localName === 'el-button'
    ? (host.querySelector<HTMLElement>(':scope > button') ?? host)
    : host;
}

function setAttr(el: HTMLElement, name: string, value: string | null): void {
  if (value === null) {
    el.removeAttribute(name);
  } else if (el.getAttribute(name) !== value) {
    el.setAttribute(name, value);
  }
}

/** Opens and closes the `el-collapsible` around it. Put it on a `button` or `el-button`. */
@Directive({
  selector: '[elCollapsibleTrigger]',
  host: {
    '[attr.aria-expanded]': 'wrapsButton ? null : collapsible.open()',
    '[attr.aria-controls]': 'wrapsButton ? null : collapsible.contentId',
    '[attr.aria-disabled]':
      'wrapsButton ? null : collapsible.disabled() || null',
    '(click)': 'collapsible.toggle()',
  },
})
export class ElCollapsibleTrigger {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly collapsible = inject(ElCollapsible);
  protected readonly wrapsButton = this.host.localName === 'el-button';

  constructor() {
    if (this.wrapsButton) {
      afterRenderEffect(() => {
        const el = stateTarget(this.host);
        setAttr(el, 'aria-expanded', String(this.collapsible.open()));
        setAttr(el, 'aria-controls', this.collapsible.contentId);
        setAttr(
          el,
          'aria-disabled',
          this.collapsible.disabled() ? 'true' : null,
        );
      });
    }
  }
}

/**
 * The part that opens and closes, with the same height motion as the accordion. Closed,
 * it is `inert`: nothing in it can be reached with Tab or read by screen readers.
 */
@Component({
  selector: 'el-collapsible-content',
  template: '<div class="el-collapsible-content__inner"><ng-content /></div>',
  styleUrl: './collapsible.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-collapsible-content',
    '[class.el-collapsible-content--open]': 'collapsible.open()',
    '[class.el-collapsible-content--preview]': '!!previewHeight()',
    '[id]': 'collapsible.contentId',
    '[attr.inert]': 'collapsible.open() ? null : ""',
    '[style.--el-collapsible-preview]': 'previewHeight() || null',
  },
})
export class ElCollapsibleContent {
  protected readonly collapsible = inject(ElCollapsible);
  /**
   * Height shown while closed, such as `4.5rem` for three lines of text, with a fade at
   * the end. Empty hides the content completely.
   */
  readonly previewHeight = input('');
}
