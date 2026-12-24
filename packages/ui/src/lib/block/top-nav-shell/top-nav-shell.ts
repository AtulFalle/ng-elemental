import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ElIcon } from '../../icon/icon';

/** A page in the bar. */
export interface ElTopNavLink {
  label: string;
  /** Router path. */
  link: string;
}

const LINKS: readonly ElTopNavLink[] = [
  { label: 'Overview', link: '/dashboard' },
  { label: 'Invoices', link: '/invoices' },
  { label: 'Customers', link: '/customers' },
  { label: 'Reports', link: '/reports' },
  { label: 'Settings', link: '/settings' },
];

let nextId = 0;

/**
 * An app frame with the menu across the top: the app's name, links that mark
 * the current page, the signed-in person, and your page below. On a narrow
 * block the links move behind a Menu button. It is a block: change the copy
 * and the layout in your own copy.
 */
@Component({
  selector: 'el-top-nav-shell-block',
  imports: [RouterLink, RouterLinkActive, ElIcon],
  templateUrl: './top-nav-shell.html',
  styleUrl: './top-nav-shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-top-nav-shell-block-host',
    '(keydown.escape)': 'closeMenu(true)',
  },
})
export class ElTopNavShellBlock {
  protected readonly menuId = `el-top-nav-shell-block-${nextId++}-menu`;

  readonly appName = input('Northfield');
  readonly links = input<readonly ElTopNavLink[]>(LINKS);
  readonly user = input<{ name: string; email: string }>({ name: 'Priya Raman', email: 'priya@northfield.co' });
  /** Where the person's initials link to. */
  readonly accountLink = input('/settings');

  /** The links shown under the bar on a narrow block. */
  protected readonly menuOpen = signal(false);

  private readonly menuButton = viewChild<ElementRef<HTMLButtonElement>>('menuButton');

  protected readonly initials = computed(() =>
    this.user()
      .name.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join(''),
  );

  protected readonly letter = computed(() => this.appName().trim()[0]?.toUpperCase() ?? '');

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  /** Closes the narrow menu; with `refocus`, focus goes back to the Menu button. */
  closeMenu(refocus = false): void {
    if (!this.menuOpen()) {
      return;
    }
    this.menuOpen.set(false);
    if (refocus) {
      this.menuButton()?.nativeElement.focus();
    }
  }
}
