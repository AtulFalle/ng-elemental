import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import type { ElIconSource } from '../../icon/icon-data';
import {
  ElSidebar,
  ElSidebarGroup,
  ElSidebarItem,
  ElSidebarLayout,
  ElSidebarLeading,
  ElSidebarTrigger,
} from '../../sidebar/sidebar';

/** A page in the app's menu. */
export interface ElShellLink {
  label: string;
  /** Router path. */
  link: string;
  icon?: ElIconSource;
}

/** Links under one heading of the menu. */
export interface ElShellNavGroup {
  label: string;
  links: readonly ElShellLink[];
}

/** The signed-in person, shown at the foot of the menu. */
export interface ElShellUser {
  name: string;
  email: string;
}

const NAV: readonly ElShellNavGroup[] = [
  {
    label: 'Billing',
    links: [
      { label: 'Overview', link: '/dashboard', icon: 'home' },
      { label: 'Invoices', link: '/invoices', icon: 'receipt' },
      { label: 'Customers', link: '/customers', icon: 'users' },
      { label: 'Reports', link: '/reports', icon: 'chart-line' },
    ],
  },
  {
    label: 'Workspace',
    links: [
      { label: 'Members', link: '/members', icon: 'user' },
      { label: 'Settings', link: '/settings', icon: 'settings' },
    ],
  },
];

/**
 * An app frame with a menu down the side: the app's name, groups of links that
 * mark the current page, the signed-in person, and a bar above your page. Put
 * the page inside the element. The menu closes to icons, and becomes a sheet
 * when the block is narrower than `sheetBelow`. It is a block: change the copy
 * and the layout in your own copy.
 */
@Component({
  selector: 'el-sidebar-shell-block',
  imports: [
    RouterLink,
    RouterLinkActive,
    ElSidebar,
    ElSidebarGroup,
    ElSidebarItem,
    ElSidebarLayout,
    ElSidebarLeading,
    ElSidebarTrigger,
  ],
  templateUrl: './sidebar-shell.html',
  styleUrl: './sidebar-shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-sidebar-shell-block-host' },
})
export class ElSidebarShellBlock {
  readonly appName = input('Northfield');
  /** A second line under the name, such as the plan or the workspace. */
  readonly appDetail = input('Team plan');
  readonly nav = input<readonly ElShellNavGroup[]>(NAV);
  readonly user = input<ElShellUser>({ name: 'Priya Raman', email: 'priya@northfield.co' });
  /** Where the person at the foot of the menu links to. */
  readonly accountLink = input('/settings');
  /** The page's name in the bar above it. */
  readonly pageTitle = input('Overview');
  /** Below this width of the block, in px, the menu is a sheet. */
  readonly sheetBelow = input(768, { transform: numberAttribute });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly width = signal(Number.POSITIVE_INFINITY);

  /**
   * el-sidebar-layout compares its breakpoint with the window. The block goes
   * by its own width instead, so it also works inside a narrow column or preview.
   */
  protected readonly breakpoint = computed(() =>
    this.width() < this.sheetBelow() ? Number.MAX_SAFE_INTEGER : 0,
  );

  protected readonly initials = computed(() =>
    this.user()
      .name.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join(''),
  );

  protected readonly letter = computed(() => this.appName().trim()[0]?.toUpperCase() ?? '');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(([entry]) =>
        this.width.set(entry?.contentRect.width ?? this.host.clientWidth),
      );
      observer.observe(this.host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
