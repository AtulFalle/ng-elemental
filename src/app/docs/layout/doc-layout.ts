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
import {
  ElButton,
  ElContainer,
  ElDrawer,
  ElGrid,
  ElTooltip,
} from '@ng-elemental/ui';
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

/** Sidebar (and TOC) collapse below these widths, in px. */
const SIDEBAR_MIN_WIDTH = 768;
const TOC_MIN_WIDTH = 1100;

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
  private readonly viewportWidth = signal(
    typeof window === 'undefined' ? 1200 : window.innerWidth,
  );

  protected readonly version = DOCS_VERSION;
  protected readonly docsTheme = inject(DocsThemeService);
  protected readonly themeOpen = signal(false);
  protected readonly themeTriggerLabel = computed(() =>
    this.docsTheme.isCustom()
      ? 'Customize theme · custom colors on'
      : 'Customize theme',
  );
  protected readonly menuOpen = signal(false);
  protected readonly compact = computed(
    () => this.viewportWidth() < SIDEBAR_MIN_WIDTH,
  );
  protected readonly showToc = computed(
    () => this.viewportWidth() >= TOC_MIN_WIDTH,
  );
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

    const onResize = () => this.viewportWidth.set(window.innerWidth);
    window.addEventListener('resize', onResize);
    this.destroyRef.onDestroy(() =>
      window.removeEventListener('resize', onResize),
    );
  }
}
