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

const REPO_URL = 'https://github.com/AtulFalle/ng-elemental';

/**
 * Guide pages whose doc file name doesn't follow the `<segment>-doc.html`
 * convention. Component pages always do.
 */
const GUIDE_PAGE_FILES: Readonly<Record<string, string>> = {
  '/docs': 'home.html',
  '/docs/installation': 'installation.html',
  '/docs/cli': 'cli-doc.html',
  '/docs/mcp': 'mcp-doc.html',
  '/docs/theming': 'theme-doc.html',
  '/docs/typography': 'typography-doc.html',
};

/**
 * Component pages whose source folder differs from the route segment.
 * `null` means the page is a recipe with no single component to link.
 */
const COMPONENT_SOURCE_FOLDERS: Readonly<Record<string, string | null>> = {
  'date-range-picker': 'datepicker',
  'user-profile': null,
};

function componentSegment(path: string): string | null {
  return /^\/docs\/components\/([a-z0-9-]+)$/.exec(path)?.[1] ?? null;
}

function docPageFile(path: string): string | null {
  const guide = GUIDE_PAGE_FILES[path];
  if (guide) {
    return guide;
  }
  const segment = componentSegment(path);
  return segment ? `${segment}-doc.html` : null;
}

function componentSourceFolder(path: string): string | null {
  const segment = componentSegment(path);
  if (!segment) {
    return null;
  }
  return segment in COMPONENT_SOURCE_FOLDERS
    ? (COMPONENT_SOURCE_FOLDERS[segment] ?? null)
    : segment;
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

  /** Repo links for the current page, shown at the bottom of every docs page. */
  protected readonly pageLinks = computed(() => {
    const path = this.activePath();
    const pageFile = docPageFile(path);
    if (!pageFile) {
      return null;
    }
    const sourceFolder = componentSourceFolder(path);
    return {
      editUrl: `${REPO_URL}/edit/master/src/app/docs/pages/${pageFile}`,
      sourceUrl: sourceFolder
        ? `${REPO_URL}/tree/master/packages/ui/src/lib/${sourceFolder}`
        : null,
    };
  });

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
