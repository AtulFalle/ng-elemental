import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { type ElIndicator, elSelectionIndicator } from '../motion/motion';
import { ElSheet } from '../sheet/sheet';
import { ElTooltipBubble } from '../tooltip/tooltip-bubble';
import {
  EL_SIDEBAR,
  type ElSidebarCollapsible,
  type ElSidebarPanel,
  type ElSidebarSide,
  type ElSidebarVariant,
} from './sidebar.token';

export { ElSidebarGroup } from './sidebar-group';
export { ElSidebarItem, ElSidebarLeading } from './sidebar-item';
export { ElSidebarLayout } from './sidebar-layout';
export { ElSidebarSection } from './sidebar-section';
export { ElSidebarTrigger } from './sidebar-trigger';
export type {
  ElSidebarCollapsible,
  ElSidebarSide,
  ElSidebarVariant,
} from './sidebar.token';

interface Tip {
  readonly text: string;
  readonly top: number;
  readonly left: number | null;
  readonly right: number | null;
}

const TIP_GAP = 10;

/**
 * App sidebar: a fixed header and footer with a scrolling list between them.
 * Closed, it is a strip of icons with their labels as tooltips, or gone. Below
 * the layout's breakpoint it is a modal sheet.
 */
@Component({
  selector: 'el-sidebar',
  imports: [NgTemplateOutlet, ElSheet, ElTooltipBubble],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-sidebar',
    '[class.el-sidebar--pending]': 'pending()',
    '[class.el-sidebar--mobile]': 'context.mobile()',
    '[class.el-sidebar--collapsed]': 'context.collapsed()',
    '[class.el-sidebar--hidden]': 'hidden()',
    '[class.el-sidebar--end]': 'side() === "end"',
    '[class.el-sidebar--floating]': 'variant() === "floating"',
    '(mouseover)': 'showTip($event)',
    '(mouseleave)': 'tip.set(null)',
    '(focusin)': 'showTip($event)',
    '(focusout)': 'tip.set(null)',
    '(click)': 'tip.set(null)',
    '(document:keydown.escape)': 'tip.set(null)',
  },
})
export class ElSidebar implements ElSidebarPanel {
  private static nextId = 0;

  /** Edge of the layout it sits on. Mirrors in right-to-left pages. */
  readonly side = input<ElSidebarSide>('start');
  readonly variant = input<ElSidebarVariant>('docked');
  readonly collapsible = input<ElSidebarCollapsible>('icon');
  /** Names the navigation, and titles the sheet on narrow screens. */
  readonly ariaLabel = input('Main menu');

  /** `slide` moves the highlight to the new current item; `instant` jumps. */
  readonly indicator = input<ElIndicator>('slide');

  readonly id = `el-sidebar-${ElSidebar.nextId++}`;

  protected readonly context = inject(EL_SIDEBAR);
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Until the browser has measured, CSS hides the sidebar on narrow screens. */
  protected readonly pending = signal(true);
  protected readonly hidden = computed(
    () =>
      !this.context.mobile() &&
      !this.context.expanded() &&
      this.collapsible() === 'offcanvas',
  );
  protected readonly tip = signal<Tip | null>(null);

  private readonly items = viewChild<ElementRef<HTMLElement>>('items');
  /** The router and folded groups change attributes, which no signal reports. */
  private readonly changes = signal(0);
  protected readonly indicated = elSelectionIndicator({
    container: () => this.items()?.nativeElement,
    selector: '.el-sidebar-item[aria-current]:not([inert] *)',
    mode: this.indicator,
    track: () => [this.changes(), this.context.collapsed()],
  });

  constructor() {
    afterNextRender(() => this.pending.set(false));
    inject(DestroyRef).onDestroy(this.context.register(this));

    effect((onCleanup) => {
      const items = this.items()?.nativeElement;
      if (!items || typeof MutationObserver === 'undefined') {
        return;
      }
      const observer = new MutationObserver(() =>
        this.changes.update((count) => count + 1),
      );
      observer.observe(items, {
        subtree: true,
        childList: true,
        attributeFilter: ['aria-current', 'inert'],
      });
      onCleanup(() => observer.disconnect());
    });
  }

  contains(node: Node | null): boolean {
    return this.host.contains(node);
  }

  protected setMobile(open: boolean): void {
    if (!open) {
      this.context.followed();
    }
  }

  /** As icons only, the item under the pointer or the keyboard focus shows its label. */
  protected showTip(event: Event): void {
    const target = event.target as Element;
    const item = target.closest?.('.el-sidebar-item');
    if (
      !item ||
      !this.context.collapsed() ||
      (event.type === 'focusin' && !item.matches(':focus-visible'))
    ) {
      this.tip.set(null);
      return;
    }
    const text =
      item.querySelector('.el-sidebar-item__label')?.textContent?.trim() ?? '';
    const box = item.getBoundingClientRect();
    const view = this.host.ownerDocument.documentElement;
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    const toLeft = (this.side() === 'end') !== rtl;
    this.tip.set({
      text,
      top: box.top + box.height / 2,
      left: toLeft ? null : box.right + TIP_GAP,
      right: toLeft ? view.clientWidth - box.left + TIP_GAP : null,
    });
  }
}
