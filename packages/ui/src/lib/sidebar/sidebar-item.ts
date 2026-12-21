import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { ElIcon, type ElIconSource } from '../icon/icon';
import { EL_SIDEBAR, EL_SIDEBAR_SECTION } from './sidebar.token';

/** Your own icon, logo or avatar at the start of an item. */
@Directive({ selector: '[elSidebarLeading]' })
export class ElSidebarLeading {}

/**
 * One row of the sidebar, on your own `<a>` or `<button>` with the label as its
 * text, so `routerLink`,
 * `routerLinkActive`, `target` and menu triggers work as usual. The current
 * page is marked with `aria-current`: set it with `active`, or let the router
 * do it with `routerLinkActive ariaCurrentWhenActive="page"`.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- sits on your own link or button
  selector: 'a[elSidebarItem], button[elSidebarItem]',
  imports: [ElIcon],
  templateUrl: './sidebar-item.html',
  styleUrl: './sidebar-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-sidebar-item',
    '[class.el-sidebar-item--collapsed]': 'context.collapsed()',
    '[class.el-sidebar-item--nested]': 'nested',
    '[class.el-sidebar-item--tall]': '!!sublabel()',
    '[attr.type]': 'link ? null : "button"',
    '[attr.aria-current]': 'active() ? "page" : null',
    '(click)': 'onClick($event)',
  },
})
export class ElSidebarItem {
  /** Second line, for a workspace or an account row. */
  readonly sublabel = input('');
  /** Icon object or name for `el-icon`. Without one, the closed sidebar shows the first letter. */
  readonly icon = input<ElIconSource>('');
  readonly active = input(false, { transform: booleanAttribute });

  protected readonly context = inject(EL_SIDEBAR);
  protected readonly nested = !!inject(EL_SIDEBAR_SECTION, { optional: true });
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly link = this.host.localName === 'a';
  private readonly leading = contentChild(ElSidebarLeading);

  protected readonly initial = computed(() => {
    if (!this.context.collapsed() || this.icon() || this.leading()) {
      return '';
    }
    const label = this.host.querySelector('.el-sidebar-item__label');
    return ([...(label?.textContent ?? '').trim()][0] ?? '').toUpperCase();
  });

  protected onClick(event: Event): void {
    const { ctrlKey, metaKey, shiftKey } = event as MouseEvent;
    const newTab = ctrlKey || metaKey || shiftKey;
    if (this.link && !newTab) {
      this.context.followed();
    }
  }
}
