import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { LocationStrategy } from '@angular/common';
import { Router } from '@angular/router';
import { ElNav, ElNavHeading, ElNavItem } from '@ng-elemental/ui/navigation/navigation';
import { DOC_NAV, DOC_REFERENCE_LINKS } from '../nav';

/**
 * Documentation sidebar. Rows are real links, so they open in a new tab and show their
 * address; a plain click stays in the app instead of reloading the page.
 */
@Component({
  selector: 'app-docs-sidebar-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ElNav, ElNavHeading, ElNavItem],
  templateUrl: './docs-sidebar-nav.html',
  styleUrl: './docs-sidebar-nav.scss',
  host: {
    class: 'docs-sidebar-nav',
    '(click)': 'onClick($event)',
  },
})
export class DocsSidebarNav {
  private readonly router = inject(Router);
  private readonly locationStrategy = inject(LocationStrategy);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Current page path, without query or fragment. */
  readonly activePath = input('');

  /** Emits after a click on a docs page link, including the current page. */
  readonly navigated = output<void>();

  private readonly pageSections = DOC_NAV.map((section) => ({
    title: section.title,
    items: section.items.map((item) => ({
      label: item.label,
      value: item.path,
      href: this.locationStrategy.prepareExternalUrl(item.path),
    })),
  }));

  /** Pages, then the Reference group of repository links, in one list for `el-nav`. */
  protected readonly sections = [
    ...this.pageSections,
    {
      title: 'Reference',
      items: DOC_REFERENCE_LINKS.map((link) => ({
        label: link.label,
        value: link.href,
        href: link.href,
      })),
    },
  ];

  private readonly pathByHref = new Map(
    this.pageSections.flatMap((section) =>
      section.items.map((item) => [item.href, item.value] as const),
    ),
  );

  constructor() {
    // Deep links (and the mobile drawer) open with the current page in view.
    afterNextRender(() => {
      this.host.nativeElement
        .querySelector('.el-nav-item__control--active')
        ?.scrollIntoView({ block: 'nearest' });
    });
  }

  protected onClick(event: MouseEvent): void {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const target = event.target;
    const anchor = target instanceof Element ? target.closest('a[href]') : null;
    const path = this.pathByHref.get(anchor?.getAttribute('href') ?? '');
    if (!path) {
      return;
    }
    event.preventDefault();
    if (path !== this.activePath()) {
      void this.router.navigateByUrl(path);
    }
    this.navigated.emit();
  }
}
