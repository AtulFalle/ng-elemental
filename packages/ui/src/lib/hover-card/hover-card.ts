import {
  afterRenderEffect,
  ApplicationRef,
  booleanAttribute,
  ComponentRef,
  createComponent,
  DestroyRef,
  Directive,
  ElementRef,
  EnvironmentInjector,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  TemplateRef,
  untracked,
} from '@angular/core';
import { elLeaveElement } from '../motion/motion';
import {
  popoverPanelPosition,
  type ElPopoverPlacement,
} from '../popover/popover-position';
import { ElHoverCardPanel } from './hover-card-panel';

export type ElHoverCardPlacement = ElPopoverPlacement;

/**
 * Shows a preview card after the pointer rests on (or keyboard focus reaches)
 * the host element. The card stays open while the pointer is over it.
 *
 * ```html
 * <a href="/u/priya" [elHoverCard]="profile">@priya</a>
 * <ng-template #profile>…</ng-template>
 * ```
 */
@Directive({
  selector: '[elHoverCard]',
  host: {
    '(mouseenter)': 'scheduleOpen()',
    '(mouseleave)': 'scheduleClose()',
    '(focusin)': 'scheduleOpen()',
    '(focusout)': 'scheduleClose()',
    '(document:keydown.escape)': 'closeNow()',
    '[attr.aria-describedby]': 'describedBy()',
  },
})
export class ElHoverCard {
  private static nextId = 0;

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly panelId = `el-hover-card-${ElHoverCard.nextId++}`;

  /** Template rendered inside the card. */
  readonly elHoverCard = input.required<TemplateRef<unknown> | null>();
  readonly elHoverCardPlacement = input<ElHoverCardPlacement>('bottom');
  /** Ms the pointer must rest on the trigger before the card opens. */
  readonly elHoverCardOpenDelay = input(500, { transform: numberAttribute });
  /** Ms before closing after the pointer leaves trigger and card. */
  readonly elHoverCardCloseDelay = input(300, { transform: numberAttribute });
  readonly elHoverCardDisabled = input(false, { transform: booleanAttribute });
  readonly elHoverCardOpen = model(false);

  private panelRef: ComponentRef<ElHoverCardPanel> | null = null;
  private readonly mounted = signal(false);
  private openTimer: ReturnType<typeof setTimeout> | null = null;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly onReposition = () => this.position();

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.clearTimers();
      this.unmount(true);
    });

    afterRenderEffect(() => {
      const open = this.elHoverCardOpen();
      const content = this.elHoverCard();
      const disabled = this.elHoverCardDisabled();
      this.elHoverCardPlacement();
      if (!open || !content || disabled) {
        untracked(() => this.unmount());
        return;
      }
      untracked(() => {
        this.mount(content);
        this.position();
      });
    });
  }

  protected describedBy(): string | null {
    return this.mounted() ? this.panelId : null;
  }

  protected scheduleOpen(): void {
    if (this.elHoverCardDisabled() || !this.elHoverCard()) {
      return;
    }
    this.clearTimers();
    if (this.elHoverCardOpen()) {
      return;
    }
    this.openTimer = setTimeout(
      () => this.elHoverCardOpen.set(true),
      this.elHoverCardOpenDelay(),
    );
  }

  protected scheduleClose(): void {
    this.clearTimers();
    if (!this.elHoverCardOpen()) {
      return;
    }
    this.closeTimer = setTimeout(
      () => this.elHoverCardOpen.set(false),
      this.elHoverCardCloseDelay(),
    );
  }

  protected closeNow(): void {
    this.clearTimers();
    this.elHoverCardOpen.set(false);
  }

  private mount(content: TemplateRef<unknown>): void {
    if (typeof document === 'undefined') {
      return;
    }
    if (!this.panelRef) {
      const ref = createComponent(ElHoverCardPanel, {
        environmentInjector: this.environmentInjector,
      });
      document.body.appendChild(ref.location.nativeElement);
      this.appRef.attachView(ref.hostView);
      ref.instance.pointerEnter.subscribe(() => this.clearTimers());
      ref.instance.pointerLeave.subscribe(() => this.scheduleClose());
      ref.setInput('panelId', this.panelId);
      this.panelRef = ref;
      this.mounted.set(true);
      window.addEventListener('scroll', this.onReposition, true);
      window.addEventListener('resize', this.onReposition);
    }
    this.panelRef.setInput('content', content);
    this.panelRef.changeDetectorRef.detectChanges();
  }

  private position(): void {
    const ref = this.panelRef;
    if (!ref) {
      return;
    }
    const panelEl = (ref.location.nativeElement as HTMLElement)
      .firstElementChild as HTMLElement | null;
    if (!panelEl) {
      return;
    }
    const trigger = this.host.nativeElement.getBoundingClientRect();
    const panel = panelEl.getBoundingClientRect();
    const coords = popoverPanelPosition({
      trigger,
      panelWidth: panel.width,
      panelHeight: panel.height,
      placement: this.elHoverCardPlacement(),
      rtl: getComputedStyle(this.host.nativeElement).direction === 'rtl',
      viewWidth: window.innerWidth,
      viewHeight: window.innerHeight,
    });
    ref.setInput('left', coords.left);
    ref.setInput('top', coords.top);
    ref.setInput('placement', coords.placement);
    ref.changeDetectorRef.detectChanges();
  }

  /** The card fades out, unless its trigger is being destroyed (`now`). */
  private unmount(now = false): void {
    window.removeEventListener('scroll', this.onReposition, true);
    window.removeEventListener('resize', this.onReposition);
    const ref = this.panelRef;
    if (!ref) {
      return;
    }
    this.panelRef = null;
    this.mounted.set(false);
    const remove = () => {
      this.appRef.detachView(ref.hostView);
      ref.destroy();
    };
    const card = (ref.location.nativeElement as HTMLElement)
      .firstElementChild as HTMLElement | null;
    if (now || !card) {
      remove();
      return;
    }
    void elLeaveElement(card, (element) =>
      element.classList.add('el-hover-card--leave'),
    ).then(remove);
  }

  private clearTimers(): void {
    if (this.openTimer !== null) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }
}
