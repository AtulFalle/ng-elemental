import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';
import { ElButton } from '@ng-elemental/ui/button/button';
import { ElContainer } from '@ng-elemental/ui/container/container';
import { ElDrawer } from '@ng-elemental/ui/drawer/drawer';
import { ElGrid } from '@ng-elemental/ui/grid/grid';
import { ElTooltip } from '@ng-elemental/ui/tooltip/tooltip';
import { filter, map, startWith } from 'rxjs';
import { DOCS_VERSION } from '../nav';
import { DocsThemeService } from '../theme-generator/docs-theme.service';
import { ThemePanel } from '../theme-generator/theme-panel';
import { DocsSearch } from '../ui/docs-search';
import { DocsSidebarNav } from '../ui/docs-sidebar-nav';
import { DocsThemeToggle } from '../ui/docs-theme-toggle';
import { DocsToc } from '../ui/docs-toc';

function stripUrl(url: string): string {
  return url.split('?')[0]?.split('#')[0] ?? url;
}

/** The sidebar collapses into a drawer below 48rem; the TOC shows from 68.75rem. */
const COMPACT_QUERY = '(max-width: 47.99rem)';
const TOC_QUERY = '(min-width: 68.75rem)';

function mediaSignal(query: string, fallback: boolean) {
  return signal(
    typeof window === 'undefined' ? fallback : window.matchMedia(query).matches,
  );
}

@Component({
  selector: 'app-doc-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DocsSidebarNav,
    RouterOutlet,
    RouterLink,
    ThemePanel,
    DocsToc,
    DocsSearch,
    DocsThemeToggle,
    ElButton,
    ElContainer,
    ElDrawer,
    ElGrid,
    ElTooltip,
  ],
  templateUrl: './doc-layout.html',
  styleUrl: './doc-layout.scss',
})
export class DocLayout {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly compactMatch = mediaSignal(COMPACT_QUERY, false);
  private readonly tocMatch = mediaSignal(TOC_QUERY, true);

  protected readonly version = DOCS_VERSION;
  protected readonly docsTheme = inject(DocsThemeService);
  protected readonly themeOpen = signal(false);
  protected readonly themeTriggerLabel = computed(() =>
    this.docsTheme.isCustom()
      ? 'Customize theme · custom colors on'
      : 'Customize theme',
  );
  protected readonly menuOpen = signal(false);
  protected readonly compact = computed(() => this.compactMatch());
  protected readonly showToc = computed(() => this.tocMatch());
  protected readonly bodyColumns = computed(() => {
    if (this.compact()) {
      return 'minmax(0, 1fr)';
    }
    if (!this.showToc()) {
      return '15rem minmax(0, 1fr)';
    }
    return '15rem minmax(0, 1fr) 13rem';
  });

  private readonly urlPath = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => stripUrl(this.router.url)),
      startWith(stripUrl(this.router.url)),
    ),
    { initialValue: stripUrl(this.router.url) },
  );

  protected readonly activePath = computed(() => this.urlPath());
  protected readonly inComponents = computed(() =>
    this.activePath().startsWith('/docs/components/'),
  );

  constructor() {
    if (typeof window === 'undefined') {
      return;
    }
    const navSub = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.menuOpen.set(false));
    this.destroyRef.onDestroy(() => navSub.unsubscribe());

    for (const [query, target] of [
      [COMPACT_QUERY, this.compactMatch],
      [TOC_QUERY, this.tocMatch],
    ] as const) {
      const list = window.matchMedia(query);
      const onChange = (event: MediaQueryListEvent) =>
        target.set(event.matches);
      list.addEventListener('change', onChange);
      this.destroyRef.onDestroy(() =>
        list.removeEventListener('change', onChange),
      );
    }
  }
}
