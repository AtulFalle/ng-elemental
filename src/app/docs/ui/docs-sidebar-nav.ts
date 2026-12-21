import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ElSidebarGroup,
  ElSidebarItem,
} from '@ng-elemental/ui/sidebar/sidebar';
import { DOC_NAV, DOC_REFERENCE_LINKS } from '../nav';

/** Pages of the docs, for the content of an `el-sidebar`. */
@Component({
  selector: 'app-docs-sidebar-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElSidebarGroup, ElSidebarItem, RouterLink],
  templateUrl: './docs-sidebar-nav.html',
  styleUrl: './docs-sidebar-nav.scss',
})
export class DocsSidebarNav {
  /** Current page path, without query or fragment. */
  readonly activePath = input('');
  /** The list is on screen. On phones that is while the sheet is open. */
  readonly visible = input(true);

  protected readonly sections = DOC_NAV;
  protected readonly links = DOC_REFERENCE_LINKS;

  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    // Deep links, search and the pager can land on a page far down the list.
    afterRenderEffect(() => {
      this.activePath();
      if (this.visible()) {
        this.showActive();
        // Once more when a folded group around the row has finished opening.
        void Promise.allSettled(
          this.host
            .getAnimations({ subtree: true })
            .map((animation) => animation.finished),
        ).then(() => this.showActive());
      }
    });
  }

  /** Scrolls the list, not the page, and only when the current row is out of view. */
  private showActive(): void {
    const row = this.host.querySelector('[aria-current="page"]');
    const list = this.host.closest('.el-sidebar__scroll');
    if (!row || !list) {
      return;
    }
    const box = row.getBoundingClientRect();
    const view = list.getBoundingClientRect();
    const margin = 48;
    if (box.top < view.top + margin || box.bottom > view.bottom - margin) {
      list.scrollTop += box.top - view.top - (view.height - box.height) / 2;
    }
  }
}
